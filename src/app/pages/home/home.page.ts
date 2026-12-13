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
    { src: 'assets/img/grufoodpro.png', alt: 'GruFood: procure restaurantes' },
    { src: 'assets/img/grufoodres.png', alt: 'GruFood: restaurantes de Guarulhos' },
    { src: 'assets/img/grufoodrbg.png', alt: 'GruFood' },
  ];

  readonly recommended = [
    { src: 'assets/img/bk.png', alt: 'Burger King' },
    { src: 'assets/img/kfc.png', alt: 'KFC' },
    { src: 'assets/img/mcd.png', alt: "McDonald's" },
    { src: 'assets/img/giraffas.png', alt: 'Giraffas' },
  ];

  readonly newcomers = [
    { src: 'assets/img/cb.png', alt: 'Coco Bambu' },
    { src: 'assets/img/charada.png', alt: 'Charada Burguer' },
    { src: 'assets/img/rafa.png', alt: 'Rafa Burger' },
  ];

  async logout(): Promise<void> {
    await this.auth.logout();
    await this.router.navigateByUrl('/');
  }
}
