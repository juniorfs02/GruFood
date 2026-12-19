import { computed, inject, Injectable, signal } from '@angular/core';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  type User,
  type UserCredential,
} from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import { DEMO_UID, DemoService } from './demo.service';
import { FIREBASE_AUTH, FIRESTORE } from './firebase';

export interface UserProfile {
  uid: string;
  name: string;
  email: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly auth = inject(FIREBASE_AUTH);
  private readonly db = inject(FIRESTORE);
  private readonly demo = inject(DemoService);

  /** Usuário logado; `undefined` enquanto o Firebase ainda restaura a sessão. */
  readonly user = signal<User | null | undefined>(undefined);

  /** Quem é o dono das indicações: a conta logada ou o visitante da demonstração. */
  readonly uid = computed(() => (this.demo.active() ? DEMO_UID : (this.user()?.uid ?? null)));

  constructor() {
    onAuthStateChanged(this.auth, (user) => this.user.set(user));
  }

  /** Espera o Firebase restaurar a sessão salva e devolve o usuário (ou null). */
  async currentUser(): Promise<User | null> {
    await this.auth.authStateReady();
    return this.auth.currentUser;
  }

  login(email: string, password: string): Promise<UserCredential> {
    return signInWithEmailAndPassword(this.auth, email, password);
  }

  signup(email: string, password: string): Promise<UserCredential> {
    return createUserWithEmailAndPassword(this.auth, email, password);
  }

  logout(): Promise<void> {
    return signOut(this.auth);
  }

  // Nunca grave a senha aqui: quem guarda a senha é o Firebase Auth.
  saveProfile(profile: UserProfile): Promise<void> {
    return setDoc(doc(this.db, 'users', profile.uid), {
      uid: profile.uid,
      name: profile.name,
      email: profile.email,
    });
  }
}
