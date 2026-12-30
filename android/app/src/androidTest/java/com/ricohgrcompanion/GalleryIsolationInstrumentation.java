package com.ricohgrcompanion;

import android.app.Activity;
import android.app.Instrumentation;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.ServiceConnection;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.net.Uri;
import android.os.Bundle;
import android.os.IBinder;
import android.os.SystemClock;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicReference;
import java.util.concurrent.atomic.AtomicLong;
import java.util.concurrent.FutureTask;
import kotlin.Unit;
import java.io.InputStream;

/** Run with am instrument -w. No device is used by compilation. */
public class GalleryIsolationInstrumentation extends Instrumentation {
  private static final Uri BASE = Uri.parse("content://com.ricohgrcompanion.gallerytest");

  @Override public void onCreate(Bundle args) {
    super.onCreate(args);
    start();
  }

  private static void check(boolean condition, String message) {
    if (!condition) throw new AssertionError(message);
  }

  private static void checkMissingEvidence() {
    check("offline".equals(GalleryDecoder.INSTANCE.unavailableState(true, true)), "Granted failure is ambiguous");
    check("accessLost".equals(GalleryDecoder.INSTANCE.unavailableState(true, false)), "Missing durable grant");
    check("offline".equals(GalleryDecoder.INSTANCE.unavailableState(false, false)), "Temporary access is ambiguous");
    check("offline".equals(GalleryDecoder.INSTANCE.unavailableState(false, true)), "Temporary failure is ambiguous");
  }

  private String read(String path) throws Exception {
    CountDownLatch completed = new CountDownLatch(1);
    AtomicReference<String> result = new AtomicReference<>();
    GalleryReader.INSTANCE.load(getTargetContext(), BASE.buildUpon().appendPath(path).build(), false,
        (state, bitmap) -> {
          if (bitmap != null) bitmap.recycle();
          result.set(state);
          completed.countDown();
          return Unit.INSTANCE;
        });
    check(completed.await(20, TimeUnit.SECONDS), "Reader did not complete: " + path);
    return result.get();
  }

  @Override public void onStart() {
    Context context = getTargetContext();
    CountDownLatch connected = new CountDownLatch(1);
    CountDownLatch died = new CountDownLatch(1);
    AtomicLong deathTime = new AtomicLong();
    ServiceConnection connection = new ServiceConnection() {
      @Override public void onServiceConnected(ComponentName name, IBinder binder) {
        try {
          binder.linkToDeath(() -> { deathTime.set(SystemClock.elapsedRealtime()); died.countDown(); }, 0);
          connected.countDown();
        } catch (Exception ignored) { }
      }
      @Override public void onServiceDisconnected(ComponentName name) { }
    };
    boolean bound = false;
    Bundle result = new Bundle();
    try {
      checkMissingEvidence();
      context.getContentResolver().call(BASE, "reset", null, null);
      check("available".equals(read("changing")), "Changing provider failed");
      Bundle count = context.getContentResolver().call(BASE, "count", "changing", null);
      check(count != null && count.getInt("count") == 1, "Decoder opened the provider more than once");
      try (InputStream input = context.getContentResolver().openInputStream(BASE.buildUpon().appendPath("valid").build())) {
        byte[] jpeg = GalleryDecoder.INSTANCE.readEncoded(input);
        Bitmap decoded = BitmapFactory.decodeByteArray(jpeg, 0, jpeg.length);
        check(decoded != null, "Fixture is not a valid JPEG");
        decoded.recycle();
      }
      boolean sizeRejected = false;
      try (InputStream input = context.getContentResolver().openInputStream(BASE.buildUpon().appendPath("large").build())) {
        GalleryDecoder.INSTANCE.readEncoded(input);
      } catch (GalleryDecoder.EncodedSizeLimitExceeded expected) {
        sizeRejected = true;
      }
      check(sizeRejected, "Oversized JPEG did not trigger the encoded size limit");
      check("offline".equals(read("large")), "Oversized input was accepted");
      bound = context.bindService(new Intent(context, GalleryReaderService.class), connection, Context.BIND_AUTO_CREATE);
      check(bound && connected.await(10, TimeUnit.SECONDS), "Could not bind reader");
      long started = SystemClock.elapsedRealtime();
      FutureTask<String> stalled = new FutureTask<>(() -> read("stall"));
      new Thread(stalled, "gallery-stall-test").start();
      boolean entered = false;
      while (SystemClock.elapsedRealtime() - started < 5_000) {
        Bundle calls = context.getContentResolver().call(BASE, "count", "stall", null);
        if (calls != null && calls.getInt("count") > 0) { entered = true; break; }
        SystemClock.sleep(50);
      }
      check(entered, "Stalled provider was never entered");
      check(deathTime.get() == 0, "Reader died before provider entry was observed");
      check("offline".equals(stalled.get(20, TimeUnit.SECONDS)), "Stalled provider did not fail closed");
      check(died.await(5, TimeUnit.SECONDS), "Watchdog did not terminate reader process");
      check(deathTime.get() - started >= 7_000 && deathTime.get() - started <= 12_000,
          "Reader death was outside the request watchdog window");
      context.unbindService(connection);
      bound = false;
      context.getContentResolver().call(BASE, "release", null, null);
      check("available".equals(read("recovered")), "Reader did not recover after death");
      result.putString("stream", "Gallery isolation instrumentation passed\n");
      finish(Activity.RESULT_OK, result);
    } catch (Throwable failure) {
      result.putString("stream", "Gallery isolation instrumentation failed: " + failure + "\n");
      finish(Activity.RESULT_CANCELED, result);
    } finally {
      if (bound) context.unbindService(connection);
      try { context.getContentResolver().call(BASE, "release", null, null); } catch (Exception ignored) { }
    }
  }
}
