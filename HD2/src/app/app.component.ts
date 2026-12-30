import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { NavbarComponent } from "./navbar/navbar.component";
import { GlobalMessageComponent } from "./shared/components/global-message/global-message.component";
import { CustomScrollbarDirective } from "./shared/components/custom-scrollbar/custom-scrollbar.component";
import { LoadingComponent } from "./loading/loading.component";
import { ConfirmDialogComponent } from "./shared/components/confirm-dialog/confirm-dialog.component";

@Component({
  selector: 'app-root',
  imports: [
    RouterOutlet,
    NavbarComponent,
    GlobalMessageComponent,
    CustomScrollbarDirective,
    LoadingComponent,
    ConfirmDialogComponent
  ],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.sass']
})
export class AppComponent {
  title = 'HD';
  constructor() {
    // Clear local order and product cache on app startup
    localStorage.removeItem('cache_orders');
    localStorage.removeItem('cache_products');
  }
}
