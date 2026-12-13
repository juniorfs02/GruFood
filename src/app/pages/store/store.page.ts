import { FireserviceService } from './../fireservice.service';
import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-store',
  templateUrl: './store.page.html',
  styleUrls: ['./store.page.scss'],
})
export class StorePage implements OnInit {
  grufoodTransactions: any;
  currentUid: string | null = null;
  constructor(
    public fireService:FireserviceService
  ) { 
     this.fireService.getCurrentUid().then(uid => this.currentUid = uid);
     this.fireService.get_transactions().subscribe((res)  => {
      this.grufoodTransactions = res.map (e => {
        return {
          id: e.payload.doc.id,
          type: e.payload.doc.data()['type'],
          title: e.payload.doc.data()['title'],
          subTitle: e.payload.doc.data()['subTitle'],
          address: e.payload.doc.data()['address'],
          amount: e.payload.doc.data()['amount'],
          ownerId: e.payload.doc.data()['ownerId'],

        }
      })
     },() => {
      alert('Não foi possível carregar a lista de restaurantes.');
     })
  }

  ngOnInit() {
  }

  // Só o dono vê os botões de editar/apagar; as regras do Firestore garantem isso no servidor.
  isOwner(transaction): boolean {
    return !!this.currentUid && transaction.ownerId === this.currentUid;
  }

  delete_transaction(transactionId){
    this.fireService.delete_transaction(transactionId).catch(() => {
      alert('Você não tem permissão para apagar este restaurante.');
    })
  }

}
