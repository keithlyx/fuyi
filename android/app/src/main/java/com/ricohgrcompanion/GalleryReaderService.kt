package com.ricohgrcompanion

import android.app.Service
import android.content.Intent
import android.os.Bundle
import android.os.Handler
import android.os.IBinder
import android.os.Looper
import android.os.Message
import android.os.Messenger
import android.os.ParcelFileDescriptor
import android.os.Process
import android.net.Uri
import java.io.DataOutputStream
import java.io.FileNotFoundException
import java.util.concurrent.Executors

internal object GalleryProtocol {
  const val READ = 1
  const val CANCEL = 2
  const val RESULT = 3
  const val MAX_BYTES = 2 * 1024 * 1024
  const val WATCHDOG_MS = 8_000L
}

// This service must remain in the private :gallery process. Provider and
// decoder calls may ignore cancellation, so a timeout kills this process.
class GalleryReaderService : Service() {
  private val main = Handler(Looper.getMainLooper())
  private val worker = Executors.newSingleThreadExecutor()
  private var active: Int? = null
  private var watchdog: Runnable? = null
  private val messenger = Messenger(Handler(Looper.getMainLooper()) { message ->
    when (message.what) {
      GalleryProtocol.READ -> { begin(message); true }
      GalleryProtocol.CANCEL -> {
        if (active == message.arg1) terminate()
        true
      }
      else -> false
    }
  })

  override fun onBind(intent: Intent?): IBinder = messenger.binder

  override fun onCreate() {
    super.onCreate()
    check(isGalleryProcess(this)) { "Gallery reader must run in its private process" }
  }

  private fun terminate() {
    if (isGalleryProcess(this)) Process.killProcess(Process.myPid())
  }

  private fun reply(target: Messenger, id: Int, state: String, pipe: ParcelFileDescriptor? = null) {
    val message = Message.obtain(null, GalleryProtocol.RESULT)
    message.arg1 = id
    message.data = Bundle().apply {
      putString("state", state)
      if (pipe != null) putParcelable("pipe", pipe)
    }
    target.send(message)
  }

  private fun begin(message: Message) {
    val target = message.replyTo ?: return
    val id = message.arg1
    if (active != null) {
      try { reply(target, id, "offline") } catch (_: Exception) {}
      return
    }
    val reference = message.data.getString("reference") ?: return
    val durable = message.data.getBoolean("durable")
    active = id
    val alarm = Runnable { if (active == id) terminate() }
    watchdog = alarm
    main.postDelayed(alarm, GalleryProtocol.WATCHDOG_MS)
    worker.execute {
      var uri: Uri? = null
      try {
        val targetUri = GalleryMediaModule.uriFor(reference)
        uri = targetUri
        val bytes = GalleryDecoder.preview(contentResolver, targetUri, durable)
        val pipe = ParcelFileDescriptor.createPipe()
        try {
          pipe[0].use { reply(target, id, "available", it) }
          DataOutputStream(ParcelFileDescriptor.AutoCloseOutputStream(pipe[1])).use {
            it.writeInt(bytes.size)
            it.write(bytes)
          }
        } finally {
          try { pipe[1].close() } catch (_: Exception) {}
        }
      } catch (_: SecurityException) {
        try { reply(target, id, "accessLost") } catch (_: Exception) {}
      } catch (_: FileNotFoundException) {
        val state = uri?.let { GalleryDecoder.failureState(this, it, durable) } ?: "offline"
        try { reply(target, id, state) } catch (_: Exception) {}
      } catch (_: Exception) {
        try { reply(target, id, "offline") } catch (_: Exception) {}
      } catch (_: OutOfMemoryError) {
        try { reply(target, id, "offline") } catch (_: Exception) {}
      } finally {
        main.post {
          if (active == id) {
            watchdog?.let { main.removeCallbacks(it) }
            watchdog = null
            active = null
          }
        }
      }
    }
  }

  override fun onDestroy() {
    if (active != null) terminate()
    worker.shutdownNow()
    super.onDestroy()
  }
}
