import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { IonButton, IonContent, IonInput, IonSpinner } from '@ionic/angular';
import { AuthService } from '../../core/auth.service';
import { ToastService } from '../../core/toast.service';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

@Component({
  selector: 'app-signup',
  imports: [FormsModule, RouterLink, IonContent, IonInput, IonButton, IonSpinner],
  templateUrl: './signup.page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SignupPage {
  private readonly auth = inject(AuthService);
  private readonly toast = inject(ToastService);
  private readonly router = inject(Router);

  name = '';
  email = '';
  password = '';
  readonly loading = signal(false);

  async signup(): Promise<void> {
    const name = this.name.trim();
    const email = this.email.trim();
    if (!name || name.length > 80) {
      this.toast.error('Informe um nome com até 80 caracteres.');
      return;
    }
    if (!EMAIL_PATTERN.test(email)) {
      this.toast.error('Informe um e-mail válido.');
      return;
    }
    if (this.password.length < 8) {
      this.toast.error('A senha precisa ter pelo menos 8 caracteres.');
      return;
    }

    this.loading.set(true);
    try {
      let uid: string;
      try {
        const credential = await this.auth.signup(email, this.password);
        uid = credential.user.uid;
        this.password = '';
      } catch (err) {
        this.toast.error(err instanceof Error ? err.message : 'Não foi possível criar a conta.');
        return;
      }

      try {
        // A senha fica só no Firebase Auth; no Firestore vão apenas dados de perfil.
        await this.auth.saveProfile({ uid, name, email });
        this.toast.success(`Bem-vindo, ${name.split(' ')[0]}!`);
        await this.router.navigateByUrl('/app');
      } catch {
        this.toast.error('Não foi possível salvar seus dados. Tente novamente.');
      }
    } finally {
      this.loading.set(false);
    }
  }
}
