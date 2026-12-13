import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  inject,
  input,
  OnInit,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import {
  IonButton,
  IonContent,
  IonIcon,
  IonInput,
  IonSelect,
  IonSelectOption,
  IonSpinner,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { arrowBackOutline } from 'ionicons/icons';
import { take } from 'rxjs';
import { AuthService } from '../../core/auth.service';
import { ToastService } from '../../core/toast.service';
import {
  RESTAURANT_TYPES,
  RestaurantService,
  type RestaurantInput,
  type RestaurantType,
} from '../../core/restaurant.service';

@Component({
  selector: 'app-edit-store',
  imports: [
    FormsModule,
    RouterLink,
    IonContent,
    IonIcon,
    IonSelect,
    IonSelectOption,
    IonInput,
    IonButton,
    IonSpinner,
  ],
  templateUrl: './edit-store.page.html',
  styleUrls: ['./edit-store.page.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EditStorePage implements OnInit {
  private readonly restaurants = inject(RestaurantService);
  private readonly auth = inject(AuthService);
  private readonly toast = inject(ToastService);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  /** Vem da rota `edit-store/:id`; "add" significa cadastro novo. */
  readonly id = input.required<string>();
  readonly isEdit = computed(() => this.id() !== 'add');

  readonly types = RESTAURANT_TYPES;
  readonly type = signal<RestaurantType | ''>('');
  readonly title = signal('');
  readonly subTitle = signal('');
  readonly address = signal('');
  readonly amount = signal<string | number | null>(null);
  readonly loading = signal(false);

  constructor() {
    addIcons({ arrowBackOutline });
  }

  ngOnInit(): void {
    if (!this.isEdit()) {
      return;
    }
    this.restaurants
      .get(this.id())
      .pipe(take(1), takeUntilDestroyed(this.destroyRef))
      .subscribe((restaurant) => {
        if (!restaurant) {
          return;
        }
        this.type.set(restaurant.type);
        this.title.set(restaurant.title);
        this.subTitle.set(restaurant.subTitle);
        this.address.set(restaurant.address);
        this.amount.set(restaurant.amount);
      });
  }

  /** Valida e normaliza o formulário; devolve null (e avisa o usuário) se algo estiver errado. */
  private buildData(): RestaurantInput | null {
    const type = this.type();
    const title = this.title().trim();
    const subTitle = this.subTitle().trim();
    const address = this.address().trim();
    const rawAmount = this.amount();
    const amount = Number(rawAmount);

    if (!type || !RESTAURANT_TYPES.includes(type)) {
      this.toast.error('Selecione o tipo do restaurante.');
      return null;
    }
    if (!title || title.length > 100) {
      this.toast.error('Informe um título com até 100 caracteres.');
      return null;
    }
    if (subTitle.length > 300 || address.length > 200) {
      this.toast.error('Descrição (até 300) ou endereço (até 200 caracteres) muito longos.');
      return null;
    }
    if (
      rawAmount === null ||
      String(rawAmount).trim() === '' ||
      !Number.isFinite(amount) ||
      amount < 0 ||
      amount > 10000
    ) {
      this.toast.error('Informe um preço médio entre 0 e 10000.');
      return null;
    }
    return { type, title, subTitle, address, amount };
  }

  async save(): Promise<void> {
    const data = this.buildData();
    if (!data) {
      return;
    }
    this.loading.set(true);
    try {
      if (this.isEdit()) {
        await this.restaurants.update(this.id(), data);
      } else {
        const user = await this.auth.currentUser();
        if (!user) {
          await this.router.navigateByUrl('/');
          return;
        }
        await this.restaurants.add(data, user.uid);
      }
      await this.router.navigateByUrl('/store');
    } catch {
      this.toast.error(
        this.isEdit()
          ? 'Você não tem permissão para editar este restaurante.'
          : 'Não foi possível salvar o restaurante.',
      );
    } finally {
      this.loading.set(false);
    }
  }
}
