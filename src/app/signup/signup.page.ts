import { Component, OnInit } from '@angular/core';
import { FireserviceService } from '../fireservice.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-signup',
  templateUrl: './signup.page.html',
  styleUrls: ['./signup.page.scss'],
})
export class SignupPage implements OnInit {
  public email:any;
  public password:any;
  public name:any;
  constructor(
    public fireService:FireserviceService,
    public router:Router
  ) { }

  ngOnInit() {
  }

  signup(){
    const name = (this.name || '').trim();
    const email = (this.email || '').trim();
    if(!name || name.length > 80){
      alert('Informe um nome com até 80 caracteres.');
      return;
    }
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){
      alert('Informe um e-mail válido.');
      return;
    }
    if(!this.password || this.password.length < 8){
      alert('A senha precisa ter pelo menos 8 caracteres.');
      return;
    }

    this.fireService.signup({email,password:this.password}).then(res=>{
      if(res.user && res.user.uid){
        // A senha fica só no Firebase Auth; no Firestore vão apenas dados de perfil.
        const data = {
          email,
          name,
          uid:res.user.uid
        }
        this.password = '';
        this.fireService.saveDetails(data).then(()=>{
         alert('Conta Cadastrada!');
         this.router.navigateByUrl('');
        },()=>{
          alert('Não foi possível salvar seus dados. Tente novamente.');
        })
      }
    },err=>{
      alert(err.message);
    })
  }


  login(){
    this.router.navigateByUrl('');
  }

}
