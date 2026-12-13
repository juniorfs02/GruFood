import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { IonButton, IonContent, IonInput, IonItem } from '@ionic/angular';
import { AuthService } from '../../core/auth.service';
import { ToastService } from '../../core/toast.service';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

@Component({
  selector: 'app-signup',
  imports: [FormsModule, RouterLink, IonContent, IonItem, IonInput, IonButton],
  templateUrl: './signup.page.html',
  styleUrls: ['../login/login.page.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SignupPage {
  private readonly auth = inject(AuthService);
  private readonly toast = inject(ToastService);
  private readonly router = inject(Router);

  name = '';
  email = '';
  password = '';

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
      this.toast.success('Conta cadastrada! Agora é só entrar.');
      await this.router.navigateByUrl('/');
    } catch {
      this.toast.error('Não foi possível salvar seus dados. Tente novamente.');
    }
  }
}
