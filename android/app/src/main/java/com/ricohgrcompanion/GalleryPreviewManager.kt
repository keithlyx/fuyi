package com.ricohgrcompanion

import android.graphics.Bitmap
import android.os.Handler
import android.os.Looper
import android.widget.ImageView
import com.facebook.react.bridge.Arguments
import com.facebook.react.bridge.LifecycleEventListener
import com.facebook.react.uimanager.SimpleViewManager
import com.facebook.react.uimanager.ThemedReactContext
import com.facebook.react.uimanager.annotations.ReactProp
import com.facebook.react.uimanager.events.RCTEventEmitter

// Direct bitmap rendering avoids the React Native image pipeline and its disk
// cache. A view owns at most one bounded bitmap and cancels work on disposal.
class GalleryPreviewView(private val reactContext: ThemedReactContext) : ImageView(reactContext), LifecycleEventListener {
  var reference: String? = null
  var durable = false
  var propsChanged = false
  private var job: GalleryReader.Job? = null
  private var bitmap: Bitmap? = null
  private var generation = 0
  private var attached = false
  private var paused = false

  init { scaleType = ScaleType.FIT_CENTER }

  private fun clearPreview() {
    generation++
    job?.cancel()
    job = null
    setImageDrawable(null)
    // The renderer may still be drawing the previous bitmap. Drop our
    // reference and let Android reclaim it after rendering completes.
    bitmap = null
  }

  fun refresh() {
    clearPreview()
    val ref = reference ?: return
    if (!attached || paused) return
    val current = generation
    try {
      val uri = GalleryMediaModule.uriFor(ref)
      job = GalleryReader.load(reactContext, uri, durable) { state, image ->
        Handler(Looper.getMainLooper()).post {
          if (!attached || paused || current != generation) {
            image?.recycle()
          } else {
            bitmap = image
            if (image != null) setImageBitmap(image)
            if (id != NO_ID) {
              val event = Arguments.createMap()
              event.putString("reference", ref)
              event.putString("state", state)
              reactContext.getJSModule(RCTEventEmitter::class.java).receiveEvent(id, "topPreviewReady", event)
            }
          }
        }
      }
    } catch (_: Exception) {
      // Invalid references never produce a ready event.
    }
  }

  override fun onAttachedToWindow() {
    super.onAttachedToWindow()
    attached = true
    reactContext.addLifecycleEventListener(this)
    refresh()
  }

  override fun onDetachedFromWindow() {
    attached = false
    reactContext.removeLifecycleEventListener(this)
    clearPreview()
    super.onDetachedFromWindow()
  }

  override fun onHostPause() { paused = true; clearPreview() }
  override fun onHostResume() { paused = false }
  override fun onHostDestroy() { paused = true; clearPreview() }
}

class GalleryPreviewManager : SimpleViewManager<GalleryPreviewView>() {
  override fun getName() = "GalleryPreview"
  override fun createViewInstance(context: ThemedReactContext) = GalleryPreviewView(context)

  @ReactProp(name = "reference")
  fun setReference(view: GalleryPreviewView, reference: String?) {
    if (view.reference != reference) { view.reference = reference; view.propsChanged = true }
  }

  @ReactProp(name = "requireDurable", defaultBoolean = false)
  fun setDurable(view: GalleryPreviewView, durable: Boolean) {
    if (view.durable != durable) { view.durable = durable; view.propsChanged = true }
  }

  override fun onAfterUpdateTransaction(view: GalleryPreviewView) {
    super.onAfterUpdateTransaction(view)
    if (view.propsChanged) { view.propsChanged = false; view.refresh() }
  }

  override fun getExportedCustomDirectEventTypeConstants(): MutableMap<String, Any> =
    mutableMapOf("topPreviewReady" to mapOf("registrationName" to "onPreviewReady"))
}
