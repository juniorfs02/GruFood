import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import {
  IonContent,
  IonFabButton,
  IonIcon,
  IonItem,
  IonItemOption,
  IonItemOptions,
  IonItemSliding,
  IonLabel,
  IonList,
  IonSkeletonText,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { addOutline, arrowBackOutline, createOutline, trashOutline } from 'ionicons/icons';
import { catchError, of } from 'rxjs';
import { AuthService } from '../../core/auth.service';
import { ToastService } from '../../core/toast.service';
import { RestaurantService, type Restaurant } from '../../core/restaurant.service';

@Component({
  selector: 'app-store',
  imports: [
    RouterLink,
    IonContent,
    IonList,
    IonItemSliding,
    IonItem,
    IonLabel,
    IonItemOptions,
    IonItemOption,
    IonIcon,
    IonFabButton,
    IonSkeletonText,
  ],
  templateUrl: './store.page.html',
  styleUrls: ['./store.page.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StorePage {
  private readonly restaurants = inject(RestaurantService);
  private readonly auth = inject(AuthService);
  private readonly toast = inject(ToastService);

  readonly list = toSignal(
    this.restaurants.list().pipe(
      catchError(() => {
        this.toast.error('Não foi possível carregar a lista de restaurantes.');
        return of([] as Restaurant[]);
      }),
    ),
  );

  /** Linhas de "esqueleto" exibidas enquanto a lista carrega. */
  readonly placeholders = [1, 2, 3];

  private readonly uid = computed(() => this.auth.user()?.uid ?? null);

  constructor() {
    addIcons({ arrowBackOutline, trashOutline, createOutline, addOutline });
  }

  // Só o dono vê os botões de editar/apagar; as regras do Firestore garantem isso no servidor.
  isOwner(restaurant: Restaurant): boolean {
    const uid = this.uid();
    return !!uid && restaurant.ownerId === uid;
  }

  async remove(id: string): Promise<void> {
    try {
      await this.restaurants.remove(id);
    } catch {
      this.toast.error('Você não tem permissão para apagar este restaurante.');
    }
  }
}
