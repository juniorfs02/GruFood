import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { IonButton, IonContent, IonInput, IonItem } from '@ionic/angular';
import { AuthService } from '../../core/auth.service';
import { ToastService } from '../../core/toast.service';

@Component({
  selector: 'app-login',
  imports: [FormsModule, RouterLink, IonContent, IonItem, IonInput, IonButton],
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LoginPage {
  private readonly auth = inject(AuthService);
  private readonly toast = inject(ToastService);
  private readonly router = inject(Router);

  email = '';
  password = '';

  async login(): Promise<void> {
    const email = this.email.trim();
    if (!email || !this.password) {
      this.toast.error('Informe e-mail e senha.');
      return;
    }
    try {
      await this.auth.login(email, this.password);
      this.password = '';
      await this.router.navigateByUrl('/home');
    } catch {
      // Mensagem genérica de propósito: não revela se o e-mail existe.
      this.toast.error('E-mail ou senha inválidos.');
    }
  }
}
