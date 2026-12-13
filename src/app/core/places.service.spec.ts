import { TestBed } from '@angular/core/testing';
import { mapsUrl, placeLabel, PlacesService, toPlaces } from './places.service';

const SNAPSHOT = {
  elements: [
    {
      type: 'node',
      id: 1,
      lat: -23.46,
      lon: -46.5337,
      tags: { amenity: 'restaurant', name: 'Zé Pizzas', cuisine: 'pizza;italian' },
    },
    {
      type: 'way',
      id: 2,
      center: { lat: -23.455, lon: -46.5337 },
      tags: {
        amenity: 'fast_food',
        name: 'Açaí da Praça',
        'addr:street': 'Rua Dom Pedro II',
        'addr:housenumber': '10',
      },
    },
    { type: 'node', id: 3, lat: -23.4543, lon: -46.5337, tags: { amenity: 'restaurant' } },
    { type: 'node', id: 4, lat: -23.4543, lon: -46.5337, tags: { amenity: 'bar', name: 'Bar' } },
  ],
};

describe('toPlaces', () => {
  const places = toPlaces(SNAPSHOT.elements as never);

  it('ignora lugares sem nome e que não são restaurante/lanchonete', () => {
    expect(places).toHaveLength(2);
  });

  it('ordena por nome, respeitando acentos', () => {
    expect(places.map((p) => p.name)).toEqual(['Açaí da Praça', 'Zé Pizzas']);
  });

  it('usa o centro de áreas (way) e monta o endereço', () => {
    expect(places[0]).toMatchObject({
      id: 'way/2',
      kind: 'fast_food',
      lat: -23.455,
      address: 'Rua Dom Pedro II, 10',
    });
  });

  it('traduz o primeiro tipo de cozinha', () => {
    expect(places[1].cuisine).toBe('Pizza');
  });
});

describe('placeLabel e mapsUrl', () => {
  const [lanchonete, pizzaria] = toPlaces(SNAPSHOT.elements as never);

  it('usa a cozinha ou, sem ela, o tipo do lugar', () => {
    expect(placeLabel(pizzaria)).toBe('Pizza');
    expect(placeLabel(lanchonete)).toBe('Lanchonete');
  });

  it('monta o link do mapa com nome e cidade', () => {
    expect(mapsUrl(pizzaria)).toContain('query=Z%C3%A9%20Pizzas%2C%20Guarulhos');
  });
});

describe('PlacesService', () => {
  let fetchMock: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    fetchMock = vi
      .fn()
      .mockImplementation(async () => new Response(JSON.stringify(SNAPSHOT), { status: 200 }));
    vi.stubGlobal('fetch', fetchMock);
  });

  afterEach(() => vi.unstubAllGlobals());

  it('baixa a lista da cidade uma vez só', async () => {
    const service = TestBed.inject(PlacesService);

    const first = await service.all();
    const second = await service.all();

    expect(first).toHaveLength(2);
    expect(second).toBe(first);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('tenta de novo depois de uma falha', async () => {
    fetchMock.mockResolvedValueOnce(new Response('erro', { status: 404 }));
    const service = TestBed.inject(PlacesService);

    await expect(service.all()).rejects.toThrow('404');
    await expect(service.all()).resolves.toHaveLength(2);
  });
});
