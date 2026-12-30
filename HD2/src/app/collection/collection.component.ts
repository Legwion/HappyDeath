import { Component, OnInit, AfterViewInit, NgZone } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { CommonModule } from '@angular/common';
import { DataService } from '../shared/services/data.service';
import { ColorService } from '../shared/services/color.service';
import { CustomButtonComponent } from '../shared/components/custom-button/custom-button.component';

@Component({
  selector: 'app-collection',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './collection.component.html',
  styleUrl: './collection.component.sass'
})
export class CollectionComponent implements OnInit, AfterViewInit {
  collectionName = '';
  products: any[] = [];
  loading = true;
  collectionDescription = '';

  assetImages = [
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

  public availableColors: any[] = [];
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

  private shuffleArray<T>(array: T[]): T[] {
    const arr = [...array];
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  constructor(
    private route: ActivatedRoute, 
    private dataService: DataService, 
    private colorService: ColorService,
    private ngZone: NgZone
  ) {}

  ngOnInit(): void {
    this.shuffleImages();
    this.route.paramMap.subscribe(params => {
      this.collectionName = params.get('name') || '';
      this.fetchCollectionDescription();
      this.fetchProducts();
    });
  }

  ngAfterViewInit(): void {
    if (!this.hasLoadedColors) {
      this.loadColors();
      this.hasLoadedColors = true;
    }
  }

  loadColors() {
    this.colorService.getColors().subscribe();
    this.colorService.getActiveColors().subscribe(colors => {
      this.availableColors = colors;
    });
  }

  fetchCollectionDescription() {
    this.ngZone.run(() => {
      this.dataService.refreshCollections(false).subscribe(collections => {
        const collection = collections.find((c: any) => c.name === this.collectionName);
        this.collectionDescription = collection?.description || '';
      });
    });
  }

  fetchProducts() {
    this.loading = true;
    this.ngZone.run(() => {
      this.dataService.refreshProducts(true).subscribe(products => {
        let filtered = products.filter(p => p.collection === this.collectionName).map(p => {
          if (!p.imgLink) {
            p.imgLink = this.getNextRandomImage();
          }
          return p;
        });
        // Assign card classes randomly but respecting proportions
        const total = filtered.length;
        const numWide = Math.round(total * 0.33);
        const numTall = Math.round(total * 0.33);
        const numNormal = total - numWide - numTall;
        const cardClasses = [
          ...Array(numWide).fill('wide'),
          ...Array(numTall).fill('tall'),
          ...Array(numNormal).fill('')
        ];
        const shuffledClasses = this.shuffleArray(cardClasses);
        filtered = filtered.map((p, i) => ({ ...p, cardClass: shuffledClasses[i] }));
        // Shuffle products first, then insert description tile at calculated index
        const shuffledProducts = this.shuffleArray(filtered);
        const descTile = {
          isDescriptionTile: true,
          cardClass: 'big',
          description: this.collectionDescription,
        };
        const columns = 4;
        const row = 1; // Always second row (0-based)
        const side = Math.random() < 0.5 ? 0 : columns - 2; // left (0) or right (2) for 2x2 tile
        let insertAt = row * columns + side;
        if (insertAt > shuffledProducts.length) insertAt = shuffledProducts.length;
        shuffledProducts.splice(insertAt, 0, descTile);
        this.products = shuffledProducts;
        this.loading = false;
      });
    });
  }

  getFirstLine(desc: string): string {
    return desc ? desc.split('\n')[0] : '';
  }

  getCardClass(i: number): string {
    return this.products[i]?.cardClass || '';
  }

  getProductColors(product: any): string[] {
    // If colors are not loaded, trigger loading once and return []
    if (!this.hasLoadedColors && (!this.availableColors || this.availableColors.length === 0)) {
      this.loadColors();
      this.hasLoadedColors = true;
      return [];
    }
    if (product.stock && Array.isArray(product.stock)) {
      return Array.from(new Set(product.stock.map((cell: any) => cell.color).filter(Boolean)));
    }
    return product.colors || [];
  }

  colorToHex(colorName: string): string {
    return this.colorService.colorToHex(colorName);
  }
}
