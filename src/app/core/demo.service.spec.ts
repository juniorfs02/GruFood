import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { DEMO_UID, DemoService } from './demo.service';
import { FIRESTORE } from './firebase';
import { RestaurantService, type RestaurantInput } from './restaurant.service';

const INPUT: RestaurantInput = {
  type: 'Outro',
  title: 'Novo lugar',
  subTitle: '',
  address: '',
  amount: 10,
};

describe('modo demonstração', () => {
  let demo: DemoService;
  let restaurants: RestaurantService;

  beforeEach(() => {
    sessionStorage.clear();
    // Um Firestore inválido: qualquer acesso ao banco real faz o teste falhar.
    TestBed.configureTestingModule({ providers: [{ provide: FIRESTORE, useValue: {} }] });
    demo = TestBed.inject(DemoService);
    restaurants = TestBed.inject(RestaurantService);
    demo.enter();
  });

  afterEach(() => sessionStorage.clear());

  const list = () => firstValueFrom(restaurants.list());

  it('lista, cria, edita e exclui sem tocar no Firestore', async () => {
    const before = (await list()).length;

    await restaurants.add(INPUT, DEMO_UID);
    const created = (await list()).find((item) => item.title === 'Novo lugar');
    expect(created?.ownerId).toBe(DEMO_UID);

    await restaurants.update(created!.id, { ...INPUT, title: 'Editado' });
    expect((await firstValueFrom(restaurants.get(created!.id)))?.title).toBe('Editado');

    await restaurants.remove(created!.id);
    expect(await list()).toHaveLength(before);
  });

  it('avisa as telas abertas quando a lista muda', async () => {
    const sizes: number[] = [];
    const subscription = restaurants.list().subscribe((items) => sizes.push(items.length));
    TestBed.tick();
    await restaurants.add(INPUT, DEMO_UID);
    TestBed.tick();
    subscription.unsubscribe();
    expect(sizes.at(-1)).toBe(sizes[0] + 1);
  });

  it('volta aos dados originais ao entrar de novo', async () => {
    const original = await list();
    await restaurants.remove(original[0].id);
    demo.exit();
    demo.enter();
    expect(await list()).toEqual(original);
  });

  it('lembra do modo só enquanto ele está ativo', () => {
    expect(sessionStorage.length).toBe(1);
    demo.exit();
    expect(sessionStorage.length).toBe(0);
    expect(demo.active()).toBe(false);
  });
});
