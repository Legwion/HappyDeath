import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: 'home', loadComponent: () => import('./home/home.component').then(m => m.HomeComponent) },
  { path: 'about', loadComponent: () => import('./about-me/about-me.component').then(m => m.AboutMeComponent) },
  { path: 'shop', loadComponent: () => import('./shop/shop.component').then(m => m.ShopComponent) },
  { path: 'shop/:id', loadComponent: () => import('./item/item.component').then(m => m.ItemComponent) },
  { path: 'login', loadComponent: () => import('./login/login.component').then(m => m.LoginComponent) },
  { path: 'register', loadComponent: () => import('./register/register.component').then(m => m.RegisterComponent) },
  { path: 'cart', loadComponent: () => import('./cart/cart.component').then(m => m.CartComponent) },
  { path: 'checkout', loadComponent: () => import('./checkout/checkout.component').then(m => m.CheckoutComponent) },
  { path: 'order-success', loadComponent: () => import('./order-success/order-success.component').then(m => m.OrderSuccessComponent) },
  { path: 'user-config', loadComponent: () => import('./user-config/user-config.component').then(m => m.UserConfigComponent) },
  { path: 'collection/:name', loadComponent: () => import('./collection/collection.component').then(m => m.CollectionComponent) },
  { path: '**', redirectTo: 'home' }
];