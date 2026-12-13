import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { AlertController, IonButton, IonContent, IonIcon, IonSkeletonText } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { add, createOutline, locationOutline, trashOutline } from 'ionicons/icons';
import { catchError, of } from 'rxjs';
import { AuthService } from '../../core/auth.service';
import { RestaurantService, type Restaurant } from '../../core/restaurant.service';
import { ToastService } from '../../core/toast.service';

@Component({
  selector: 'app-community',
  imports: [RouterLink, IonContent, IonButton, IonIcon, IonSkeletonText],
  templateUrl: './community.page.html',
  styleUrls: ['./community.page.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CommunityPage {
  private readonly restaurants = inject(RestaurantService);
  private readonly auth = inject(AuthService);
  private readonly toast = inject(ToastService);
  private readonly alerts = inject(AlertController);

  readonly list = toSignal(
    this.restaurants.list().pipe(
      catchError(() => {
        this.toast.error('Não foi possível carregar as indicações.');
        return of([] as Restaurant[]);
      }),
    ),
  );

  /** Primeiro os seus, depois os outros; dentro de cada grupo, por nome. */
  readonly sorted = computed(() => {
    const uid = this.uid();
    return [...(this.list() ?? [])].sort(
      (a, b) =>
        Number(b.ownerId === uid) - Number(a.ownerId === uid) ||
        a.title.localeCompare(b.title, 'pt-BR'),
    );
  });

  readonly skeletons = [1, 2, 3];
  private readonly uid = computed(() => this.auth.user()?.uid ?? null);

  constructor() {
    addIcons({ add, createOutline, trashOutline, locationOutline });
  }

  // Só o dono vê os botões; as regras do Firestore garantem isso no servidor.
  isOwner(restaurant: Restaurant): boolean {
    const uid = this.uid();
    return !!uid && restaurant.ownerId === uid;
  }

  formatPrice(amount: number | string): string {
    const value = Number(amount);
    return Number.isFinite(value)
      ? value.toLocaleString('pt-BR', { maximumFractionDigits: 0 })
      : String(amount);
  }

  async confirmRemove(restaurant: Restaurant): Promise<void> {
    const alert = await this.alerts.create({
      header: 'Excluir indicação?',
      message: `“${restaurant.title}” vai sumir da lista para todo mundo.`,
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Excluir',
          role: 'destructive',
          handler: () => {
            this.remove(restaurant);
          },
        },
      ],
    });
    await alert.present();
  }

  private async remove(restaurant: Restaurant): Promise<void> {
    try {
      await this.restaurants.remove(restaurant.id);
      this.toast.success('Indicação excluída.');
    } catch {
      this.toast.error('Você não tem permissão para excluir esta indicação.');
    }
  }
}
