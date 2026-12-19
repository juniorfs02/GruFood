import { computed, Injectable, signal, type Signal } from '@angular/core';
import type { Restaurant, RestaurantInput } from './restaurant.service';

/** Dono das indicações feitas na demonstração; não existe no Firebase. */
export const DEMO_UID = 'demo';

const STORAGE_KEY = 'grufood-demo';

/** Lugares fictícios: nada aqui avalia restaurantes de verdade. */
const SAMPLE: readonly Restaurant[] = [
  {
    id: 'demo-1',
    ownerId: DEMO_UID,
    type: 'Pizzaria',
    title: 'Pizzaria Forno de Exemplo',
    subTitle: 'Massa fina e borda crocante. A de calabresa com cebola vale a visita.',
    address: 'Rua Fictícia, 120 - Centro',
    amount: 45,
  },
  {
    id: 'demo-2',
    ownerId: 'demo-ana',
    type: 'Restaurante',
    title: 'Cantina da Amostra',
    subTitle: 'Prato feito caprichado no almoço, com suco da casa.',
    address: 'Avenida Modelo, 85 - Macedo',
    amount: 32,
  },
  {
    id: 'demo-3',
    ownerId: 'demo-bruno',
    type: 'Fast Food',
    title: 'Lanches Demonstração',
    subTitle: 'X-salada grande, batata sequinha e atendimento rápido.',
    address: 'Rua do Teste, 300 - Pimentas',
    amount: 28,
  },
  {
    id: 'demo-4',
    ownerId: 'demo-carla',
    type: 'Outro',
    title: 'Café Protótipo',
    subTitle: 'Bolo de fubá quentinho e mesas na calçada.',
    address: 'Praça Imaginária, 12 - Vila Galvão',
    amount: 22,
  },
];

function readFlag(): boolean {
  try {
    return sessionStorage.getItem(STORAGE_KEY) === '1';
  } catch {
    return false; // Armazenamento bloqueado pelo navegador.
  }
}

/**
 * Modo demonstração: o app inteiro funciona sem conta, com dados de exemplo em memória.
 * Nada é lido nem gravado no Firestore. O modo vale só para a aba atual e sobrevive
 * a um recarregamento; as alterações feitas pelo visitante, não.
 */
@Injectable({ providedIn: 'root' })
export class DemoService {
  private readonly _active = signal(readFlag());
  private readonly _restaurants = signal<Restaurant[]>([...SAMPLE]);
  private nextId = SAMPLE.length + 1;

  readonly active = this._active.asReadonly();
  readonly restaurants = this._restaurants.asReadonly();

  enter(): void {
    this._restaurants.set([...SAMPLE]);
    this.setActive(true);
  }

  exit(): void {
    this.setActive(false);
  }

  restaurant(id: string): Signal<Restaurant | undefined> {
    return computed(() => this._restaurants().find((item) => item.id === id));
  }

  add(data: RestaurantInput): void {
    const id = `demo-${this.nextId++}`;
    this._restaurants.update((list) => [...list, { ...data, id, ownerId: DEMO_UID }]);
  }

  update(id: string, data: RestaurantInput): void {
    this._restaurants.update((list) =>
      list.map((item) => (item.id === id ? { ...item, ...data } : item)),
    );
  }

  remove(id: string): void {
    this._restaurants.update((list) => list.filter((item) => item.id !== id));
  }

  private setActive(active: boolean): void {
    this._active.set(active);
    try {
      if (active) {
        sessionStorage.setItem(STORAGE_KEY, '1');
      } else {
        sessionStorage.removeItem(STORAGE_KEY);
      }
    } catch {
      // Sem armazenamento, a demonstração só não sobrevive a um recarregamento.
    }
  }
}
