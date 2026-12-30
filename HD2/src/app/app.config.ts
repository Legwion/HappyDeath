import { ApplicationConfig, provideZoneChangeDetection } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideFirebaseApp, initializeApp } from '@angular/fire/app';
import { provideFirestore, getFirestore, connectFirestoreEmulator } from '@angular/fire/firestore';
import { provideAuth, getAuth } from '@angular/fire/auth';
// import { provideStorage, getStorage, connectStorageEmulator } from '@angular/fire/storage';
import { environment } from './environment';

import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(routes),
    provideFirebaseApp(() => initializeApp(environment.firebaseConfig)),
    provideFirestore(() => {
      const firestore = getFirestore();
      if (environment.useEmulators && !environment.production && typeof window !== 'undefined' && window.location.hostname === 'localhost') {
        connectFirestoreEmulator(firestore, 'localhost', 8081);
        console.info('Connected to Firestore emulator at localhost:8081');
      } else {
        console.info('Using real Firestore API');
      }
      return firestore;
    }),
    provideAuth(() => getAuth()),
    // provideStorage(() => {
    //   const storage = getStorage();
    //   if (typeof window !== 'undefined' && window.location.hostname === 'localhost') {
    //     connectStorageEmulator(storage, 'localhost', 9199);
    //   }
    //   return storage;
    // })
  ]
};
