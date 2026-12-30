import { NativeModules } from 'react-native';
import { mediaReference, MediaReference } from './domain';
import { GalleryAdapter, Preview } from './gallery';

interface GalleryBridge {
  pickJpeg(): Promise<string | null>;
  previewJpeg(
    reference: string,
    requireDurable: boolean,
  ): Promise<{ state: Preview['state'] }>;
  acquireRead(reference: string): Promise<void>;
  releaseRead(reference: string): Promise<void>;
  ownedReads(): Promise<string[]>;
}

export function createNativeGalleryAdapter(): GalleryAdapter {
  function bridge(): GalleryBridge {
    const module = NativeModules.GalleryMedia as GalleryBridge | undefined;
    if (!module) {
      throw new Error('Gallery access is unavailable on this platform.');
    }
    return module;
  }
  return {
    displaySource: reference => ({
      state: 'available',
      uri: reference,
      native: true,
    }),
    async pick() {
      const reference = await bridge().pickJpeg();
      return reference === null ? null : mediaReference(reference);
    },
    async preview(reference, requireDurable = false): Promise<Preview> {
      const result = await bridge().previewJpeg(reference, requireDurable);
      return result.state === 'available'
        ? { state: 'available', uri: reference, native: true }
        : { state: result.state };
    },
    acquire: reference => bridge().acquireRead(reference),
    release: reference => bridge().releaseRead(reference),
    async ownedGrants(): Promise<readonly MediaReference[]> {
      return (await bridge().ownedReads()).map(mediaReference);
    },
  };
}
