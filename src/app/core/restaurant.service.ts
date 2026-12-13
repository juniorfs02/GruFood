import { inject, Injectable } from '@angular/core';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  updateDoc,
  type DocumentData,
} from 'firebase/firestore';
import { Observable } from 'rxjs';
import { FIRESTORE } from './firebase';

export const RESTAURANT_TYPES = ['Fast Food', 'Restaurante', 'Pizzaria', 'Outro'] as const;
export type RestaurantType = (typeof RESTAURANT_TYPES)[number];

export interface RestaurantInput {
  type: RestaurantType;
  title: string;
  subTitle: string;
  address: string;
  amount: number;
}

export interface Restaurant extends RestaurantInput {
  id: string;
  ownerId?: string;
}

const COLLECTION = 'gru-food';

function toRestaurant(id: string, data: DocumentData): Restaurant {
  return {
    id,
    type: data['type'],
    title: data['title'] ?? '',
    subTitle: data['subTitle'] ?? '',
    address: data['address'] ?? '',
    amount: data['amount'],
    ownerId: data['ownerId'],
  };
}

@Injectable({ providedIn: 'root' })
export class RestaurantService {
  private readonly db = inject(FIRESTORE);

  /** Lista em tempo real de todos os restaurantes. */
  list(): Observable<Restaurant[]> {
    return new Observable((subscriber) =>
      onSnapshot(
        collection(this.db, COLLECTION),
        (snapshot) => subscriber.next(snapshot.docs.map((d) => toRestaurant(d.id, d.data()))),
        (error) => subscriber.error(error),
      ),
    );
  }

  /** Um restaurante em tempo real; emite `undefined` se ele não existir. */
  get(id: string): Observable<Restaurant | undefined> {
    return new Observable((subscriber) =>
      onSnapshot(
        doc(this.db, COLLECTION, id),
        (snapshot) =>
          subscriber.next(snapshot.exists() ? toRestaurant(snapshot.id, snapshot.data()) : undefined),
        (error) => subscriber.error(error),
      ),
    );
  }

  async add(data: RestaurantInput, ownerId: string): Promise<void> {
    await addDoc(collection(this.db, COLLECTION), { ...data, ownerId });
  }

  update(id: string, data: RestaurantInput): Promise<void> {
    return updateDoc(doc(this.db, COLLECTION, id), { ...data });
  }

  remove(id: string): Promise<void> {
    return deleteDoc(doc(this.db, COLLECTION, id));
  }
}
