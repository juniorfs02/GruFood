import { Injectable } from "@angular/core";
import { AngularFireAuth } from "@angular/fire/auth";
import { AngularFirestore } from "@angular/fire/firestore";

@Injectable({
  providedIn: "root",
})
export class FireserviceService {
  collectionName = 'gru-food'

  constructor(
    public firestore: AngularFirestore,
    public auth: AngularFireAuth
  ) {}
  loginWithEmail(data) {
    return this.auth.signInWithEmailAndPassword(data.email, data.password);
  }

  signup(data) {
    return this.auth.createUserWithEmailAndPassword(data.email, data.password);
  }

  logout() {
    return this.auth.signOut();
  }

  async getCurrentUid(): Promise<string | null> {
    const user = await this.auth.currentUser;
    return user ? user.uid : null;
  }

  // Nunca grave a senha aqui: quem guarda a senha é o Firebase Auth.
  saveDetails(data: { uid: string; name: string; email: string }) {
    return this.firestore.collection("users").doc(data.uid).set({
      uid: data.uid,
      name: data.name,
      email: data.email,
    });
  }

  getDetails(data) {
    return this.firestore.collection("users").doc(data.uid).valueChanges();
  }

  get_transactions(){
    return this.firestore.collection(this.collectionName).snapshotChanges();
  }

  add_transaction(data){
    return this.firestore.collection(this.collectionName).add(data);
  }

  delete_transaction(id){
    return this.firestore.doc(this.collectionName + '/' + id).delete();
  }

  get_single_transaction(id){
    return this.firestore.collection(this.collectionName).doc(id).valueChanges();
  }

  updateTransaction(id,data){
    return this.firestore.doc(this.collectionName + '/' + id).update(data);
  }
}

