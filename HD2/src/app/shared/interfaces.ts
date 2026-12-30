export interface ProductSize {
  size: string;
  quantity: number;
  colors: string[];
}

export interface ProductStockCell {
  size: string;
  color: string;
  quantity: number;
}

export interface Product {
  id?: string;
  uniqueIdentifier: string; // Unique, required, not shown to user
  title: string;
  description?: string;
  imgLink: string;
  /** How stock is counted (by color and size / by color / one-off), not the shop category. */
  category: 'clothing' | 'sizes' | 'accessories' | 'pieces';
  /** Ids in the `categories` collection. Empty when the product has none. */
  categoryId?: string;
  subcategoryId?: string;
  price: number;
  sizes: ProductSize[];
  stock: ProductStockCell[];
  unique?: boolean;
  soldOut?: boolean;
  collection?: string;
  quantity?: number; // Optional, for pieces
}

export interface Order {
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

export interface CartItem {
  id: string;
  title: string;
  imgLink: string;
  price: number;
  quantity: number;
  selectedSize?: string;
  selectedColor?: string;
}

export interface Collection {
  id?: string;
  name: string;
  description: string;
}

export type EditableProduct = Product & { 
  _editQuantity?: number; 
  _saving?: boolean; 
  _saved?: boolean 
};

export interface ColorInfo {
  name: string;
  hex: string;
}

export interface AdminStats {
  totalProducts: number;
  totalOrders: number;
  totalRevenue: number;
  pendingOrders: number;
}

/** Only a label: stock works as for any product. Products saved before the label existed count as unique if they were "Pieza única". */
export const isUnique = (product: { unique?: boolean; category?: string }): boolean =>
  product.unique ?? product.category === 'pieces';
