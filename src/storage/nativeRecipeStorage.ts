import { NativeModules } from 'react-native';
import { RecipeStorage, RecipeStore } from './recipeStore';
import { GalleryAdapter, GalleryService } from '../gallery/gallery';
import { createNativeGalleryAdapter } from '../gallery/nativeGallery';

// Each platform implements this contract with private, atomic storage and
// generates opaque IDs. No platform paths cross into the shared domain.
export interface RecipeMetadataBridge {
  loadMetadata(): Promise<string | null>;
  compareAndSwapMetadata(
    expected: string | null,
    document: string,
  ): Promise<boolean>;
  newId(): Promise<string>;
}

export interface RecipeServices {
  readonly store: RecipeStore;
  readonly gallery: GalleryService;
  newId(): Promise<string>;
}

export function createRecipeServices(
  bridge: RecipeMetadataBridge,
  adapter: GalleryAdapter = createNativeGalleryAdapter(),
): RecipeServices {
  const storage: RecipeStorage = {
    load: () => bridge.loadMetadata(),
    compareAndSwap: (expected, document) =>
      bridge.compareAndSwapMetadata(expected, document),
  };
  const store = new RecipeStore(storage);
  const newId = () => bridge.newId();
  return { store, newId, gallery: new GalleryService(store, adapter, newId) };
}

export function createNativeRecipeServices(): RecipeServices {
  function bridge(): RecipeMetadataBridge {
    const module = NativeModules.RecipeMetadata as
      | RecipeMetadataBridge
      | undefined;
    if (!module) {
      throw new Error('Recipe storage is unavailable on this platform');
    }
    return module;
  }
  return createRecipeServices({
    loadMetadata: async () => bridge().loadMetadata(),
    compareAndSwapMetadata: async (expected, document) =>
      bridge().compareAndSwapMetadata(expected, document),
    newId: async () => bridge().newId(),
  });
}
