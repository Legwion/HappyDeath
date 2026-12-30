import { Injectable, NgZone } from '@angular/core';
import { Firestore, collection, getDocs } from '@angular/fire/firestore';

@Injectable({ providedIn: 'root' })
export class CloudDataService {
  constructor(private firestore: Firestore, private ngZone: NgZone) {}

  async getCloudCollection(collectionName: string): Promise<any[]> {
    const collRef = collection(this.firestore, collectionName);
    const snapshot = await getDocs(collRef);
    const docs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    return this.ngZone.run(() => docs);
  }
} 
