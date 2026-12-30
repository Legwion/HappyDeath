import { Injectable, computed, inject, signal } from '@angular/core';
import { Subscription } from 'rxjs';
import { FirestoreService } from '../../firestore.service';

/** A category, or a subcategory when `parentId` is set. Managed in the admin panel. */
export interface Category {
  id: string;
  name: string;
  parentId: string | null;
  order: number;
}

/** 'Pantalones de chándal' -> 'pantalones-de-chandal', used in shop links. */
export function slugify(name: string): string {
  return name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
    .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}

/** Read-only list of shop categories. Empty until loaded or if it can't be read. */
@Injectable({ providedIn: 'root' })
export class CategoryService {
  private readonly firestore = inject(FirestoreService);
  private subscription?: Subscription;

  readonly categories = signal<Category[]>([]);
  readonly topLevel = computed(() => this.categories().filter(c => !c.parentId));

  load(): void {
    if (this.subscription && !this.subscription.closed) return;
    this.subscription = this.firestore.getCollection<Category>('categories').subscribe({
      next: items => this.categories.set([...items].sort((a, b) =>
        (a.order ?? 0) - (b.order ?? 0) || a.name.localeCompare(b.name, 'es'))),
      error: err => console.error('[CategoryService] Error loading categories:', err)
    });
  }

  childrenOf(parentId: string): Category[] {
    return this.categories().filter(c => c.parentId === parentId);
  }

  byId(id: string | null | undefined): Category | undefined {
    return id ? this.categories().find(c => c.id === id) : undefined;
  }

  /** "Tops › Sudaderas", or '' when the product has no (existing) category. */
  pathOf(product: { categoryId?: string; subcategoryId?: string }): string {
    const names = [this.byId(product.categoryId)?.name, this.byId(product.subcategoryId)?.name];
    return names.filter(Boolean).join(' › ');
  }
}
