import { Component, OnInit, NgZone } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { DataService } from '../shared/services/data.service';
import { CommonModule } from '@angular/common';
import { CustomButtonComponent } from '../shared/components/custom-button/custom-button.component';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterModule, CustomButtonComponent],
  templateUrl: './home.component.html',
  styleUrl: './home.component.sass'
})
export class HomeComponent implements OnInit {
  public collections: any[] = [];
  public products: any[] = [];
  public selectedCollection: any = null;
  public selectedCollectionProducts: any[] = [];
  constructor(public router: Router, private dataService: DataService, private ngZone: NgZone) {}

  ngOnInit() {
    this.ngZone.run(() => {
      this.dataService.refreshCollections(true).subscribe(collections => {
        this.collections = collections;
      });
    });
    this.ngZone.run(() => {
      this.dataService.refreshProducts(true).subscribe(products => {
        this.products = products;
      });
    });
  }

  getCollectionImage(collection: any): string {
    // Assumes collection.name is a year like '2025'
    return `./media/c${collection.name}.jpg`;
  }

  getRandomCollectionImage(collection: any): string {
    const productsInCollection = this.products.filter(p => p.collection === collection.name && p.imgLink);
    if (productsInCollection.length > 0) {
      const idx = Math.floor(Math.random() * productsInCollection.length);
      return productsInCollection[idx].imgLink;
    }
    // fallback asset
    return 'assets/texture0.jpg';
  }

  goToAboutMe() {
    this.router.navigate(['/about-me']);
  }

  openCollectionModal(collection: any) {
    this.selectedCollection = collection;
    this.selectedCollectionProducts = this.products.filter(p => p.collection === collection.name);
  }

  closeCollectionModal() {
    this.selectedCollection = null;
    this.selectedCollectionProducts = [];
  }
}
