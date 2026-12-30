import { Injectable } from '@angular/core';

export interface Product {
  id?: string;
  title: string;
  imgLink: string;
  colors: string[];
  price: number;
  is_sold_out: boolean;
  is_unique: boolean;
  sizes?: string[];
  category: string;
  description?: string;
  stock?: number;
  created_at: Date;
  updated_at: Date;
  is_active: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class ProductService {
  constructor() {}
}
