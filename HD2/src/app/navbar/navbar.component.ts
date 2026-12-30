import { Component, HostListener, ViewChild, ElementRef, OnInit, Renderer2, NgZone } from '@angular/core';
import { Router, NavigationEnd, RouterModule } from '@angular/router';
import { AuthService } from '../shared/services/auth.service';
import { User } from '@angular/fire/auth';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { trigger, state, style, animate, transition } from '@angular/animations';
import { CustomButtonComponent } from '../shared/components/custom-button/custom-button.component';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './navbar.component.html',
  styleUrl: './navbar.component.sass',
  animations: [
    trigger('logoMove', [
      state('home', style({
        position: 'fixed',
        left: '{{homeLeft}}px',
        top: '{{homeTop}}px',
        width: '{{homeWidth}}px',
        height: '{{homeHeight}}px',
        transform: 'translate(0,0) scale(1)',
        opacity: 1,
        zIndex: 1001
      }), { params: { homeLeft: 0, homeTop: 0, homeWidth: 0, homeHeight: 0 } }),
      state('navbar', style({
        position: 'fixed',
        left: '{{navLeft}}px',
        top: '{{navTop}}px',
        width: '{{navWidth}}px',
        height: '{{navHeight}}px',
        transform: 'translate(0,0) scale(1)',
        opacity: 1,
        zIndex: 1001
      }), { params: { navLeft: 0, navTop: 0, navWidth: 0, navHeight: 0 } }),
      transition('home <=> navbar', [
        animate('0.7s cubic-bezier(0.77,0,0.175,1)')
      ])
    ])
  ]
})
export class NavbarComponent implements OnInit {
  public scrolled = false;
  public user: User | null = null;
  public showUserPopup = false;
  public loginEmail = '';
  public loginPassword = '';
  public loginError = '';
  public loginLoading = false;
  public mobileMenuOpen = false;

  @ViewChild('userPopup') userPopupRef?: ElementRef;

  constructor(
    private router: Router,
    private authService: AuthService,
    private renderer: Renderer2,
    private ngZone: NgZone
  ) {
    this.authService.user$.subscribe(user => {
      this.user = user;
      console.log('[Navbar] user:', user);
      if (!user) this.showUserPopup = false;
    });
  }

  ngOnInit() {
    this.router.events.subscribe(event => {
      // No animation logic needed
    });
  }

  get userInitial(): string {
    if (this.user && this.user.email) {
      return this.user.email.charAt(0).toUpperCase();
    }
    return '?';
  }

  onUserInitialClick() {
    this.showUserPopup = !this.showUserPopup;
    this.loginError = '';
    this.loginEmail = '';
    this.loginPassword = '';
  }

  login() {
    this.loginLoading = true;
    this.loginError = '';
    this.authService.signInWithEmail(this.loginEmail, this.loginPassword).subscribe({
      next: () => {
        this.loginLoading = false;
        this.showUserPopup = false;
      },
      error: (err) => {
        this.loginLoading = false;
        this.loginError = 'Email o contraseña incorrectos';
      }
    });
  }

  goToSignUp() {
    this.showUserPopup = false;
    this.router.navigate(['/register']);
  }

  goToCart() {
    this.router.navigate(['/cart']);
  }

  goToLogin() {
    this.router.navigate(['/login']);
  }

  goToUserConfig() {
    this.showUserPopup = false;
    this.router.navigate(['/user-config']);
  }

  logout() {
    this.authService.signOut().subscribe();
    this.showUserPopup = false;
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent) {
    if (this.showUserPopup && this.userPopupRef && !this.userPopupRef.nativeElement.contains(event.target)) {
      this.showUserPopup = false;
    }
  }

  toggleMobileMenu() {
    this.mobileMenuOpen = !this.mobileMenuOpen;
  }

  closeMobileMenu() {
    this.mobileMenuOpen = false;
  }
}
