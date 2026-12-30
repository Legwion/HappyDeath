import { Injectable, NgZone } from '@angular/core';
import { Firestore, collection, doc, docData, addDoc, setDoc, updateDoc, deleteDoc, query, where, getDocs, collectionData } from '@angular/fire/firestore';
import { firstValueFrom, Observable } from 'rxjs';
import { take } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class FirestoreService {
  constructor(private firestore: Firestore, private ngZone: NgZone) {}

  // Create
  addDocument<T>(collectionName: string, data: T) {
    return this.ngZone.run(() => {
      const collRef = collection(this.firestore, collectionName);
      return addDoc(collRef, data as any);
    });
  }

  // One-time read (get all documents)
  getCollection<T>(collectionName: string): Observable<(T & { id: string })[]> {
    return this.ngZone.run(() => {
      const collRef = collection(this.firestore, collectionName);
      return collectionData(collRef, { idField: 'id' }) as Observable<(T & { id: string })[]>;
    });
  }

  // One-time read (get single document)
  getDocument<T>(collectionName: string, docId: string): Observable<T | undefined> {
    return this.ngZone.run(() => {
      const docRef = doc(this.firestore, collectionName, docId);
      return docData(docRef).pipe(take(1)) as Observable<T | undefined>;
    });
  }

  // Add or update document
  setDocument<T>(collectionName: string, docId: string, data: T) {
    return this.ngZone.run(() => {
      const docRef = doc(this.firestore, collectionName, docId);
      return setDoc(docRef, data as any);
    });
  }

  // Update document
  updateDocument<T>(collectionName: string, docId: string, data: Partial<T>) {
    return this.ngZone.run(() => {
      const docRef = doc(this.firestore, collectionName, docId);
      return updateDoc(docRef, data as any);
    });
  }

  // Delete document
  deleteDocument(collectionName: string, docId: string) {
    return this.ngZone.run(() => {
      const docRef = doc(this.firestore, collectionName, docId);
      return deleteDoc(docRef);
    });
  }

  // Query collection with where
  queryCollection<T>(collectionName: string, field: string, op: any, value: any): Observable<(T & { id: string })[]> {
    return this.ngZone.run(() => {
      const collRef = collection(this.firestore, collectionName);
      const q = query(collRef, where(field, op, value));
      return collectionData(q, { idField: 'id' }) as Observable<(T & { id: string })[]>;
    });
  }

  // Get document once (promise)
  async getDocumentOnce<T>(collectionName: string, docId: string): Promise<T | undefined> {
    const docRef = doc(this.firestore, collectionName, docId);
    return this.ngZone.run(() => firstValueFrom(docData(docRef).pipe(take(1)))) as Promise<T | undefined>;
  }
}
