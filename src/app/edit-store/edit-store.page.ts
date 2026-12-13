import { FireserviceService } from './../fireservice.service';
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';

const TIPOS_VALIDOS = ['Fast Food', 'Restaurante', 'Pizzaria', 'Outro'];

@Component({
  selector: 'app-edit-store',
  templateUrl: './edit-store.page.html',
  styleUrls: ['./edit-store.page.scss'],
})
export class EditStorePage implements OnInit {

  isEdit: boolean;
  type: string;
  title: string;
  subTitle: string;
  amount: string;
  address: string;
  id: any;
  loading: boolean;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private fireService: FireserviceService
  ) {
    this.route.params.subscribe((data:any) => {
      this.id = data.type;
      if(data.type == 'add'){
        this.isEdit = false;
      }else{
        this.isEdit = true;
        this.fireService.get_single_transaction(data.type).subscribe((data:any) => {
          if(!data){
            return;
          }
          this.type = data.type; 
          this.title = data.title; 
          this.subTitle = data.subTitle; 
          this.address = data.address; 
          this.amount = data.amount; 
        })      
      }
    }) 
   }

  ngOnInit() {
  }

  /** Valida e normaliza o formulário; devolve null (e avisa o usuário) se algo estiver errado. */
  private buildData() {
    const title = (this.title || '').trim();
    const subTitle = (this.subTitle || '').trim();
    const address = (this.address || '').trim();
    const amount = Number(this.amount);

    if(!TIPOS_VALIDOS.includes(this.type)){
      alert('Selecione o tipo do restaurante.');
      return null;
    }
    if(!title || title.length > 100){
      alert('Informe um título com até 100 caracteres.');
      return null;
    }
    if(subTitle.length > 300 || address.length > 200){
      alert('Descrição (até 300) ou endereço (até 200 caracteres) muito longos.');
      return null;
    }
    if(this.amount === undefined || this.amount === null || String(this.amount).trim() === ''
       || !isFinite(amount) || amount < 0 || amount > 10000){
      alert('Informe um preço médio entre 0 e 10000.');
      return null;
    }
    return { type: this.type, title, subTitle, address, amount };
  }

  async addTransaction(){
    const data = this.buildData();
    if(!data){
      return;
    }
    this.loading = true;
    if(this.isEdit){
      this.updateTransaction(data);
      return;
    }
    const ownerId = await this.fireService.getCurrentUid();
    this.fireService.add_transaction({ ...data, ownerId }).then(() => {
      this.loading = false;
      this.router.navigateByUrl('/store')
    }, () => {
      this.loading = false;
      alert('Não foi possível salvar o restaurante.');
    })
  }

  updateTransaction(data){
    this.fireService.updateTransaction(this.id,data).then(() => {
      this.loading = false;
      this.router.navigateByUrl('/store');
    }, () => {
      this.loading = false;
      alert('Você não tem permissão para editar este restaurante.');
    })
  }

}
