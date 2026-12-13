import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { IonButton, IonContent, IonInput, IonSpinner } from '@ionic/angular';
import { AuthService } from '../../core/auth.service';
import { ToastService } from '../../core/toast.service';

@Component({
  selector: 'app-login',
  imports: [FormsModule, RouterLink, IonContent, IonInput, IonButton, IonSpinner],
  templateUrl: './login.page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LoginPage {
  private readonly auth = inject(AuthService);
  private readonly toast = inject(ToastService);
  private readonly router = inject(Router);

  email = '';
  password = '';
  readonly loading = signal(false);

  async login(): Promise<void> {
    const email = this.email.trim();
    if (!email || !this.password) {
      this.toast.error('Informe e-mail e senha.');
      return;
    }
    this.loading.set(true);
    try {
      await this.auth.login(email, this.password);
      this.password = '';
      await this.router.navigateByUrl('/app');
    } catch {
      // Mensagem genérica de propósito: não revela se o e-mail existe.
      this.toast.error('E-mail ou senha inválidos.');
    } finally {
      this.loading.set(false);
    }
  }
}
