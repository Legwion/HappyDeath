import { isUnique } from '../shared/interfaces';
import { Component, OnInit, AfterViewInit, DestroyRef, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DataService } from '../shared/services/data.service';
import { ActivatedRoute, Router } from '@angular/router';
import { Subject } from 'rxjs';
import { debounceTime } from 'rxjs/operators';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Category, CategoryService, slugify } from '../shared/services/category.service';
import { ColorService, ColorInfo } from '../shared/services/color.service';
import { CustomButtonComponent } from '../shared/components/custom-button/custom-button.component';

interface Product {
  id?: string;
  title: string;
  imgLink: string;
  category: 'clothing' | 'sizes' | 'accessories' | 'pieces';
  categoryId?: string;
  subcategoryId?: string;
  color?: string[];
  size?: string[];
  collection?: string;
  price: number;
  quantity?: number;
  unique?: boolean;
  stock?: {
    size: string;
    color: string;
    quantity: number;
  }[];
}

interface ShopSection {
  title: string;
  products: Product[];
}

/** Section titles while no categories exist yet (or they can't be read). */
const STOCK_KIND_TITLES: Record<string, string> = {
  clothing: 'Ropa', sizes: 'Por talla', accessories: 'Accesorios', pieces: 'Piezas'
};

@Component({
  selector: 'app-shop',
  standalone: true,
  imports: [CommonModule, CustomButtonComponent],
  templateUrl: './shop.component.html',
  styleUrls: ['./shop.component.sass']
})
export class ShopComponent implements OnInit, AfterViewInit {
  public showFilters = false;
  public products: Product[] = [];
  public filteredProducts: Product[] = [];
  public availableColors: ColorInfo[] = [];
  public availableColorNames: string[] = [];
  public availableCollections: string[] = [];
  /** Slugs from the link (/shop?categoria=tops&sub=sudaderas). */
  public categorySlug: string | null = null;
  public subcategorySlug: string | null = null;
  private readonly categoryService = inject(CategoryService);
  private readonly route = inject(ActivatedRoute);
  private readonly destroyRef = inject(DestroyRef);
  public selectedColors: string[] = [];
  public selectedCollections: string[] = [];
  public sortBy = 'default';
  private filterSubject = new Subject<void>();
  public isLoading = false;
  public availableSizes: string[] = [
    'XS', 'S', 'M', 'L', 'XL', 'XXL', 'Única'
  ];
  public selectedSizes: string[] = [];

  private assetImages = [
    'assets/bg0.jpg',
    'assets/c2022.jpg',
    'assets/c2023.jpg',
    'assets/c2024.jpg',
    'assets/c2025.jpg',
    'assets/tatuaje1.jpg',
    'assets/tatuaje2.jpg',
    'assets/tatuaje3.jpg',
    'assets/tatuaje4.jpg',
    'assets/texture0.jpg',
    'assets/texture1.jpg',
    'assets/texture3.jpg',
    'assets/texture4.jpg',
    'assets/texture5.jpg',
    'assets/texture6.jpg'
  ];
  private shuffledImages: string[] = [];
  private imageIndex = 0;
  private hasLoadedColors = false;

  private shuffleImages() {
    this.shuffledImages = [...this.assetImages];
    for (let i = this.shuffledImages.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [this.shuffledImages[i], this.shuffledImages[j]] = [this.shuffledImages[j], this.shuffledImages[i]];
    }
    this.imageIndex = 0;
  }

  private getNextRandomImage(): string {
    if (this.shuffledImages.length === 0 || this.imageIndex >= this.shuffledImages.length) {
      this.shuffleImages();
    }
    return this.shuffledImages[this.imageIndex++ % this.shuffledImages.length];
  }

  constructor(
    private dataService: DataService,
    private colorService: ColorService,
    private router: Router
  ) {}

  ngOnInit() {
    this.categoryService.load();
    this.route.queryParamMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(params => {
      this.categorySlug = params.get('categoria');
      this.subcategorySlug = params.get('sub');
    });
    this.dataService.refreshProducts(true).pipe(takeUntilDestroyed(this.destroyRef)).subscribe(products => {
      // Assign random image if missing
      products.forEach(p => {
        if (!p.imgLink) {
          p.imgLink = this.getNextRandomImage();
        }
      });
      this.products = products;
      this.filteredProducts = products;
      this.availableCollections = Array.from(new Set(products.map(p => p.collection).filter(Boolean))) as string[];
      this.applyFilters();
    });
    this.shuffleImages();
    
    this.filterSubject
      .asObservable()
      .pipe(
        debounceTime(300),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe(() => {
        this.isLoading = true;
        setTimeout(() => {
          this.applyFilters();
          this.isLoading = false;
        }, 100);
      });
  }

  ngAfterViewInit() {
    if (!this.hasLoadedColors) {
      this.loadColors();
      this.hasLoadedColors = true;
    }
  }

  loadColors() {
    this.colorService.getColors().pipe(takeUntilDestroyed(this.destroyRef)).subscribe();
    this.colorService.getActiveColors().pipe(takeUntilDestroyed(this.destroyRef)).subscribe(colors => {
      this.availableColors = colors;
      this.availableColorNames = colors.map(c => c.name);
    });
  }

  filterClick(open?: boolean): void {
    if (open === true) {
      this.showFilters = true;
    } else if (open === false) {
      this.showFilters = false;
    } else {
      this.showFilters = !this.showFilters;
    }
  }

  onColorChange(color: string, checked: boolean) {
    if (checked) {
      this.selectedColors.push(color);
    } else {
      this.selectedColors = this.selectedColors.filter(c => c !== color);
    }
    this.triggerFilter();
  }

  onCollectionChange(collection: string, checked: boolean) {
    if (checked) {
      this.selectedCollections.push(collection);
    } else {
      this.selectedCollections = this.selectedCollections.filter(c => c !== collection);
    }
    this.triggerFilter();
  }

  onSortChange(sort: string) {
    this.sortBy = sort;
    this.triggerFilter();
  }

  onSizeChange(size: string, checked: boolean) {
    if (checked) {
      this.selectedSizes.push(size);
    } else {
      this.selectedSizes = this.selectedSizes.filter(s => s !== size);
    }
    this.triggerFilter();
  }

  applyFilters() {
    let filtered = this.products.filter(p => {
      const colorMatch = this.selectedColors.length === 0 ||
        !!p.stock?.some(cell => this.selectedColors.includes(cell.color));
      const collectionMatch = this.selectedCollections.length === 0 ||
        (!!p.collection && this.selectedCollections.includes(p.collection));
      const sizeMatch = this.selectedSizes.length === 0 ||
        !!p.stock?.some(cell => this.selectedSizes.includes(cell.size));
      return colorMatch && collectionMatch && sizeMatch;
    });

    switch (this.sortBy) {
      case 'priceAsc':
        filtered = filtered.sort((a, b) => (a.price || 0) - (b.price || 0));
        break;
      case 'priceDesc':
        filtered = filtered.sort((a, b) => (b.price || 0) - (a.price || 0));
        break;
      case 'titleAsc':
        filtered = filtered.sort((a, b) => a.title.localeCompare(b.title));
        break;
      case 'titleDesc':
        filtered = filtered.sort((a, b) => b.title.localeCompare(a.title));
        break;
      default:
        break;
    }
    this.filteredProducts = filtered;
  }

  /** Categories that have products (an empty one would lead nowhere). */
  get visibleCategories(): Category[] {
    return this.categoryService.topLevel().filter(c => this.products.some(p => p.categoryId === c.id));
  }

  get selectedCategory(): Category | undefined {
    return this.visibleCategories.find(c => slugify(c.name) === this.categorySlug);
  }

  get visibleSubcategories(): Category[] {
    const parent = this.selectedCategory;
    return parent
      ? this.categoryService.childrenOf(parent.id).filter(c => this.products.some(p => p.subcategoryId === c.id))
      : [];
  }

  get selectedSubcategory(): Category | undefined {
    return this.visibleSubcategories.find(c => slugify(c.name) === this.subcategorySlug);
  }

  selectCategory(category: Category | null, subcategory: Category | null = null) {
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: {
        categoria: category ? slugify(category.name) : null,
        sub: subcategory ? slugify(subcategory.name) : null
      }
    });
  }

  /** What the page shows: unique pieces first, then the regular stock. */
  get sections(): ShopSection[] {
    const category = this.selectedCategory;
    const sub = this.selectedSubcategory;
    const shown = this.filteredProducts.filter(p =>
      (!category || p.categoryId === category.id) && (!sub || p.subcategoryId === sub.id));
    return this.nonEmpty([
      { title: 'Piezas únicas', products: shown.filter(isUnique) },
      ...this.regularSections(shown.filter(p => !isUnique(p)))
    ]);
  }

  /** The chosen category, or one section per category. */
  private regularSections(products: Product[]): ShopSection[] {
    const category = this.selectedCategory;
    if (category) {
      return [{ title: this.selectedSubcategory?.name ?? category.name, products }];
    }

    const rest = products.filter(p => !this.categoryService.byId(p.categoryId));
    const categories = this.categoryService.topLevel();
    if (!categories.length) {
      return Object.entries(STOCK_KIND_TITLES).map(([kind, title]) =>
        ({ title, products: rest.filter(p => p.category === kind) }));
    }
    return [
      ...categories.map(c => ({ title: c.name, products: products.filter(p => p.categoryId === c.id) })),
      { title: 'Otros', products: rest }
    ];
  }

  private nonEmpty(sections: ShopSection[]): ShopSection[] {
    return sections.filter(s => s.products.length > 0);
  }

  trackByTitle(_: number, section: ShopSection): string {
    return section.title;
  }

  isSoldOut(product: Product): boolean {
    // If the product has a quantity field (used for 'pieces'), use it
    if (typeof product.quantity === 'number') {
      return product.quantity === 0;
    }
    // If product has a stock array, check if all stock cells have 0 quantity
    if (product.stock && Array.isArray(product.stock)) {
      return product.stock.length === 0 || product.stock.every((cell: any) => (cell.quantity || 0) === 0);
    }
    // Fallback: treat as not sold out
    return false;
  }

  triggerFilter() {
    this.isLoading = true;
    this.filterSubject.next();
  }

  navigateToProduct(product: Product) {
    if (product.id) {
      this.router.navigate(['/shop', product.id]);
    }
  }

  getProductColors(product: any): string[] {
    if (!product.stock || !Array.isArray(product.stock)) return [];
    return Array.from(new Set(product.stock.map((cell: any) => cell.color).filter(Boolean))) as string[];
  }

  getColorHex(colorName: string): string {
    const color = this.availableColors.find(c => c.name === colorName);
    return color ? color.hex : '#cccccc';
  }
}
