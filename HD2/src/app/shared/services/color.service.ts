import { Injectable } from '@angular/core';
import { Observable, BehaviorSubject, of } from 'rxjs';
import { map, catchError, tap } from 'rxjs/operators';
import { FirestoreService } from '../../firestore.service';

export interface ColorInfo {
  id?: string;
  name: string;
  hex: string;
  category?: string;
  isActive?: boolean;
}

@Injectable({ providedIn: 'root' })
export class ColorService {
  private colorsSubject = new BehaviorSubject<ColorInfo[]>([]);
  private isLoadingSubject = new BehaviorSubject<boolean>(false);
  private lastFetchTime = 0;
  private readonly CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

  public colors$ = this.colorsSubject.asObservable();
  public isLoading$ = this.isLoadingSubject.asObservable();

  constructor(private firestoreService: FirestoreService) {
    this.loadColorsFromCache();
  }

  /**
   * Get all colors with caching
   */
  getColors(): Observable<ColorInfo[]> {
    const now = Date.now();
    
    // Return cached data if still valid
    if (this.colorsSubject.value.length > 0 && (now - this.lastFetchTime) < this.CACHE_DURATION) {
      return this.colors$;
    }

    // Fetch from API
    this.isLoadingSubject.next(true);
    return this.firestoreService.getCollection<ColorInfo>('colors').pipe(
      map(colors => colors.map(color => ({
        id: color.id,
        name: color.name,
        hex: color.hex,
        category: color.category || 'general',
        isActive: color.isActive !== false
      }))),
      tap(colors => {
        this.colorsSubject.next(colors);
        this.lastFetchTime = now;
        this.saveColorsToCache(colors);
        this.isLoadingSubject.next(false);
      }),
      catchError(error => {
        console.error('Error fetching colors:', error);
        this.isLoadingSubject.next(false);
        // Return cached data if available, otherwise empty array
        return of(this.colorsSubject.value);
      })
    );
  }

  /**
   * Get all colors once (Promise)
   */
  async getColorsOnce(): Promise<ColorInfo[]> {
    const { firstValueFrom } = await import('rxjs');
    return firstValueFrom(this.firestoreService.getCollection<ColorInfo>('colors'));
  }

  /**
   * Get active colors only
   */
  getActiveColors(): Observable<ColorInfo[]> {
    return this.colors$.pipe(
      map(colors => colors.filter(color => color.isActive !== false))
    );
  }

  /**
   * Get colors by category
   */
  getColorsByCategory(category: string): Observable<ColorInfo[]> {
    return this.colors$.pipe(
      map(colors => colors.filter(color => color.category === category))
    );
  }

  /**
   * Add a new color
   */
  addColor(color: Omit<ColorInfo, 'id'>): Observable<any> {
    return new Observable(observer => {
      this.firestoreService.addDocument('colors', color)
        .then(() => {
          this.refreshColors();
          observer.next(true);
          observer.complete();
        })
        .catch(error => {
          observer.error(error);
        });
    });
  }

  /**
   * Update an existing color
   */
  updateColor(id: string, color: Partial<ColorInfo>): Observable<any> {
    return new Observable(observer => {
      this.firestoreService.updateDocument('colors', id, color)
        .then(() => {
          // Update local cache
          const currentColors = this.colorsSubject.value;
          const updatedColors = currentColors.map(c => 
            c.id === id ? { ...c, ...color } : c
          );
          this.colorsSubject.next(updatedColors);
          this.saveColorsToCache(updatedColors);
          observer.next(true);
          observer.complete();
        })
        .catch(error => {
          observer.error(error);
        });
    });
  }

  /**
   * Delete a color
   */
  deleteColor(id: string): Observable<any> {
    return new Observable(observer => {
      this.firestoreService.deleteDocument('colors', id)
        .then(() => {
          // Remove from local cache
          const currentColors = this.colorsSubject.value;
          const filteredColors = currentColors.filter(c => c.id !== id);
          this.colorsSubject.next(filteredColors);
          this.saveColorsToCache(filteredColors);
          this.refreshColors(); // Force refresh from API after deletion
          observer.next(true);
          observer.complete();
        })
        .catch(error => {
          observer.error(error);
        });
    });
  }

  /**
   * Get color by name
   */
  getColorByName(name: string): ColorInfo | undefined {
    return this.colorsSubject.value.find(color => color.name === name);
  }

  /**
   * Get color by hex value
   */
  getColorByHex(hex: string): ColorInfo | undefined {
    return this.colorsSubject.value.find(color => color.hex.toLowerCase() === hex.toLowerCase());
  }

  /**
   * Convert color name to hex
   */
  colorToHex(colorName: string): string {
    const color = this.getColorByName(colorName);
    return color ? color.hex : '#222222';
  }

  /**
   * Get text color for background (for contrast)
   */
  getTextColor(bgColor: string): string {
    if (!bgColor.startsWith('#') || bgColor.length < 7) return '#ffffff';
    
    const r = parseInt(bgColor.substr(1, 2), 16);
    const g = parseInt(bgColor.substr(3, 2), 16);
    const b = parseInt(bgColor.substr(5, 2), 16);
    
    // Calculate luminance
    const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    return luminance > 0.6 ? '#222222' : '#ffffff';
  }

  /**
   * Refresh colors from API
   */
  refreshColors(): Observable<ColorInfo[]> {
    this.lastFetchTime = 0; // Force refresh
    return this.getColors();
  }

  /**
   * Clear cache
   */
  clearCache(): void {
    this.lastFetchTime = 0;
    this.colorsSubject.next([]);
    localStorage.removeItem('cached-colors');
    localStorage.removeItem('colors-cache-time');
  }

  /**
   * Get default colors (fallback)
   */


  private loadColorsFromCache(): void {
    try {
      const cached = localStorage.getItem('cached-colors');
      const cacheTime = localStorage.getItem('colors-cache-time');
      
      if (cached && cacheTime) {
        const colors = JSON.parse(cached);
        const time = parseInt(cacheTime);
        
        if (Date.now() - time < this.CACHE_DURATION) {
          this.colorsSubject.next(colors);
          this.lastFetchTime = time;
          return;
        }
      }
    } catch (error) {
      console.warn('Failed to load colors from cache:', error);
    }


  }

  private saveColorsToCache(colors: ColorInfo[]): void {
    try {
      localStorage.setItem('cached-colors', JSON.stringify(colors));
      localStorage.setItem('colors-cache-time', Date.now().toString());
    } catch (error) {
      console.warn('Failed to save colors to cache:', error);
    }
  }
} 