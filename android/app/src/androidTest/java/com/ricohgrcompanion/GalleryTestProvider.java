package com.ricohgrcompanion;

import android.content.ContentProvider;
import android.content.ContentValues;
import android.database.Cursor;
import android.graphics.Bitmap;
import android.net.Uri;
import android.os.Bundle;
import android.os.ParcelFileDescriptor;
import java.io.ByteArrayOutputStream;
import java.io.FileNotFoundException;
import java.io.IOException;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicInteger;

/** Test APK only. All content is generated in memory. */
public class GalleryTestProvider extends ContentProvider {
  private final ConcurrentHashMap<String, AtomicInteger> opens = new ConcurrentHashMap<>();
  private volatile CountDownLatch release = new CountDownLatch(1);

  @Override public boolean onCreate() { return true; }
  @Override public String getType(Uri uri) { return "image/jpeg"; }

  @Override public Bundle call(String method, String arg, Bundle extras) {
    Bundle result = new Bundle();
    if ("reset".equals(method)) {
      opens.clear();
      release = new CountDownLatch(1);
    } else if ("release".equals(method)) {
      release.countDown();
    } else if ("count".equals(method)) {
      AtomicInteger count = opens.get(arg);
      result.putInt("count", count == null ? 0 : count.get());
    }
    return result;
  }

  @Override public ParcelFileDescriptor openFile(Uri uri, String mode) throws FileNotFoundException {
    if (!"r".equals(mode)) throw new FileNotFoundException();
    String path = uri.getLastPathSegment();
    int count = opens.computeIfAbsent(path, ignored -> new AtomicInteger()).incrementAndGet();
    if ("stall".equals(path)) {
      try { release.await(30, TimeUnit.SECONDS); }
      catch (InterruptedException e) { Thread.currentThread().interrupt(); }
    }
    try {
      ParcelFileDescriptor[] pipe = ParcelFileDescriptor.createPipe();
      new Thread(() -> {
        try (ParcelFileDescriptor.AutoCloseOutputStream out = new ParcelFileDescriptor.AutoCloseOutputStream(pipe[1])) {
          if ("large".equals(path)) {
            Bitmap bitmap = Bitmap.createBitmap(32, 16, Bitmap.Config.ARGB_8888);
            ByteArrayOutputStream jpeg = new ByteArrayOutputStream();
            bitmap.compress(Bitmap.CompressFormat.JPEG, 85, jpeg);
            bitmap.recycle();
            // A decodable JPEG followed by padding exercises the encoded cap.
            out.write(jpeg.toByteArray());
            byte[] chunk = new byte[16384];
            for (int i = 0; i < 1537; i++) out.write(chunk);
          } else if ("changing".equals(path) && count > 1) {
            out.write(new byte[] {1, 2, 3});
          } else {
            Bitmap bitmap = Bitmap.createBitmap(32, 16, Bitmap.Config.ARGB_8888);
            ByteArrayOutputStream bytes = new ByteArrayOutputStream();
            bitmap.compress(Bitmap.CompressFormat.JPEG, 85, bytes);
            bitmap.recycle();
            out.write(bytes.toByteArray());
          }
        } catch (IOException ignored) { /* Reader may have rejected or died. */ }
      }, "gallery-test-provider").start();
      return pipe[0];
    } catch (IOException e) { throw new FileNotFoundException("Cannot create test pipe"); }
  }

  @Override public Cursor query(Uri u, String[] p, String s, String[] a, String o) { return null; }
  @Override public Uri insert(Uri u, ContentValues v) { throw new UnsupportedOperationException(); }
  @Override public int delete(Uri u, String s, String[] a) { throw new UnsupportedOperationException(); }
  @Override public int update(Uri u, ContentValues v, String s, String[] a) { throw new UnsupportedOperationException(); }
}
