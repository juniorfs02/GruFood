import { afterNextRender, computed, Directive, ElementRef, inject, signal } from '@angular/core';

/**
 * Carrossel horizontal com "scroll snap" (CSS puro), no lugar do antigo <ion-slides>,
 * que foi removido do Ionic. Os estilos ficam em `.carousel` (src/styles.scss).
 *
 * Uso: <div appCarousel #c="carousel">…itens…</div>
 *      e, se quiser os pontinhos, leia c.dots() / c.active().
 */
@Directive({
  selector: '[appCarousel]',
  exportAs: 'carousel',
  host: {
    class: 'carousel',
    '(scroll)': 'onScroll()',
  },
})
export class CarouselDirective {
  private readonly el = inject<ElementRef<HTMLElement>>(ElementRef);

  readonly active = signal(0);
  private readonly count = signal(0);
  readonly dots = computed(() => Array.from({ length: this.count() }, (_, i) => i));

  constructor() {
    afterNextRender(() => this.count.set(this.el.nativeElement.children.length));
  }

  onScroll(): void {
    const track = this.el.nativeElement;
    const first = track.firstElementChild as HTMLElement | null;
    if (!first) {
      return;
    }
    const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
    const step = first.offsetWidth + gap;
    this.active.set(Math.round(track.scrollLeft / step));
  }
}
