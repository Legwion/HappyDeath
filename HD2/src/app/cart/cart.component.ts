import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { AuthService } from '../shared/services/auth.service';
import { DataService } from '../shared/services/data.service';
import { ConfirmDialogService } from '../shared/services/confirm-dialog.service';
import { MessageService } from '../shared/services/message.service';
import { CustomButtonComponent } from '../shared/components/custom-button/custom-button.component';
import { CustomPlusMinusComponent } from '../shared/components/custom-plus-minus/custom-plus-minus.component';

interface CartItem {
  id: string;
  title: string;
  imgLink: string;
  price: number;
  quantity: number;
  selectedSize?: string;
  selectedColor?: string;
  unavailable?: boolean;
  maxStock?: number;
}

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './cart.component.html',
  styleUrls: ['./cart.component.sass']
})
export class CartComponent implements OnInit {
  cartItems: CartItem[] = [];
  loading = false;
  isLoggedIn = false;

  constructor(
    private authService: AuthService,
    private router: Router,
    private dataService: DataService,
    private messageService: MessageService,
    private confirmDialog: ConfirmDialogService
  ) {}

  ngOnInit() {
    this.dataService.refreshProducts(true).subscribe(products => {
      this.authService.user$.subscribe(user => { this.isLoggedIn = !!user; });
      // Load cart from localStorage after products are loaded
      this.loadCart();
    });
  }

  async loadCart() {
    const savedCart = localStorage.getItem('cart');
    if (savedCart) {
      this.cartItems = JSON.parse(savedCart);
      // Check stock for each item
      const products = this.dataService['products$'].value || [];
      for (const item of this.cartItems) {
        const product = products.find((p: any) => p.id === item.id);
        let maxStock = 0;
        if (!product || product.soldOut) {
          item.unavailable = true;
        } else if (product.category === 'pieces' && typeof product.quantity === 'number') {
          maxStock = product.quantity;
          item.unavailable = maxStock === 0;
        } else if (product.stock && Array.isArray(product.stock)) {
          // Find stock cell for selected color/size
          const cell = product.stock.find((s: any) => s.color === item.selectedColor && s.size === item.selectedSize);
          maxStock = cell ? cell.quantity : 0;
          item.unavailable = maxStock === 0;
        } else if (typeof product.quantity === 'number') {
          maxStock = product.quantity;
          item.unavailable = maxStock === 0;
        } else {
          item.unavailable = true;
        }
        // Clamp quantity to maxStock
        if (!item.unavailable && item.quantity > maxStock) {
          item.quantity = maxStock;
        }
        item['maxStock'] = maxStock; // Store for UI use
      }
      this.saveCart();
    }
  }

  saveCart() {
    localStorage.setItem('cart', JSON.stringify(this.cartItems));
  }

  updateQuantity(itemId: string, newQuantity: number) {
    const item = this.cartItems.find(item => item.id === itemId);
    if (!item) return;
    if (newQuantity <= 0) {
      this.removeItem(itemId);
      return;
    }
    // Prevent increasing above available stock
    const maxStock = item['maxStock'] ?? item.quantity;
    if (newQuantity > maxStock) {
      item.quantity = maxStock;
    } else {
      item.quantity = newQuantity;
    }
    this.saveCart();
  }

  removeItem(itemId: string) {
    this.cartItems = this.cartItems.filter(item => item.id !== itemId);
    this.saveCart();
  }

  getTotalPrice(): number {
    return this.cartItems.reduce((total, item) => total + (item.price * item.quantity), 0);
  }

  getTotalItems(): number {
    return this.cartItems.reduce((total, item) => total + item.quantity, 0);
  }

  checkout() {
    if (!this.isLoggedIn) {
      this.router.navigate(['/login']);
      return;
    }

    if (this.cartItems.length === 0) {
      this.messageService.warning('Your cart is empty!', 4000);
      return;
    }

    if (this.cartItems.some(item => item.unavailable)) {
      this.messageService.warning('Some items in your cart are no longer available. Please remove them to proceed.', 5000);
      return;
    }

    this.router.navigate(['/checkout']);
  }

  continueShopping() {
    this.router.navigate(['/shop']);
  }

  async clearCart() {
    const ok = await this.confirmDialog.confirm({
      title: 'Clear cart',
      message: 'Are you sure you want to clear your cart?',
      confirmText: 'Clear',
      danger: true
    });
    if (ok) {
      this.cartItems = [];
      this.saveCart();
    }
  }
} 