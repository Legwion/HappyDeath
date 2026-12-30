import { Injectable, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { FirestoreService } from '../../firestore.service';

/** Product photos: one document per photo, with a WebP data URL, saved by the admin panel. */
@Injectable({ providedIn: 'root' })
export class ProductImagesService {
  private readonly firestore = inject(FirestoreService);

  /** Photo URLs in display order; empty if there are none or they can't be read. */
  async getUrls(productId: string): Promise<string[]> {
    try {
      const images = await firstValueFrom(
        this.firestore.queryCollection<{ dataUrl: string; order: number }>('productImages', 'productId', '==', productId));
      return [...images].sort((a, b) => (a.order ?? 0) - (b.order ?? 0)).map(i => i.dataUrl);
    } catch (error) {
      console.error('[ProductImagesService] Error loading photos:', error);
      return [];
    }
  }
}
