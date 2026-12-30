import { isUnique } from '../shared/interfaces';
import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { DataService } from '../shared/services/data.service';
import { Product, ProductStockCell } from '../shared/interfaces';
import { CategoryService } from '../shared/services/category.service';
import { ProductImagesService } from '../shared/services/product-images.service';
import { MessageService } from '../shared/services/message.service';
import { Pipe, PipeTransform } from '@angular/core';
import { CustomButtonComponent } from '../shared/components/custom-button/custom-button.component';
import { CustomPlusMinusComponent } from '../shared/components/custom-plus-minus/custom-plus-minus.component';

@Pipe({ name: 'linebreaks', standalone: true })
export class LinebreaksPipe implements PipeTransform {
  transform(value: string): string {
    if (!value) return '';
    return value.replace(/\n/g, '<br>');
  }
}

@Component({
  selector: 'app-item',
  standalone: true,
  imports: [CommonModule, LinebreaksPipe],
  templateUrl: './item.component.html',
  styleUrl: './item.component.sass'
})
export class ItemComponent implements OnInit {
  readonly isUnique = isUnique;
  product: Product | null = null;
  selectedSize = '';
  selectedColor = '';
  quantity = 1;
  loading = true;
  error = '';
  availableStock = 0;
  /** Full-size photos. Empty for products that only have imgLink. */
  photos: string[] = [];
  photoIndex = 0;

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
    private route: ActivatedRoute,
    private router: Router,
    private dataService: DataService,
    private messageService: MessageService,
    private categoryService: CategoryService,
    private productImages: ProductImagesService
  ) {}

  ngOnInit() {
    this.categoryService.load();
    const id = this.route.snapshot.paramMap.get('id');
    if (id) this.productImages.getUrls(id).then(urls => this.photos = urls);
    this.dataService.refreshProducts(true).subscribe(products => {
      const productId = this.route.snapshot.paramMap.get('id');
      this.product = products.find(p => p.id === productId) || null;
      if (this.product) {
        if (!this.product.imgLink) {
          this.product.imgLink = this.getNextRandomImage();
        }
        // Set default selections
        if (this.product.stock && this.product.stock.length > 0) {
          this.selectedColor = this.product.stock[0].color;
          this.selectedSize = this.product.stock[0].size;
        } else {
          this.selectedColor = '';
          this.selectedSize = '';
        }
        this.updateAvailableStock();
      } else {
        this.error = 'Product not found';
      }
      this.loading = false;
    });
  }

  updateAvailableStock() {
    if (!this.product) {
      this.availableStock = 0;
      return;
    }
    if (this.product.category === 'pieces' && typeof this.product.quantity === 'number') {
      this.availableStock = this.product.quantity;
      return;
    }
    if (!this.product.stock) {
      this.availableStock = 0;
      return;
    }
    const cell = this.product.stock.find(s => s.color === this.selectedColor && s.size === this.selectedSize);
    this.availableStock = cell ? cell.quantity : 0;
    if (this.quantity > this.availableStock) {
      this.quantity = this.availableStock > 0 ? this.availableStock : 1;
    }
  }

  isSoldOut(): boolean {
    if (!this.product) return true;
    if (this.product.category === 'pieces' && typeof this.product.quantity === 'number') {
      return this.product.quantity === 0;
    }
    return this.availableStock === 0;
  }

  get pieceStock(): number | null {
    if (this.product && this.product.category === 'pieces' && typeof this.product.quantity === 'number') {
      return this.product.quantity;
    }
    return null;
  }

  addToCart() {
    if (!this.product || this.availableStock === 0) return;
    
    const cartItem = {
      id: this.product.id!,
      title: this.product.title,
      imgLink: this.product.imgLink,
      price: this.product.price,
      quantity: this.quantity,
      selectedSize: this.selectedSize,
      selectedColor: this.selectedColor
    };

    // Get existing cart from localStorage
    const existingCart = localStorage.getItem('cart');
    const cart = existingCart ? JSON.parse(existingCart) : [];

    // Check if item already exists in cart
    const existingItemIndex = cart.findIndex((item: any) => 
      item.id === cartItem.id && 
      item.selectedSize === cartItem.selectedSize && 
      item.selectedColor === cartItem.selectedColor
    );

    if (existingItemIndex >= 0) {
      // Update quantity of existing item
      cart[existingItemIndex].quantity += cartItem.quantity;
    } else {
      // Add new item to cart
      cart.push(cartItem);
    }

    // Save updated cart
    localStorage.setItem('cart', JSON.stringify(cart));
    
    this.messageService.success('Product added to cart!', 3000);
  }

  incrementQuantity() {
    if (this.quantity < this.availableStock) {
      this.quantity++;
    }
  }

  decrementQuantity() {
    if (this.quantity > 1) {
      this.quantity--;
    }
  }

  goBack() {
    this.router.navigate(['/shop']);
  }

  getColorValue(color: string): string {
    const colorMap: Record<string, string> = {
      'Blanco': '#ffffff',
      'Negro': '#000000',
      'Azul': '#0000ff',
      'Rosa': '#ffc0cb',
      'Rojo': '#ff0000',
      'Gris': '#808080',
      'Marrón': '#8b4513',
      'Plateado': '#c0c0c0',
      'Dorado': '#ffd700',
      'Oro': '#ffd700',
      'Plata': '#c0c0c0'
    };
    return colorMap[color] || '#cccccc';
  }

  /** Shop category of the product, or how it is sold when it has none. */
  getCategoryDisplay(product: Product): string {
    const kinds: Record<string, string> = { clothing: 'Ropa', sizes: 'Ropa', accessories: 'Accesorios', pieces: 'Piezas' };
    return this.categoryService.pathOf(product) || kinds[product.category] || '';
  }

  // Add handlers for color/size change to update available stock
  onColorChange(color: string) {
    this.selectedColor = color;
    this.updateAvailableStock();
  }
  onSizeChange(size: string) {
    this.selectedSize = size;
    this.updateAvailableStock();
  }

  // Getter for unique colors in stock
  get uniqueColors(): string[] {
    if (!this.product || !this.product.stock) return [];
    return Array.from(new Set(this.product.stock.map(s => s.color).filter(Boolean)));
  }

  // Getter for unique sizes for the selected color
  get uniqueSizesForSelectedColor(): string[] {
    if (!this.product || !this.product.stock) return [];
    return Array.from(new Set(this.product.stock.filter(s => s.color === this.selectedColor).map(s => s.size)));
  }

  // Getter for all unique sizes in the product, sorted logically
  get allUniqueSizes(): string[] {
    if (!this.product || !this.product.stock) return [];
    const logicalOrder = ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'Única'];
    const uniqueSizes = Array.from(new Set(this.product.stock.map(s => s.size)));
    // Sort by logical order, then alphabetically for any others
    return uniqueSizes.sort((a, b) => {
      const ia = logicalOrder.indexOf(a);
      const ib = logicalOrder.indexOf(b);
      if (ia !== -1 && ib !== -1) return ia - ib;
      if (ia !== -1) return -1;
      if (ib !== -1) return 1;
      return a.localeCompare(b);
    });
  }

  // Check if a size is available for the selected color
  isSizeAvailableForColor(size: string): boolean {
    if (!this.product || !this.product.stock) return false;
    return this.product.stock.some(s => s.color === this.selectedColor && s.size === size && s.quantity > 0);
  }
}
