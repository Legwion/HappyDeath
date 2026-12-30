import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, firstValueFrom, of } from 'rxjs';
import { catchError, map, tap } from 'rxjs/operators';
import { FirestoreService } from '../../firestore.service';
import { environment } from '../../environment';
import { CloudDataService } from './cloud-data.service';

const TTL = 1000 * 60 * 60;

type CacheEntry<T> = { data: T[]; ts: number };

/** Saved by the old admin panel instead of the photo; the file doesn't exist, so it counts as no photo. */
const MISSING_IMAGE = 'assets/placeholder-image.jpg';

@Injectable({ providedIn: 'root' })
export class DataService {
  private products$ = new BehaviorSubject<any[]>([]);
  private productsLoading$ = new BehaviorSubject<boolean>(false);
  private orders$ = new BehaviorSubject<any[]>([]);
  private ordersLoading$ = new BehaviorSubject<boolean>(false);
  private collections$ = new BehaviorSubject<any[]>([]);
  private collectionsLoading$ = new BehaviorSubject<boolean>(false);
  private colors$ = new BehaviorSubject<any[]>([]);
  private users$ = new BehaviorSubject<any[]>([]);

  constructor(
    private firestoreService: FirestoreService,
    private cloudDataService: CloudDataService
  ) {}

  getProducts(): Observable<any[]> { return this.products$.asObservable(); }
  getProductsLoading(): Observable<boolean> { return this.productsLoading$.asObservable(); }
  refreshProducts(force = false): Observable<any[]> {
    return this.refreshCollection('products', this.products$, this.productsLoading$, force).pipe(
      map(products => products.map(p => p.imgLink === MISSING_IMAGE ? { ...p, imgLink: '' } : p))
    );
  }
  addProduct(product: any) {
    return this.firestoreService.addDocument('products', product).then(docRef => {
      this.refreshProducts(true);
      return docRef;
    });
  }
  updateProduct(id: string, product: any) {
    return this.firestoreService.updateDocument('products', id, product).then(() => this.refreshProducts(true));
  }
  deleteProduct(id: string) {
    return this.firestoreService.deleteDocument('products', id).then(() => this.refreshProducts(true));
  }
  getProductById(id: string): any { return this.products$.value.find(p => p.id === id); }
  getProductsOnce(): Promise<any[]> { return this.getCollectionOnce('products'); }

  getOrders(): Observable<any[]> { return this.orders$.asObservable(); }
  getOrdersLoading(): Observable<boolean> { return this.ordersLoading$.asObservable(); }
  refreshOrders(force = false): Observable<any[]> {
    return this.refreshCollection('orders', this.orders$, this.ordersLoading$, force);
  }
  addOrder(order: any) {
    return this.firestoreService.addDocument('orders', order).then(docRef => {
      this.refreshOrders(true);
      return docRef;
    });
  }
  updateOrder(id: string, order: any) {
    return this.firestoreService.updateDocument('orders', id, order).then(() => this.refreshOrders(true));
  }
  deleteOrder(id: string) {
    return this.firestoreService.deleteDocument('orders', id).then(() => this.refreshOrders(true));
  }
  getOrderById(id: string): any { return this.orders$.value.find(o => o.id === id); }
  setOrder(id: string, order: any) {
    return this.firestoreService.setDocument('orders', id, order).then(() => this.refreshOrders(true));
  }
  getOrdersOnce(): Promise<any[]> { return this.getCollectionOnce('orders'); }

  getCollections(): Observable<any[]> { return this.collections$.asObservable(); }
  getCollectionsLoading(): Observable<boolean> { return this.collectionsLoading$.asObservable(); }
  refreshCollections(force = false): Observable<any[]> {
    return this.refreshCollection('collections', this.collections$, this.collectionsLoading$, force);
  }
  addCollection(collection: any) { return this.firestoreService.addDocument('collections', collection); }
  updateCollection(id: string, collection: any) {
    return this.firestoreService.updateDocument('collections', id, collection);
  }
  deleteCollection(id: string) { return this.firestoreService.deleteDocument('collections', id); }
  getCollectionById(id: string): any { return this.collections$.value.find(c => c.id === id); }
  getCollectionsOnce(): Promise<any[]> { return this.getCollectionOnce('collections'); }

  refreshColors(force = false): Observable<any[]> {
    return this.refreshCollection('colors', this.colors$, undefined, force);
  }
  getColorsOnce(): Promise<any[]> { return this.getCollectionOnce('colors'); }

  refreshUsers(force = false): Observable<any[]> {
    return this.refreshCollection('users', this.users$, undefined, force);
  }
  getUsersOnce(): Promise<any[]> { return this.getCollectionOnce('users'); }
  addUser(user: any) { return this.firestoreService.addDocument('users', user); }
  deleteUser(id: string) { return this.firestoreService.deleteDocument('users', id); }

  private refreshCollection<T>(
    collectionName: string,
    subject: BehaviorSubject<T[]>,
    loading?: BehaviorSubject<boolean>,
    force = false
  ): Observable<T[]> {
    loading?.next(true);

    const cached = this.getCache<T>(collectionName);
    if (cached && !force) {
      subject.next(cached.data);
      if (!this.isStale(cached.ts)) {
        loading?.next(false);
        return subject.asObservable();
      }
    }

    if (environment.production) {
      this.cloudDataService.getCloudCollection(collectionName)
        .then(items => {
          subject.next(items as T[]);
          this.setCache(collectionName, items);
        })
        .catch(error => console.error(`[DataService] Error loading ${collectionName}:`, error))
        .finally(() => loading?.next(false));
      return subject.asObservable();
    }

    return this.firestoreService.getCollection<T>(collectionName).pipe(
      tap(items => {
        subject.next(items);
        this.setCache(collectionName, items);
        loading?.next(false);
      }),
      catchError(error => {
        console.error(`[DataService] Error loading ${collectionName}:`, error);
        loading?.next(false);
        return of(subject.value);
      })
    );
  }

  private getCollectionOnce<T>(collectionName: string): Promise<T[]> {
    if (environment.production) {
      return this.cloudDataService.getCloudCollection(collectionName) as Promise<T[]>;
    }

    return firstValueFrom(this.firestoreService.getCollection<T>(collectionName));
  }

  private getCache<T>(key: string): CacheEntry<T> | null {
    try {
      const raw = localStorage.getItem('cache_' + key);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  private setCache<T>(key: string, data: T[]) {
    try {
      localStorage.setItem('cache_' + key, JSON.stringify({ data, ts: Date.now() }));
    } catch {
      // Browser storage full (product thumbnails are images): skip caching.
      localStorage.removeItem('cache_' + key);
    }
  }

  private isStale(ts: number): boolean {
    return Date.now() - ts > TTL;
  }
}
