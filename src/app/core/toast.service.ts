import { inject, Injectable } from '@angular/core';
import { ToastController } from '@ionic/angular';

/** Avisos rápidos no rodapé, no lugar do alert() do navegador. */
@Injectable({ providedIn: 'root' })
export class ToastService {
  private readonly toasts = inject(ToastController);

  error(message: string): Promise<void> {
    return this.show(message, 'danger');
  }

  success(message: string): Promise<void> {
    return this.show(message, 'success');
  }

  private async show(message: string, color: 'danger' | 'success'): Promise<void> {
    const toast = await this.toasts.create({
      message,
      color,
      duration: 3500,
      position: 'bottom',
      buttons: [{ text: 'OK', role: 'cancel' }],
    });
    await toast.present();
  }
}
