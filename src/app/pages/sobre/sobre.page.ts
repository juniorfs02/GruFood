import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IonContent, IonIcon } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { arrowBackOutline } from 'ionicons/icons';
import { CarouselDirective } from '../../shared/carousel.directive';

@Component({
  selector: 'app-sobre',
  imports: [RouterLink, IonContent, IonIcon, CarouselDirective],
  templateUrl: './sobre.page.html',
  styleUrls: ['./sobre.page.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SobrePage {
  readonly slides = ['001', '002', '004', '005', '008', '006', '010', '007', '009'].map(
    (name, i) => ({ src: `assets/img/${name}.png`, alt: `Sobre o GruFood, parte ${i + 1}` }),
  );

  constructor() {
    addIcons({ arrowBackOutline });
  }
}
