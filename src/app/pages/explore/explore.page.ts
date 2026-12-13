import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { IonButton, IonContent, IonIcon, IonSearchbar, IonSkeletonText } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { arrowForward, refreshOutline } from 'ionicons/icons';
import { mapsUrl, placeLabel, PlacesService, type Place } from '../../core/places.service';

interface Section {
  title: string;
  places: Place[];
}

const ALL = 'Todos';
/** Tipos com poucos lugares vão para "Outros", para os filtros não virarem uma lista enorme. */
const MIN_PER_FILTER = 3;

/** Tipos de comida primeiro; categorias genéricas e "Outros" no fim. */
function rank(label: string): number {
  return label === 'Outros' ? 2 : GENERIC.has(label) ? 1 : 0;
}
const GENERIC = new Set(['Restaurante', 'Lanchonete']);

/** Minúsculas e sem acento, para a busca achar "acai" em "Açaí". */
function normalize(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

@Component({
  selector: 'app-explore',
  imports: [IonContent, IonSearchbar, IonSkeletonText, IonButton, IonIcon],
  templateUrl: './explore.page.html',
  styleUrls: ['./explore.page.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ExplorePage {
  private readonly placesService = inject(PlacesService);

  readonly places = signal<Place[] | undefined>(undefined);
  readonly failed = signal(false);
  readonly query = signal('');
  readonly filter = signal(ALL);
  readonly skeletonRows = [1, 2, 3, 4, 5, 6];
  readonly mapsUrl = mapsUrl;

  /** Rótulo de cada lugar, juntando os tipos raros em "Outros". */
  private readonly groupOf = computed(() => {
    const counts = new Map<string, number>();
    for (const place of this.places() ?? []) {
      const label = placeLabel(place);
      counts.set(label, (counts.get(label) ?? 0) + 1);
    }
    return (place: Place) => {
      const label = placeLabel(place);
      return (counts.get(label) ?? 0) >= MIN_PER_FILTER ? label : 'Outros';
    };
  });

  /** Filtros com contagem, do tipo mais comum para o menos comum ("Outros" no fim). */
  readonly filters = computed(() => {
    const places = this.places() ?? [];
    const groupOf = this.groupOf();
    const counts = new Map<string, number>();
    for (const place of places) {
      const group = groupOf(place);
      counts.set(group, (counts.get(group) ?? 0) + 1);
    }
    const sorted = [...counts.entries()]
      .sort(([a, x], [b, y]) => rank(a) - rank(b) || y - x)
      .map(([label, count]) => ({ label, count }));
    return [{ label: ALL, count: places.length }, ...sorted];
  });

  private readonly matches = computed(() => {
    const groupOf = this.groupOf();
    const filter = this.filter();
    const terms = normalize(this.query().trim()).split(/\s+/).filter(Boolean);
    return (this.places() ?? []).filter((place) => {
      if (filter !== ALL && groupOf(place) !== filter) {
        return false;
      }
      const haystack = normalize(`${place.name} ${placeLabel(place)} ${place.address ?? ''}`);
      return terms.every((term) => haystack.includes(term));
    });
  });

  /** Seções do "cardápio": por tipo de comida, ou uma lista só quando há busca/filtro. */
  readonly sections = computed<Section[]>(() => {
    const matches = this.matches();
    if (this.query().trim() || this.filter() !== ALL) {
      return matches.length ? [{ title: '', places: matches }] : [];
    }
    const groupOf = this.groupOf();
    return this.filters()
      .slice(1)
      .map(({ label }) => ({ title: label, places: matches.filter((p) => groupOf(p) === label) }));
  });

  readonly resultCount = computed(() => this.matches().length);

  constructor() {
    addIcons({ arrowForward, refreshOutline });
    this.load();
  }

  async load(): Promise<void> {
    this.failed.set(false);
    try {
      this.places.set(await this.placesService.all());
    } catch {
      this.failed.set(true);
    }
  }

  onSearch(event: CustomEvent<{ value?: string | null }>): void {
    this.query.set(event.detail.value ?? '');
  }

  toggleFilter(label: string): void {
    this.filter.set(this.filter() === label && label !== ALL ? ALL : label);
  }

  clear(): void {
    this.query.set('');
    this.filter.set(ALL);
  }

  /** Rótulo à direita do nome, sem repetir o título da seção. */
  tag(place: Place, sectionTitle: string): string {
    const label = placeLabel(place);
    if (label !== sectionTitle) {
      return label;
    }
    const kind = place.kind === 'fast_food' ? 'Lanchonete' : 'Restaurante';
    return kind !== sectionTitle ? kind : '';
  }
}
