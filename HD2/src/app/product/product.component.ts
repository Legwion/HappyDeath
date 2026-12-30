import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

interface Product {
  id?: string;
  title: string;
  imgLink: string;
  category: 'clothing' | 'sizes' | 'accessories' | 'pieces';
  color?: string[];
  size?: string[];
  collection?: string;
  price: number;
  quantity?: number;
  unique?: boolean;
  description?: string;
  stock?: {
    size: string;
    color: string;
    quantity: number;
  }[];
}

@Component({
  selector: 'app-product',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './product.component.html',
  styleUrl: './product.component.sass'
})
export class ProductComponent {
  @Input() product!: Product;

  isSoldOut(product: Product): boolean {
    if (typeof product.quantity === 'number') {
      return product.quantity === 0;
    }
    if (product.stock && Array.isArray(product.stock)) {
      return product.stock.length === 0 || product.stock.every((cell: any) => (cell.quantity || 0) === 0);
    }
    return false;
  }
}
