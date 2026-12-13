import { Injectable } from '@angular/core';

/** Restaurante vindo do OpenStreetMap (dados abertos, licença ODbL). */
export interface Place {
  /** Ex.: "node/123456" — identifica o lugar no OpenStreetMap. */
  id: string;
  name: string;
  kind: 'restaurant' | 'fast_food';
  /** Tipo de cozinha já traduzido, quando o mapa informa. */
  cuisine?: string;
  address?: string;
  lat: number;
  lon: number;
}

interface OverpassElement {
  type: 'node' | 'way' | 'relation';
  id: number;
  lat?: number;
  lon?: number;
  center?: { lat: number; lon: number };
  tags?: Record<string, string>;
}

/** Lista gerada por `npm run update:places` (scripts/update-places.mjs). */
const SNAPSHOT_URL = 'data/places-guarulhos.json';

const CUISINES: Record<string, string> = {
  pizza: 'Pizza',
  burger: 'Hambúrguer',
  sandwich: 'Lanches',
  brazilian: 'Brasileira',
  regional: 'Regional',
  barbecue: 'Churrasco',
  steak_house: 'Churrascaria',
  japanese: 'Japonesa',
  sushi: 'Sushi',
  chinese: 'Chinesa',
  italian: 'Italiana',
  arab: 'Árabe',
  lebanese: 'Libanesa',
  mexican: 'Mexicana',
  chicken: 'Frango',
  seafood: 'Frutos do mar',
  vegetarian: 'Vegetariana',
  vegan: 'Vegana',
  ice_cream: 'Sorvete',
  coffee_shop: 'Café',
  pastel: 'Pastel',
  middle_eastern: 'Árabe',
  hot_dog: 'Cachorro-quente',
  american: 'Americana',
  fish: 'Peixes',
  meat: 'Carnes',
  grill: 'Grelhados',
  empada: 'Empadas',
  'tex-mex': 'Mexicana',
  brasileira: 'Brasileira',
  prato_feito: 'Prato feito',
  poke: 'Poke',
  açaí: 'Açaí',
  acai: 'Açaí',
};

function translateCuisine(raw?: string): string | undefined {
  if (!raw) {
    return undefined;
  }
  // O OSM pode trazer vários valores: "pizza;italian".
  const first = raw.split(';')[0].trim().toLowerCase();
  return CUISINES[first] ?? first.charAt(0).toUpperCase() + first.slice(1).replace(/_/g, ' ');
}

/** Converte a resposta do Overpass em lugares, em ordem alfabética. */
export function toPlaces(elements: OverpassElement[]): Place[] {
  const places: Place[] = [];
  for (const el of elements) {
    const tags = el.tags ?? {};
    const lat = el.lat ?? el.center?.lat;
    const lon = el.lon ?? el.center?.lon;
    const kind = tags['amenity'];
    if (!tags['name'] || lat === undefined || lon === undefined) {
      continue;
    }
    if (kind !== 'restaurant' && kind !== 'fast_food') {
      continue;
    }
    const street = tags['addr:street'];
    const number = tags['addr:housenumber'];
    places.push({
      id: `${el.type}/${el.id}`,
      name: tags['name'],
      kind,
      cuisine: translateCuisine(tags['cuisine']),
      address: street ? (number ? `${street}, ${number}` : street) : undefined,
      lat,
      lon,
    });
  }
  return places.sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));
}

/** Rótulo para exibir: o tipo de cozinha ou, sem ele, "Restaurante"/"Lanchonete". */
export function placeLabel(place: Place): string {
  return place.cuisine ?? (place.kind === 'fast_food' ? 'Lanchonete' : 'Restaurante');
}

/** Link para abrir o lugar no Google Maps. */
export function mapsUrl(place: Place): string {
  const query = encodeURIComponent(`${place.name}, Guarulhos`);
  return `https://www.google.com/maps/search/?api=1&query=${query}&center=${place.lat},${place.lon}`;
}

/**
 * Restaurantes e lanchonetes de Guarulhos.
 *
 * Os dados vêm de um arquivo com todos os lugares da cidade no OpenStreetMap, gerado por
 * `npm run update:places`: o app não depende de um servidor externo estar no ar.
 */
@Injectable({ providedIn: 'root' })
export class PlacesService {
  private snapshot?: Promise<Place[]>;

  /** Todos os lugares da cidade (baixa o arquivo uma vez só; se falhar, tenta de novo depois). */
  all(): Promise<Place[]> {
    this.snapshot ??= fetch(SNAPSHOT_URL)
      .then((response) => {
        if (!response.ok) {
          throw new Error(`Lista de lugares respondeu ${response.status}`);
        }
        return response.json() as Promise<{ elements: OverpassElement[] }>;
      })
      .then((data) => toPlaces(data.elements))
      .catch((error: unknown) => {
        this.snapshot = undefined;
        throw error;
      });
    return this.snapshot;
  }
}
