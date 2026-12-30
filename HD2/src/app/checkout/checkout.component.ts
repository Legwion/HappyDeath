import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../shared/services/auth.service';
import { DataService } from '../shared/services/data.service';
import { Subscription } from 'rxjs';
import { FirestoreService } from '../firestore.service';
import { CustomButtonComponent } from '../shared/components/custom-button/custom-button.component';
import { ShippingService, ShippingZone } from '../shared/services/shipping.service';
import { CustomPlusMinusComponent } from '../shared/components/custom-plus-minus/custom-plus-minus.component';

interface CartItem {
  id: string;
  title: string;
  imgLink: string;
  price: number;
  quantity: number;
  selectedSize?: string;
  selectedColor?: string;
}

interface Order {
  id?: string;
  userId: string;
  userEmail: string;
  items: CartItem[];
  total: number;
  shippingInfo: {
    firstName: string;
    lastName: string;
    email: string;
    address: string;
    city: string;
    postalCode: string;
    country: string;
    phone: string;
  };
  // Never store the full card number, expiry date or CVV.
  paymentInfo: {
    last4: string;
    cardholderName: string;
  };
  status: 'pending' | 'confirmed' | 'shipped' | 'delivered';
  createdAt: Date;
}

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [CommonModule, FormsModule, CustomButtonComponent],
  templateUrl: './checkout.component.html',
  styleUrls: ['./checkout.component.sass']
})
export class CheckoutComponent implements OnInit, OnDestroy {
  cartItems: CartItem[] = [];
  currentUser: any = null;
  loading = false;
  error = '';
  userProfileSub: Subscription | null = null;
  authSub: Subscription | null = null;
  countryWatchId: ReturnType<typeof setInterval> | null = null;
  
  // Form data
  shippingInfo = {
    firstName: '',
    lastName: '',
    email: '',
    address: '',
    city: '',
    postalCode: '',
    country: '',
    phone: ''
  };

  paymentInfo = {
    cardNumber: '',
    expiryDate: '',
    cvv: '',
    cardholderName: ''
  };

  private lastSavedShippingInfo: any = null;

  successPopup = false;
  successMessage = '';

  shippingCost = 0;
  shippingZone: ShippingZone = 'international';
  baseShippingCost = 7.99; // You can adjust this as needed

  constructor(
    private authService: AuthService,
    private firestoreService: FirestoreService,
    private dataService: DataService,
    private router: Router,
    private shippingService: ShippingService
  ) {}

  ngOnInit() {
    this.dataService.refreshProducts(true).subscribe();
    // Check if user is logged in
    this.authSub = this.authService.user$.subscribe(user => {
      if (!user) {
        this.router.navigate(['/login']);
        return;
      }
      this.currentUser = user;
      this.shippingInfo.email = user.email || '';
      // Try autofill from localStorage, then Firestore
      this.autofillShippingInfo();
    });
    // Load cart items
    this.loadCart();
    // Watch for country changes (simple polling, or use Angular forms for reactive approach)
    let lastCountry = this.shippingInfo.country;
    this.countryWatchId = setInterval(() => {
      if (this.shippingInfo.country !== lastCountry) {
        lastCountry = this.shippingInfo.country;
        this.updateShippingCost();
      }
    }, 500);
  }

  ngOnDestroy() {
    if (this.userProfileSub) this.userProfileSub.unsubscribe();
    if (this.authSub) this.authSub.unsubscribe();
    if (this.countryWatchId) clearInterval(this.countryWatchId);
  }

  autofillShippingInfo() {
    // 1. Try localStorage
    const cached = localStorage.getItem('shippingInfo');
    if (cached) {
      try {
        const info = JSON.parse(cached);
        if (info && info.email === this.shippingInfo.email) {
          this.shippingInfo = { ...this.shippingInfo, ...info };
          this.lastSavedShippingInfo = { ...info };
          this.updateShippingCost();
          return;
        }
      } catch {}
    }
    // 2. Try Firestore (if logged in)
    if (this.currentUser && this.currentUser.uid) {
      this.userProfileSub = this.firestoreService.getDocument<any>('users', this.currentUser.uid).subscribe(profile => {
        if (profile && profile.shippingInfo) {
          this.shippingInfo = { ...this.shippingInfo, ...profile.shippingInfo };
          this.lastSavedShippingInfo = { ...profile.shippingInfo };
          localStorage.setItem('shippingInfo', JSON.stringify(this.shippingInfo));
          this.updateShippingCost();
        }
      });
    }
  }

  loadCart() {
    const savedCart = localStorage.getItem('cart');
    if (savedCart) {
      this.cartItems = JSON.parse(savedCart);
    }
    
    if (this.cartItems.length === 0) {
      this.router.navigate(['/cart']);
    }
  }

  getSubtotal(): number {
    return this.cartItems.reduce((total, item) => total + (item.price * item.quantity), 0);
  }

  updateShippingCost() {
    this.shippingZone = this.shippingService.getShippingZone(this.shippingInfo.country);
    if (this.shippingZone === 'spain') {
      this.baseShippingCost = 7.99;
    } else if (this.shippingZone === 'europe') {
      this.baseShippingCost = 16.99;
    } else {
      this.baseShippingCost = 24.99;
    }
    this.shippingCost = this.shippingService.calculateShippingCost(this.baseShippingCost, this.shippingZone);
  }

  getShipping(): number {
    return this.shippingCost;
  }

  getTotal(): number {
    return this.getSubtotal() + this.getShipping();
  }

  /** Thumbnails are stored as text: leave them out if they could pass Firestore's 1 MiB per document. */
  private orderItems(): CartItem[] {
    const size = this.cartItems.reduce((sum, item) => sum + (item.imgLink?.length || 0), 0);
    return size > 700_000 ? this.cartItems.map(item => ({ ...item, imgLink: '' })) : this.cartItems;
  }

  async processOrder() {
    console.log('processOrder called');
    if (!this.currentUser) {
      this.error = 'Please log in to complete your order';
      console.log('No user, aborting');
      return;
    }

    if (!this.validateForm()) {
      console.log('Form invalid, aborting');
      return;
    }

    this.loading = true;
    this.error = '';
    console.log('Starting order process...');

    try {
      // Check stock before placing order
      const products = await this.dataService.getProductsOnce() || [];
      console.log('Fetched products:', products);
      for (const item of this.cartItems) {
        const product = products.find((p: any) => p.id === item.id);
        if (!product) {
          this.error = `Product not found: ${item.title}`;
          this.loading = false;
          console.log('Product not found:', item.title);
          return;
        }
        let inStock = true;
        if (Array.isArray(product.stock) && (item.selectedSize || item.selectedColor)) {
          const size = item.selectedSize || '';
          const color = item.selectedColor || '';
          const stockEntry = product.stock.find(
            (s: any) =>
              (size ? s.size === size : true) &&
              (color ? s.color === color : true)
          );
          if (!stockEntry || (stockEntry.quantity || 0) < item.quantity) {
            inStock = false;
          }
        } else if (typeof product.quantity === 'number') {
          if ((product.quantity || 0) < item.quantity) {
            inStock = false;
          }
        }
        if (!inStock) {
          this.error = `Not enough stock for: ${item.title}`;
          this.loading = false;
          console.log('Not enough stock for:', item.title);
          return;
        }
      }
      console.log('Stock check passed');

      const order: Order = {
        userId: this.currentUser.uid,
        userEmail: this.currentUser.email,
        items: this.orderItems(),
        total: this.getTotal(),
        shippingInfo: this.shippingInfo,
        paymentInfo: {
          last4: this.paymentInfo.cardNumber.replace(/\D/g, '').slice(-4),
          cardholderName: this.paymentInfo.cardholderName
        },
        status: 'pending',
        createdAt: new Date()
      };

      // Save order to Firestore
      await this.dataService.addOrder(order);
      console.log('Order added to DB');

      // Decrement stock for each product/variant
      for (const item of this.cartItems) {
        try {
          const product = products.find((p: any) => p.id === item.id);
          if (!product) continue;
          const updatedProduct = { ...product };
          if (Array.isArray(updatedProduct.stock) && (item.selectedSize || item.selectedColor)) {
            const size = item.selectedSize || '';
            const color = item.selectedColor || '';
            const stockEntry = updatedProduct.stock.find(
              (s: any) =>
                (size ? s.size === size : true) &&
                (color ? s.color === color : true)
            );
            if (stockEntry) {
              stockEntry.quantity = Math.max(0, (stockEntry.quantity || 0) - item.quantity);
            }
            updatedProduct.quantity = updatedProduct.stock.reduce((sum: number, s: any) => sum + (s.quantity || 0), 0);
            updatedProduct.soldOut = updatedProduct.quantity === 0;
          } else if (typeof updatedProduct.quantity === 'number') {
            updatedProduct.quantity = Math.max(0, (updatedProduct.quantity || 0) - item.quantity);
            updatedProduct.soldOut = updatedProduct.quantity === 0;
          }
          await this.dataService.updateProduct(item.id, updatedProduct);
          console.log('Updated product stock for', item.title);
        } catch (err) {
          console.error('Error updating product stock:', err);
        }
      }
      
      // Save shipping info to Firestore and localStorage if changed
      if (!this.lastSavedShippingInfo || !this.isShippingInfoEqual(this.shippingInfo, this.lastSavedShippingInfo)) {
        try {
          await this.firestoreService.updateDocument('users', this.currentUser.uid, { shippingInfo: this.shippingInfo });
          console.log('Updated user shipping info in Firestore');
        } catch (err: any) {
          if (err && err.message && err.message.includes('No document to update')) {
            try {
              await this.firestoreService.setDocument('users', this.currentUser.uid, { shippingInfo: this.shippingInfo });
              console.log('Created user doc with shipping info');
            } catch (setDocErr) {
              this.error = 'Order placed, but failed to save shipping info.';
              console.error('Failed to create user doc with shipping info:', setDocErr);
              // Do not throw, allow order success to show
            }
          } else {
            this.error = 'Order placed, but failed to save shipping info.';
            console.error('Failed to update user shipping info:', err);
            // Do not throw, allow order success to show
          }
        }
        localStorage.setItem('shippingInfo', JSON.stringify(this.shippingInfo));
        this.lastSavedShippingInfo = { ...this.shippingInfo };
      }
      
      // Clear cart
      localStorage.removeItem('cart');
      console.log('Cart cleared');
      
      // Show popup and redirect to shop
      this.successMessage = '¡Compra realizada con éxito!';
      this.successPopup = true;
      console.log('Order processed successfully, showing popup');
      setTimeout(() => {
        this.successPopup = false;
        this.router.navigate(['/shop']);
      }, 2000);
      
    } catch (error: any) {
      this.error = error?.message || 'Failed to process order. Please try again.';
      console.error('Order processing error:', error);
    } finally {
      this.loading = false;
      console.log('Order process finished, loading set to false');
    }
  }

  validateForm(): boolean {
    if (!this.shippingInfo.firstName || !this.shippingInfo.lastName || 
        !this.shippingInfo.address || !this.shippingInfo.city || 
        !this.shippingInfo.postalCode || !this.shippingInfo.country || 
        !this.shippingInfo.phone) {
      this.error = 'Please fill in all shipping information';
      return false;
    }

    if (!this.paymentInfo.cardNumber || !this.paymentInfo.expiryDate || 
        !this.paymentInfo.cvv || !this.paymentInfo.cardholderName) {
      this.error = 'Please fill in all payment information';
      return false;
    }

    // Basic card validation
    if (this.paymentInfo.cardNumber.replace(/\s/g, '').length < 13) {
      this.error = 'Please enter a valid card number';
      return false;
    }

    if (this.paymentInfo.cvv.length < 3) {
      this.error = 'Please enter a valid CVV';
      return false;
    }

    return true;
  }

  useTestCard() {
    this.paymentInfo = {
      cardholderName: 'HoRobot',
      cardNumber: '1312 2323 1312 2323',
      expiryDate: '23/32',
      cvv: '666'
    };
  }

  goBack() {
    this.router.navigate(['/cart']);
  }

  isShippingInfoEqual(a: any, b: any): boolean {
    return a && b && Object.keys(this.shippingInfo).every(key => a[key] === b[key]);
  }

  removeCartItem(item: CartItem) {
    this.cartItems = this.cartItems.filter(i => i !== item);
    localStorage.setItem('cart', JSON.stringify(this.cartItems));
  }
} 
