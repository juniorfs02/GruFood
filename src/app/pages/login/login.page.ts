import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { FireserviceService } from '../fireservice.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
})
export class LoginPage implements OnInit {
  public email:any;
  public password:any;

  constructor(
    public router:Router,
    public fireService:FireserviceService
  ) { }

  ngOnInit() {
  }


  login(){
    const email = (this.email || '').trim();
    if(!email || !this.password){
      alert('Informe e-mail e senha.');
      return;
    }
    this.fireService.loginWithEmail({email,password:this.password}).then(res=>{
      if(res.user && res.user.uid){
        this.password = '';
        this.router.navigateByUrl('home');
      }
    },()=>{
      // Mensagem genérica de propósito: não revela se o e-mail existe.
      alert('E-mail ou senha inválidos.');
    })
  }

  signup(){
    this.router.navigateByUrl('signup');
  }
}
