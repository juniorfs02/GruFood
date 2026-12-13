import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IonContent, IonIcon } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { arrowBackOutline } from 'ionicons/icons';

@Component({
  selector: 'app-sobre',
  imports: [RouterLink, IonContent, IonIcon],
  templateUrl: './sobre.page.html',
  styleUrls: ['./sobre.page.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SobrePage {
  constructor() {
    addIcons({ arrowBackOutline });
  }
}
