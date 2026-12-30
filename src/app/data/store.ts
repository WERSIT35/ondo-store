import { Injectable, computed, effect, signal } from '@angular/core';
import { FREE_DELIVERY_FROM, PROMOS, Product, product } from './catalog';

function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}
function save(key: string, value: unknown) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* storage can be off */ }
}

export const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

/** Simulated network so loading states feel like a real request. */
export type Speed = 'fast' | 'normal' | 'slow';
@Injectable({ providedIn: 'root' })
export class Network {
  readonly speed = signal<Speed>(load('ondo.speed', 'normal'));
  constructor() { effect(() => save('ondo.speed', this.speed())); }
  latency() {
    const [a, b] = { fast: [90, 220], normal: [450, 950], slow: [1600, 2600] }[this.speed()];
    return Math.round(a + Math.random() * (b - a));
  }
  request() { return wait(this.latency()); }
}

export interface CartLine { id: string; finish?: string; qty: number; }
export interface Line extends CartLine { product: Product; key: string; total: number; image: string; }

@Injectable({ providedIn: 'root' })
export class Cart {
  readonly lines = signal<CartLine[]>(load('ondo.cart', []));
  readonly promo = signal<string | null>(load('ondo.promo', null));
  readonly bump = signal(0);

  constructor() {
    effect(() => save('ondo.cart', this.lines()));
    effect(() => save('ondo.promo', this.promo()));
  }

  readonly items = computed<Line[]>(() =>
    this.lines().flatMap((l) => {
      const p = product(l.id);
      if (!p) return [];
      const f = p.finishes?.find((x) => x.name === l.finish);
      return [{ ...l, product: p, key: l.id + '|' + (l.finish ?? ''), total: p.price * l.qty, image: f?.image ?? p.image }];
    }),
  );
  readonly count = computed(() => this.lines().reduce((n, l) => n + l.qty, 0));
  readonly subtotal = computed(() => this.items().reduce((n, l) => n + l.total, 0));
  readonly discount = computed(() => {
    const code = this.promo();
    return code && PROMOS[code] ? Math.round(this.subtotal() * PROMOS[code] * 100) / 100 : 0;
  });
  readonly freeDelivery = computed(() => this.subtotal() >= FREE_DELIVERY_FROM);
  readonly toFree = computed(() => Math.max(0, FREE_DELIVERY_FROM - this.subtotal()));

  add(id: string, qty = 1, finish?: string) {
    const p = product(id);
    finish = finish ?? p?.finishes?.[0]?.name;
    this.lines.update((ls) => {
      const i = ls.findIndex((l) => l.id === id && l.finish === finish);
      if (i < 0) return [...ls, { id, finish, qty }];
      const copy = [...ls];
      copy[i] = { ...copy[i], qty: Math.min(9, copy[i].qty + qty) };
      return copy;
    });
    this.bump.update((n) => n + 1);
  }
  setQty(key: string, qty: number) {
    this.lines.update((ls) => ls.map((l) => (l.id + '|' + (l.finish ?? '') === key ? { ...l, qty: Math.max(1, Math.min(9, qty)) } : l)));
  }
  remove(key: string) { this.lines.update((ls) => ls.filter((l) => l.id + '|' + (l.finish ?? '') !== key)); }
  clear() { this.lines.set([]); this.promo.set(null); }
}

@Injectable({ providedIn: 'root' })
export class Saved {
  readonly ids = signal<string[]>(load('ondo.saved', []));
  constructor() { effect(() => save('ondo.saved', this.ids())); }
  has(id: string) { return this.ids().includes(id); }
  toggle(id: string) { this.ids.update((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id])); }
}

export interface ToastMsg { id: number; title: string; detail: string; tone: 'ok' | 'info'; link?: string; linkText?: string; }
@Injectable({ providedIn: 'root' })
export class Toasts {
  readonly current = signal<ToastMsg | null>(null);
  private timer?: ReturnType<typeof setTimeout>;
  private n = 0;
  show(t: Omit<ToastMsg, 'id'>) {
    clearTimeout(this.timer);
    this.current.set({ ...t, id: ++this.n });
    this.timer = setTimeout(() => this.current.set(null), 3200);
  }
  close() { clearTimeout(this.timer); this.current.set(null); }
}

export interface Order {
  no: string;
  date: string;
  name: string;
  email: string;
  address: string;
  delivery: { name: string; when: string; price: number };
  items: { name: string; finish?: string; qty: number; total: number; image: string }[];
  subtotal: number;
  discount: number;
  total: number;
}
@Injectable({ providedIn: 'root' })
export class Orders {
  readonly list = signal<Order[]>(load('ondo.orders', []));
  constructor() { effect(() => save('ondo.orders', this.list())); }
  add(o: Order) { this.list.update((l) => [o, ...l]); }
  find(no: string) { return this.list().find((o) => o.no === no); }
}

@Injectable({ providedIn: 'root' })
export class Account {
  readonly email = signal<string | null>(load('ondo.user', null));
  constructor() { effect(() => save('ondo.user', this.email())); }
}

export const money = (n: number) => '$' + (Number.isInteger(n) ? n.toString() : n.toFixed(2));
export const money2 = (n: number) => '$' + n.toFixed(2);
