package com.ricohgrcompanion

import android.app.Activity
import android.content.Intent
import android.net.Uri
import android.graphics.Bitmap
import android.os.Build
import android.provider.MediaStore
import android.util.Base64
import com.facebook.react.bridge.Arguments
import com.facebook.react.bridge.BaseActivityEventListener
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import com.facebook.react.bridge.LifecycleEventListener
import java.util.concurrent.ArrayBlockingQueue
import java.util.concurrent.ThreadPoolExecutor
import java.util.concurrent.TimeUnit

class GalleryMediaModule(context: ReactApplicationContext) : ReactContextBaseJavaModule(context), LifecycleEventListener {
  private val resolver get() = reactApplicationContext.contentResolver
  private val ledger get() = reactApplicationContext.getSharedPreferences("gallery-grants", 0)
  private val grants = ThreadPoolExecutor(1, 1, 0L, TimeUnit.MILLISECONDS, ArrayBlockingQueue(32))
  private var picking: Promise? = null
  private val preflightLock = Any()
  private val preflights = mutableSetOf<GalleryReader.Job>()
  private var preflightPaused = false
  private var preflightGeneration = 0
  private val listener = object : BaseActivityEventListener() {
    override fun onActivityResult(activity: Activity, requestCode: Int, resultCode: Int, data: Intent?) {
      if (requestCode != PICK_REQUEST) return
      val promise = synchronized(pickerLock) { picking.also { picking = null } } ?: return
      if (resultCode != Activity.RESULT_OK || data?.data == null) {
        promise.resolve(null)
        return
      }
      try {
        // The preview reader validates the JPEG before it can be confirmed.
        promise.resolve(reference(data.data!!))
      } catch (_: Exception) {
        promise.reject("GALLERY_UNAVAILABLE", "Could not read the selected image")
      }
    }
  }

  init {
    context.addActivityEventListener(listener)
    context.addLifecycleEventListener(this)
  }
  override fun getName() = "GalleryMedia"

  @ReactMethod
  fun pickJpeg(promise: Promise) {
    val activity = reactApplicationContext.currentActivity
    if (activity == null) {
      promise.reject("GALLERY_UNAVAILABLE", "Gallery picker is unavailable")
      return
    }
    synchronized(pickerLock) {
      if (picking != null) {
        promise.reject("GALLERY_BUSY", "Gallery picker is already open")
        return
      }
      picking = promise
    }
    activity.runOnUiThread {
      try {
        val intent = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
          Intent(MediaStore.ACTION_PICK_IMAGES).setType("image/jpeg")
        } else {
          Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE)
            .setType("image/jpeg").addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION or Intent.FLAG_GRANT_PERSISTABLE_URI_PERMISSION)
        }
        activity.startActivityForResult(intent, PICK_REQUEST)
      } catch (_: Exception) {
        synchronized(pickerLock) { picking = null }
        promise.reject("GALLERY_UNAVAILABLE", "Gallery picker is unavailable")
      }
    }
  }

  private fun hasRead(uri: Uri) = resolver.persistedUriPermissions.any { it.uri == uri && it.isReadPermission }

  private fun preflight(uri: Uri, durable: Boolean, callback: (String, Bitmap?) -> Unit) {
    synchronized(preflightLock) {
      if (preflightPaused) {
        callback("offline", null)
        return
      }
      val generation = preflightGeneration
      lateinit var job: GalleryReader.Job
      job = GalleryReader.load(reactApplicationContext, uri, durable) { state, bitmap ->
        val paused = synchronized(preflightLock) {
          preflights.remove(job)
          preflightPaused || generation != preflightGeneration
        }
        if (paused) {
          bitmap?.recycle()
          callback("offline", null)
        } else callback(state, bitmap)
      }
      preflights.add(job)
    }
  }

  override fun onHostResume() { synchronized(preflightLock) { preflightPaused = false } }
  override fun onHostPause() {
    synchronized(preflightLock) {
      preflightPaused = true
      preflightGeneration++
      preflights.forEach { it.cancel() }
    }
  }
  override fun onHostDestroy() { onHostPause() }

  @ReactMethod
  fun previewJpeg(ref: String, requireDurable: Boolean, promise: Promise) {
    try {
      preflight(uriFor(ref), requireDurable) { state, bitmap ->
        bitmap?.recycle()
        val result = Arguments.createMap()
        result.putString("state", state)
        promise.resolve(result)
      }
    } catch (_: Exception) {
      promise.reject("GALLERY_UNAVAILABLE", "Could not preview image")
    }
  }

  @ReactMethod
  fun acquireRead(ref: String, promise: Promise) {
    try {
      val uri = uriFor(ref)
      // Validate off the bridge queue and outside the grant lock.
      preflight(uri, false) { state, bitmap ->
        bitmap?.recycle()
        if (state != "available") {
          promise.reject("GALLERY_GRANT_FAILED", "Durable access could not be acquired")
        } else {
          try {
            grants.execute {
              try {
                synchronized(grantLock) {
                  if (!hasRead(uri)) {
                    val owned = ledger.getStringSet("refs", emptySet())!!.toMutableSet()
                    val wasOwned = owned.contains(ref)
                    owned.add(ref)
                    check(ledger.edit().putStringSet("refs", owned).commit())
                    try {
                      resolver.takePersistableUriPermission(uri, Intent.FLAG_GRANT_READ_URI_PERMISSION)
                      check(hasRead(uri))
                    } catch (error: Exception) {
                      if (!wasOwned && !hasRead(uri)) {
                        owned.remove(ref)
                        ledger.edit().putStringSet("refs", owned).commit()
                      }
                      throw error
                    }
                  }
                }
                promise.resolve(null)
              } catch (_: Exception) {
                promise.reject("GALLERY_GRANT_FAILED", "Durable access could not be acquired")
              }
            }
          } catch (_: Exception) {
            promise.reject("GALLERY_GRANT_FAILED", "Durable access could not be acquired")
          }
        }
      }
    } catch (_: Exception) {
      promise.reject("GALLERY_GRANT_FAILED", "Durable access could not be acquired")
    }
  }

  @ReactMethod
  fun releaseRead(ref: String, promise: Promise) {
    try {
      grants.execute {
        try {
          synchronized(grantLock) {
            val owned = ledger.getStringSet("refs", emptySet())!!.toMutableSet()
            if (owned.contains(ref)) {
              val uri = uriFor(ref)
              if (hasRead(uri)) resolver.releasePersistableUriPermission(uri, Intent.FLAG_GRANT_READ_URI_PERMISSION)
              owned.remove(ref)
              check(ledger.edit().putStringSet("refs", owned).commit())
            }
          }
          promise.resolve(null)
        } catch (_: Exception) {
          promise.reject("GALLERY_RELEASE_FAILED", "Could not release unused access")
        }
      }
    } catch (_: Exception) {
      promise.reject("GALLERY_RELEASE_FAILED", "Could not release unused access")
    }
  }

  @ReactMethod
  fun ownedReads(promise: Promise) {
    try {
      grants.execute {
        try {
          synchronized(grantLock) {
            val result = Arguments.createArray()
            ledger.getStringSet("refs", emptySet())!!.forEach { result.pushString(it) }
            promise.resolve(result)
          }
        } catch (_: Exception) {
          promise.reject("GALLERY_UNAVAILABLE", "Could not read gallery grants")
        }
      }
    } catch (_: Exception) {
      promise.reject("GALLERY_UNAVAILABLE", "Could not read gallery grants")
    }
  }

  override fun invalidate() {
    onHostPause()
    reactApplicationContext.removeLifecycleEventListener(this)
    reactApplicationContext.removeActivityEventListener(listener)
    synchronized(pickerLock) {
      picking?.reject("GALLERY_CANCELLED", "Gallery picker closed")
      picking = null
    }
    grants.shutdown()
    super.invalidate()
  }

  companion object {
    private const val PICK_REQUEST = 49271
    private val pickerLock = Any()
    private val grantLock = Any()

    fun reference(uri: Uri): String {
      require(uri.scheme == "content" && !uri.authority.isNullOrEmpty())
      return Base64.encodeToString(uri.toString().toByteArray(Charsets.UTF_8), Base64.URL_SAFE or Base64.NO_WRAP or Base64.NO_PADDING)
    }

    fun uriFor(ref: String): Uri {
      require(ref.length <= 16384)
      val uri = Uri.parse(String(Base64.decode(ref, Base64.URL_SAFE or Base64.NO_WRAP or Base64.NO_PADDING), Charsets.UTF_8))
      require(reference(uri) == ref)
      return uri
    }
  }
}
