import { Injectable, NgZone } from '@angular/core';
import { Auth, User, signInWithEmailAndPassword, createUserWithEmailAndPassword, signInWithPopup, GoogleAuthProvider, signOut, UserCredential } from '@angular/fire/auth';
import { BehaviorSubject, Observable } from 'rxjs';
import { map } from 'rxjs/operators';

const USER_KEY = 'user';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private userSubject = new BehaviorSubject<User | null>(null);
  public user$: Observable<User | null> = this.userSubject.asObservable();

  constructor(private auth: Auth, private ngZone: NgZone) {
    this.loadUserFromStorage();
    // Listen to Firebase auth state changes
    this.ngZone.run(() => {
      this.auth.onAuthStateChanged(user => {
        this.ngZone.run(() => {
          this.userSubject.next(user);
          if (user) {
            localStorage.setItem(USER_KEY, JSON.stringify(user));
          } else {
            localStorage.removeItem(USER_KEY);
          }
        });
      });
    });
  }

  private loadUserFromStorage() {
    const data = localStorage.getItem(USER_KEY);
    if (data) {
      try {
        const user = JSON.parse(data);
        this.userSubject.next(user);
      } catch {}
    }
  }

  // Email/Password Authentication
  signInWithEmail(email: string, password: string): Observable<UserCredential> {
    return new Observable(observer => {
      this.ngZone.runOutsideAngular(() => {
        signInWithEmailAndPassword(this.auth, email, password)
          .then(credential => {
            this.ngZone.run(() => {
              this.userSubject.next(credential.user);
              localStorage.setItem(USER_KEY, JSON.stringify(credential.user));
              observer.next(credential);
              observer.complete();
            });
          })
          .catch(error => {
            this.ngZone.run(() => observer.error(error));
          });
      });
    });
  }

  signUpWithEmail(email: string, password: string): Observable<UserCredential> {
    return new Observable(observer => {
      this.ngZone.runOutsideAngular(() => {
        createUserWithEmailAndPassword(this.auth, email, password)
          .then(credential => {
            this.ngZone.run(() => {
              this.userSubject.next(credential.user);
              localStorage.setItem(USER_KEY, JSON.stringify(credential.user));
              observer.next(credential);
              observer.complete();
            });
          })
          .catch(error => {
            this.ngZone.run(() => observer.error(error));
          });
      });
    });
  }

  // Google Authentication
  signInWithGoogle(): Observable<UserCredential> {
    return new Observable(observer => {
      this.ngZone.runOutsideAngular(() => {
        const provider = new GoogleAuthProvider();
        signInWithPopup(this.auth, provider)
          .then(credential => {
            this.ngZone.run(() => {
              this.userSubject.next(credential.user);
              localStorage.setItem(USER_KEY, JSON.stringify(credential.user));
              observer.next(credential);
              observer.complete();
            });
          })
          .catch(error => {
            this.ngZone.run(() => observer.error(error));
          });
      });
    });
  }

  // Sign Out
  signOut(): Observable<void> {
    return new Observable(observer => {
      this.ngZone.runOutsideAngular(() => {
        signOut(this.auth)
          .then(() => {
            this.ngZone.run(() => {
              this.userSubject.next(null);
              localStorage.removeItem(USER_KEY);
              observer.next();
              observer.complete();
            });
          })
          .catch(error => {
            this.ngZone.run(() => observer.error(error));
          });
      });
    });
  }

  // Get Current User (as observable)
  getCurrentUser(): Observable<User | null> {
    return this.user$;
  }

  // Check if user is authenticated
  isAuthenticated(): Observable<boolean> {
    return this.user$.pipe(map(user => !!user));
  }
} 
