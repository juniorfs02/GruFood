import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { IonButton, IonContent, IonIcon, NavController } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { logOutOutline } from 'ionicons/icons';
import { AuthService } from '../../core/auth.service';
import { DemoService } from '../../core/demo.service';

@Component({
  selector: 'app-about',
  imports: [IonContent, IonButton, IonIcon],
  templateUrl: './about.page.html',
  styleUrls: ['./about.page.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AboutPage {
  private readonly auth = inject(AuthService);
  private readonly nav = inject(NavController);

  readonly demo = inject(DemoService).active;

  readonly email = computed(() => this.auth.user()?.email ?? '');

  constructor() {
    addIcons({ logOutOutline });
  }

  async logout(): Promise<void> {
    // Na demonstração não há sessão: voltar para o login já encerra o modo (guestGuard).
    if (!this.demo()) {
      await this.auth.logout();
    }
    // navigateRoot descarta as telas abertas, com os dados de quem saiu.
    await this.nav.navigateRoot('/');
  }
}
