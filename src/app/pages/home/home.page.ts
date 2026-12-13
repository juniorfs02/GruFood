import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { IonContent, IonItem } from '@ionic/angular';
import { AuthService } from '../../core/auth.service';
import { CarouselDirective } from '../../shared/carousel.directive';

@Component({
  selector: 'app-home',
  imports: [RouterLink, IonContent, IonItem, CarouselDirective],
  templateUrl: './home.page.html',
  styleUrls: ['./home.page.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomePage {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  readonly banners = [
    { src: 'assets/img/grufoodpro.webp', alt: 'GruFood: procure restaurantes' },
    { src: 'assets/img/grufoodres.webp', alt: 'GruFood: restaurantes de Guarulhos' },
    { src: 'assets/img/grufoodrbg.webp', alt: 'GruFood' },
  ];

  readonly recommended = [
    { src: 'assets/img/bk.webp', alt: 'Burger King' },
    { src: 'assets/img/kfc.webp', alt: 'KFC' },
    { src: 'assets/img/mcd.webp', alt: "McDonald's" },
    { src: 'assets/img/giraffas.webp', alt: 'Giraffas' },
  ];

  readonly newcomers = [
    { src: 'assets/img/cb.webp', alt: 'Coco Bambu' },
    { src: 'assets/img/charada.webp', alt: 'Charada Burguer' },
    { src: 'assets/img/rafa.webp', alt: 'Rafa Burger' },
  ];

  async logout(): Promise<void> {
    await this.auth.logout();
    await this.router.navigateByUrl('/');
  }
}
