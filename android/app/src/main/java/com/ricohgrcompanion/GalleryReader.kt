package com.ricohgrcompanion

import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.content.ServiceConnection
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.net.Uri
import android.os.Bundle
import android.os.Handler
import android.os.IBinder
import android.os.Looper
import android.os.Message
import android.os.Messenger
import android.os.ParcelFileDescriptor
import java.io.DataInputStream
import java.util.ArrayDeque
import java.util.concurrent.ArrayBlockingQueue
import java.util.concurrent.ThreadPoolExecutor
import java.util.concurrent.TimeUnit
import java.util.concurrent.atomic.AtomicInteger

// All connection state is confined to the main looper. Only bounded preview
// bytes travel back over the pipe; provider access never runs in this process.
internal object GalleryReader {
  private val main = Handler(Looper.getMainLooper())
  private val ids = AtomicInteger()
  private val queue = ArrayDeque<Job>()
  private val pipeWorkers = ThreadPoolExecutor(1, 1, 0L, TimeUnit.MILLISECONDS, ArrayBlockingQueue(2))
  private var current: Job? = null
  private val replies = Messenger(Handler(Looper.getMainLooper()) { message ->
    if (message.what != GalleryProtocol.RESULT) return@Handler false
    @Suppress("DEPRECATION")
    val pipe = message.data.getParcelable<ParcelFileDescriptor>("pipe")
    val job = current
    if (job == null || job.id != message.arg1 || job.done) {
      try { pipe?.close() } catch (_: Exception) {}
    } else {
      job.receive(message.data.getString("state") ?: "offline", pipe)
    }
    true
  })

  class Job(
    private val context: Context,
    private val uri: Uri,
    private val durable: Boolean,
    private val callback: (String, Bitmap?) -> Unit
  ) {
    val id = ids.incrementAndGet()
    var done = false
      private set
    private var bound = false
    private var remote: Messenger? = null
    private var death: IBinder.DeathRecipient? = null
    private var pipe: ParcelFileDescriptor? = null
    private val deadline = Runnable { finish("offline", null, true) }
    private val connection = object : ServiceConnection {
      override fun onServiceConnected(name: ComponentName, binder: IBinder) {
        if (done || current !== this@Job) return
        try {
          val recipient = IBinder.DeathRecipient {
            main.post {
              // A delivered pipe remains readable after the reader exits.
              if (pipe == null) finish("offline", null, false)
            }
          }
          binder.linkToDeath(recipient, 0)
          death = recipient
          remote = Messenger(binder)
          val request = Message.obtain(null, GalleryProtocol.READ)
          request.arg1 = id
          request.replyTo = replies
          request.data = Bundle().apply {
            putString("reference", GalleryMediaModule.reference(uri))
            putBoolean("durable", durable)
          }
          remote!!.send(request)
        } catch (_: Exception) { finish("offline", null, true) }
      }
      override fun onServiceDisconnected(name: ComponentName) {
        if (pipe == null) finish("offline", null, false)
      }
      override fun onBindingDied(name: ComponentName) { finish("offline", null, false) }
      override fun onNullBinding(name: ComponentName) { finish("offline", null, false) }
    }

    fun enqueue() {
      if (done) return
      if (queue.size + (if (current == null) 0 else 1) >= 4) {
        finish("offline", null, false)
        return
      }
      queue.addLast(this)
      main.postDelayed(deadline, GalleryProtocol.WATCHDOG_MS + 4_000L)
      advance()
    }

    fun bind() {
      try {
        bound = context.bindService(Intent(context, GalleryReaderService::class.java), connection, Context.BIND_AUTO_CREATE)
        if (!bound) finish("offline", null, false)
      } catch (_: Exception) { finish("offline", null, false) }
    }

    fun receive(state: String, descriptor: ParcelFileDescriptor?) {
      if (state != "available" || descriptor == null || pipe != null) {
        try { descriptor?.close() } catch (_: Exception) {}
        if (pipe == null) finish(if (state == "accessLost" || state == "missing") state else "offline", null, false)
        return
      }
      pipe = descriptor
      try {
        pipeWorkers.execute {
          var bitmap: Bitmap? = null
          try {
            DataInputStream(ParcelFileDescriptor.AutoCloseInputStream(descriptor)).use { input ->
              val size = input.readInt()
              require(size in 1..GalleryProtocol.MAX_BYTES)
              val bytes = ByteArray(size)
              input.readFully(bytes)
              val bounds = BitmapFactory.Options().apply { inJustDecodeBounds = true }
              BitmapFactory.decodeByteArray(bytes, 0, size, bounds)
              require(bounds.outMimeType == "image/jpeg" && bounds.outWidth in 1..1024 && bounds.outHeight in 1..1024)
              bitmap = BitmapFactory.decodeByteArray(bytes, 0, size) ?: error("Invalid preview")
            }
          } catch (_: Exception) {
            bitmap?.recycle()
            bitmap = null
          } catch (_: OutOfMemoryError) {
            bitmap?.recycle()
            bitmap = null
          }
          val result = bitmap
          main.post { finish(if (result == null) "offline" else "available", result, result == null) }
        }
      } catch (_: java.util.concurrent.RejectedExecutionException) { finish("offline", null, true) }
    }

    fun cancel() { main.post { finish("offline", null, true) } }

    private fun finish(state: String, bitmap: Bitmap?, abort: Boolean) {
      if (done) { bitmap?.recycle(); return }
      done = true
      main.removeCallbacks(deadline)
      if (abort) {
        try {
          val cancel = Message.obtain(null, GalleryProtocol.CANCEL)
          cancel.arg1 = id
          remote?.send(cancel)
        } catch (_: Exception) {}
      }
      try { pipe?.close() } catch (_: Exception) {}
      pipe = null
      try { death?.let { remote?.binder?.unlinkToDeath(it, 0) } } catch (_: Exception) {}
      if (bound) {
        try { context.unbindService(connection) } catch (_: Exception) {}
        bound = false
      }
      queue.remove(this)
      val wasCurrent = current === this
      if (wasCurrent) current = null
      callback(state, bitmap)
      if (wasCurrent) main.postDelayed({ advance() }, 150)
    }
  }

  private fun advance() {
    if (current != null) return
    val next = queue.pollFirst() ?: return
    current = next
    next.bind()
  }

  fun load(context: Context, uri: Uri, durable: Boolean, callback: (String, Bitmap?) -> Unit): Job {
    val job = Job(context.applicationContext, uri, durable, callback)
    main.post { job.enqueue() }
    return job
  }
}
