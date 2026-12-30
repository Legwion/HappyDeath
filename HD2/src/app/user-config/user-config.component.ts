import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../shared/services/auth.service';
import { User } from '@angular/fire/auth';
import { CustomButtonComponent } from '../shared/components/custom-button/custom-button.component';

interface Card {
  id: string;
  name: string;
  number: string;
  expiry: string;
}

@Component({
  selector: 'app-user-config',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './user-config.component.html',
  styleUrls: ['./user-config.component.sass']
})
export class UserConfigComponent {
  user: User | null = null;
  cards: Card[] = [];
  showAddCard = false;
  editCardIndex: number | null = null;
  cardForm = {
    name: '',
    number: '',
    expiry: ''
  };

  constructor(private authService: AuthService, private router: Router) {
    this.authService.user$.subscribe(u => this.user = u);
    // TODO: Load cards from backend or localStorage
    this.cards = [];
  }

  logout() {
    this.authService.signOut().subscribe(() => {
      this.router.navigate(['/login']);
    });
  }

  openAddCard() {
    this.showAddCard = true;
    this.editCardIndex = null;
    this.cardForm = { name: '', number: '', expiry: '' };
  }

  editCard(i: number) {
    this.editCardIndex = i;
    this.showAddCard = true;
    this.cardForm = { ...this.cards[i] };
  }

  saveCard() {
    if (this.editCardIndex !== null) {
      this.cards[this.editCardIndex] = { ...this.cardForm, id: this.cards[this.editCardIndex].id };
    } else {
      this.cards.push({ ...this.cardForm, id: Math.random().toString(36).slice(2) });
    }
    this.showAddCard = false;
    this.editCardIndex = null;
    this.cardForm = { name: '', number: '', expiry: '' };
    // TODO: Save cards to backend or localStorage
  }

  deleteCard(i: number) {
    this.cards.splice(i, 1);
    // TODO: Save cards to backend or localStorage
  }

  cancelCardForm() {
    this.showAddCard = false;
    this.editCardIndex = null;
    this.cardForm = { name: '', number: '', expiry: '' };
  }

  getCardLabel(card: Card) {
    return `${card.name} •••• ${card.number.slice(-4)} (${card.expiry})`;
  }

  get userInfo(): User {
    return this.user as User;
  }
} 