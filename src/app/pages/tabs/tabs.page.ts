import { ChangeDetectionStrategy, Component } from '@angular/core';
import { IonIcon, IonLabel, IonTabBar, IonTabButton, IonTabs } from '@ionic/angular';
import { addIcons } from 'ionicons';
import {
  informationCircle,
  informationCircleOutline,
  people,
  peopleOutline,
  restaurant,
  restaurantOutline,
} from 'ionicons/icons';

@Component({
  selector: 'app-tabs',
  imports: [IonTabs, IonTabBar, IonTabButton, IonIcon, IonLabel],
  template: `
    <ion-tabs>
      <ion-tab-bar slot="bottom">
        <ion-tab-button tab="explorar">
          <ion-icon name="restaurant-outline" aria-hidden="true"></ion-icon>
          <ion-label>Explorar</ion-label>
        </ion-tab-button>
        <ion-tab-button tab="comunidade">
          <ion-icon name="people-outline" aria-hidden="true"></ion-icon>
          <ion-label>Comunidade</ion-label>
        </ion-tab-button>
        <ion-tab-button tab="sobre">
          <ion-icon name="information-circle-outline" aria-hidden="true"></ion-icon>
          <ion-label>Sobre</ion-label>
        </ion-tab-button>
      </ion-tab-bar>
    </ion-tabs>
  `,
  styles: `
    ion-tab-bar {
      --border: 1px solid var(--gf-rule);
      height: 64px;
      max-width: var(--gf-page-width);
      margin: 0 auto;
      width: 100%;
    }
    ion-tab-button {
      font-weight: 600;
    }
    ion-tab-button.tab-selected ion-label {
      font-weight: 800;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TabsPage {
  constructor() {
    addIcons({
      restaurant,
      restaurantOutline,
      people,
      peopleOutline,
      informationCircle,
      informationCircleOutline,
    });
  }
}
