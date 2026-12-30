package com.ricohgrcompanion

import android.app.Application
import com.facebook.react.PackageList
import com.facebook.react.ReactApplication
import com.facebook.react.ReactHost
import com.facebook.react.ReactNativeApplicationEntryPoint.loadReactNative
import com.facebook.react.defaults.DefaultReactHost.getDefaultReactHost

internal fun isGalleryProcess(context: android.content.Context): Boolean {
  val name = if (android.os.Build.VERSION.SDK_INT >= 28) {
    android.app.Application.getProcessName()
  } else {
    try { java.io.File("/proc/self/cmdline").readText().trimEnd('\u0000') } catch (_: Exception) { "" }
  }
  return name == "${context.packageName}:gallery"
}

class MainApplication : Application(), ReactApplication {

  override val reactHost: ReactHost by lazy {
    getDefaultReactHost(
      context = applicationContext,
      useDevSupport = false,
      packageList =
        PackageList(this).packages.apply {
          add(RecipeMetadataPackage())
        },
    )
  }

  override fun onCreate() {
    super.onCreate()
    // The disposable reader needs only Android services and the decoder.
    if (isGalleryProcess(this)) return
    loadReactNative(this)
  }
}
