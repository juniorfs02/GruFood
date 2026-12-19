import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { IonApp, IonRouterOutlet, NavController } from '@ionic/angular';
import { DemoService } from './core/demo.service';

@Component({
  selector: 'app-root',
  imports: [IonApp, IonRouterOutlet],
  templateUrl: './app.html',
  styleUrl: './app.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App {
  private readonly nav = inject(NavController);

  readonly demo = inject(DemoService).active;

  /** O guard do login encerra a demonstração; navigateRoot descarta as telas abertas. */
  exitDemo(): void {
    this.nav.navigateRoot('/');
  }
}
