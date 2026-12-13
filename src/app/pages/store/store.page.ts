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
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { addOutline, arrowBackOutline, createOutline, trashOutline } from 'ionicons/icons';
import { catchError, of } from 'rxjs';
import { AuthService } from '../../core/auth.service';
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
  ],
  templateUrl: './store.page.html',
  styleUrls: ['./store.page.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StorePage {
  private readonly restaurants = inject(RestaurantService);
  private readonly auth = inject(AuthService);

  readonly list = toSignal(
    this.restaurants.list().pipe(
      catchError(() => {
        alert('Não foi possível carregar a lista de restaurantes.');
        return of([] as Restaurant[]);
      }),
    ),
    { initialValue: [] as Restaurant[] },
  );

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
      alert('Você não tem permissão para apagar este restaurante.');
    }
  }
}
