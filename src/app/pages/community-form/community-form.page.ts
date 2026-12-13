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
import { Router } from '@angular/router';
import {
  IonBackButton,
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonInput,
  IonSpinner,
  IonTextarea,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';
import { take } from 'rxjs';
import { AuthService } from '../../core/auth.service';
import {
  RESTAURANT_TYPES,
  RestaurantService,
  type RestaurantInput,
  type RestaurantType,
} from '../../core/restaurant.service';
import { ToastService } from '../../core/toast.service';

@Component({
  selector: 'app-community-form',
  imports: [
    FormsModule,
    IonHeader,
    IonToolbar,
    IonButtons,
    IonBackButton,
    IonTitle,
    IonContent,
    IonInput,
    IonTextarea,
    IonButton,
    IonSpinner,
  ],
  templateUrl: './community-form.page.html',
  styleUrls: ['./community-form.page.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CommunityFormPage implements OnInit {
  private readonly restaurants = inject(RestaurantService);
  private readonly auth = inject(AuthService);
  private readonly toast = inject(ToastService);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  /** Vem da rota `app/comunidade/:id/editar`; sem ele, é uma indicação nova. */
  readonly id = input<string>();
  readonly isEdit = computed(() => !!this.id());

  readonly types = RESTAURANT_TYPES;
  readonly type = signal<RestaurantType | ''>('');
  readonly title = signal('');
  readonly subTitle = signal('');
  readonly address = signal('');
  readonly amount = signal<string | number | null>(null);
  readonly loading = signal(false);

  ngOnInit(): void {
    const id = this.id();
    if (!id) {
      return;
    }
    this.restaurants
      .get(id)
      .pipe(take(1), takeUntilDestroyed(this.destroyRef))
      .subscribe((restaurant) => {
        if (!restaurant) {
          this.toast.error('Essa indicação não existe mais.');
          this.router.navigateByUrl('/app/comunidade');
          return;
        }
        this.type.set(restaurant.type);
        this.title.set(restaurant.title);
        this.subTitle.set(restaurant.subTitle);
        this.address.set(restaurant.address);
        this.amount.set(restaurant.amount);
      });
  }

  /** Valida e normaliza o formulário; devolve null (e avisa) se algo estiver errado. */
  private buildData(): RestaurantInput | null {
    const type = this.type();
    const title = this.title().trim();
    const subTitle = this.subTitle().trim();
    const address = this.address().trim();
    const rawAmount = this.amount();
    const amount = Number(rawAmount);

    if (!type || !RESTAURANT_TYPES.includes(type)) {
      this.toast.error('Escolha o tipo do lugar.');
      return null;
    }
    if (!title || title.length > 100) {
      this.toast.error('Informe o nome do lugar (até 100 caracteres).');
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
      this.toast.error('Informe um preço médio entre R$ 0 e R$ 10.000.');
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
      const id = this.id();
      if (id) {
        await this.restaurants.update(id, data);
        this.toast.success('Indicação atualizada.');
      } else {
        const user = await this.auth.currentUser();
        if (!user) {
          await this.router.navigateByUrl('/');
          return;
        }
        await this.restaurants.add(data, user.uid);
        this.toast.success('Obrigado pela indicação!');
      }
      await this.router.navigateByUrl('/app/comunidade');
    } catch {
      this.toast.error(
        this.isEdit()
          ? 'Você não tem permissão para editar esta indicação.'
          : 'Não foi possível salvar a indicação.',
      );
    } finally {
      this.loading.set(false);
    }
  }
}
