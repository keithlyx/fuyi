package com.ricohgrcompanion

import android.system.Os
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import java.io.File
import java.io.FileOutputStream
import java.util.UUID

class RecipeMetadataModule(context: ReactApplicationContext) : ReactContextBaseJavaModule(context) {
  private val directory get() = reactApplicationContext.noBackupFilesDir
  private val document get() = File(directory, "recipe-metadata.json")

  // Called only under the same lock as writes. Never recurse or delete
  // files outside the exact temporary names used by this module.
  private fun cleanAbandonedTemps() {
    try {
      directory.listFiles()?.forEach { file ->
        if (TEMP_NAME.matches(file.name) && file.isFile) {
          file.delete()
        }
      }
    } catch (_: Exception) {
      // Cleanup is best effort and must not prevent access to the document.
    }
  }

  private fun readDocument(): String? =
    if (document.exists()) document.readText(Charsets.UTF_8) else null

  override fun getName() = "RecipeMetadata"

  @ReactMethod
  fun newId(promise: Promise) {
    promise.resolve(UUID.randomUUID().toString())
  }

  @ReactMethod
  fun loadMetadata(promise: Promise) {
    try {
      val value = synchronized(lock) {
        cleanAbandonedTemps()
        readDocument()
      }
      promise.resolve(value)
    } catch (_: Exception) {
      promise.reject("RECIPE_LOAD_FAILED", "Could not read saved recipes")
    }
  }

  @ReactMethod
  fun compareAndSwapMetadata(expected: String?, value: String, promise: Promise) {
    try {
      val saved = synchronized(lock) {
        cleanAbandonedTemps()
        if (readDocument() != expected) {
          false
        } else {
          val temporary = File.createTempFile("recipe-metadata-", ".tmp", directory)
          try {
            FileOutputStream(temporary).use { stream ->
              stream.write(value.toByteArray(Charsets.UTF_8))
              stream.fd.sync()
            }
            // Same-directory rename atomically replaces the synced document.
            Os.rename(temporary.absolutePath, document.absolutePath)
          } finally {
            try {
              temporary.delete()
            } catch (_: Exception) {
              // A later operation can remove an abandoned temporary file.
            }
          }
          true
        }
      }
      promise.resolve(saved)
    } catch (_: Exception) {
      promise.reject("RECIPE_SAVE_FAILED", "Could not save recipes")
    }
  }

  companion object {
    private val lock = Any()
    private val TEMP_NAME = Regex("(?:recipes|recipe-metadata)-[0-9]+\\.tmp")
  }
}
