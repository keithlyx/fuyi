package com.ricohgrcompanion

import android.content.ContentResolver
import android.content.Context
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.graphics.Matrix
import android.media.ExifInterface
import android.net.Uri
import java.io.ByteArrayOutputStream
import java.io.ByteArrayInputStream
import java.io.FileNotFoundException

// Runs only in :gallery. The watchdog can terminate this process even when a
// provider ignores cancellation or a native decoder never returns.
internal object GalleryDecoder {
  private const val MAX_ENCODED_BYTES = 24 * 1024 * 1024
  private const val MAX_DIMENSION = 16_000
  private const val MAX_PIXELS = 100_000_000L

  class EncodedSizeLimitExceeded : java.io.IOException("Image exceeds the encoded size limit")

  // A failed open or an empty MediaStore query can also mean an offline,
  // pending, or trashed item. Neither establishes deletion.
  fun unavailableState(durable: Boolean, hasReadGrant: Boolean): String =
    if (durable && !hasReadGrant) "accessLost" else "offline"

  fun failureState(context: Context, uri: Uri, durable: Boolean): String {
    return try {
      val resolver = context.contentResolver
      val hasGrant = resolver.persistedUriPermissions.any { it.uri == uri && it.isReadPermission }
      unavailableState(durable, hasGrant)
    } catch (_: Exception) {
      "offline"
    }
  }

  @Throws(java.io.IOException::class)
  fun readEncoded(input: java.io.InputStream): ByteArray {
    val output = ByteArrayOutputStream(64 * 1024)
    val chunk = ByteArray(16 * 1024)
    while (true) {
      val count = input.read(chunk)
      if (count < 0) break
      if (count > MAX_ENCODED_BYTES - output.size()) throw EncodedSizeLimitExceeded()
      output.write(chunk, 0, count)
    }
    return output.toByteArray()
  }

  fun preview(resolver: ContentResolver, uri: Uri, durable: Boolean): ByteArray {
    if (durable && resolver.persistedUriPermissions.none { it.uri == uri && it.isReadPermission }) {
      throw SecurityException()
    }
    // A provider can change its response between opens. Inspect and decode the
    // same bounded snapshot, including EXIF, without writing an original.
    val fd = resolver.openFileDescriptor(uri, "r") ?: throw FileNotFoundException()
    val encoded = android.os.ParcelFileDescriptor.AutoCloseInputStream(fd).use { readEncoded(it) }
    val bounds = BitmapFactory.Options().apply { inJustDecodeBounds = true }
    BitmapFactory.decodeByteArray(encoded, 0, encoded.size, bounds)
    require(bounds.outMimeType == "image/jpeg" && bounds.outWidth in 1..MAX_DIMENSION && bounds.outHeight in 1..MAX_DIMENSION)
    require(bounds.outWidth.toLong() * bounds.outHeight <= MAX_PIXELS)
    var sample = 1
    while (maxOf(bounds.outWidth, bounds.outHeight) / sample > 768 && sample < (1 shl 20)) sample *= 2
    require(maxOf(bounds.outWidth, bounds.outHeight) / sample <= 768)
    val options = BitmapFactory.Options().apply { inSampleSize = sample; inPreferredConfig = Bitmap.Config.ARGB_8888 }
    val bitmap = BitmapFactory.decodeByteArray(encoded, 0, encoded.size, options) ?: throw FileNotFoundException()
    var display = bitmap
    try {
      require(bitmap.width in 1..1024 && bitmap.height in 1..1024)
      val orientation = try { ExifInterface(ByteArrayInputStream(encoded)).getAttributeInt(ExifInterface.TAG_ORIENTATION, 1) } catch (_: Exception) { 1 }
      val matrix = Matrix()
      when (orientation) {
        ExifInterface.ORIENTATION_FLIP_HORIZONTAL -> matrix.setScale(-1f, 1f)
        ExifInterface.ORIENTATION_ROTATE_180 -> matrix.setRotate(180f)
        ExifInterface.ORIENTATION_FLIP_VERTICAL -> matrix.setScale(1f, -1f)
        ExifInterface.ORIENTATION_TRANSPOSE -> { matrix.setRotate(90f); matrix.postScale(-1f, 1f) }
        ExifInterface.ORIENTATION_ROTATE_90 -> matrix.setRotate(90f)
        ExifInterface.ORIENTATION_TRANSVERSE -> { matrix.setRotate(270f); matrix.postScale(-1f, 1f) }
        ExifInterface.ORIENTATION_ROTATE_270 -> matrix.setRotate(270f)
      }
      if (!matrix.isIdentity) display = Bitmap.createBitmap(bitmap, 0, 0, bitmap.width, bitmap.height, matrix, true)
      val bytes = ByteArrayOutputStream()
      check(display.compress(Bitmap.CompressFormat.JPEG, 80, bytes))
      require(bytes.size() <= GalleryProtocol.MAX_BYTES)
      return bytes.toByteArray()
    } finally {
      if (display !== bitmap) display.recycle()
      bitmap.recycle()
    }
  }
}
