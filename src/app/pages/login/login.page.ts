import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { IonButton, IonContent, IonInput, IonItem, IonText } from '@ionic/angular';
import { AuthService } from '../../core/auth.service';

@Component({
  selector: 'app-login',
  imports: [FormsModule, RouterLink, IonContent, IonItem, IonInput, IonButton, IonText],
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LoginPage {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  email = '';
  password = '';

  async login(): Promise<void> {
    const email = this.email.trim();
    if (!email || !this.password) {
      alert('Informe e-mail e senha.');
      return;
    }
    try {
      await this.auth.login(email, this.password);
      this.password = '';
      await this.router.navigateByUrl('/home');
    } catch {
      // Mensagem genérica de propósito: não revela se o e-mail existe.
      alert('E-mail ou senha inválidos.');
    }
  }
}
