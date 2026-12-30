import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { PRODUCTS, PROMOS } from '../data/catalog';
import { Account, Cart, Network, Order, Orders, money2 } from '../data/store';
import { Icon } from '../ui/icon';
import { Logo } from '../ui/chrome';
import { ProductCard } from '../ui/product-card';
import { NotFoundPage } from './misc';

/* ------------------------------------------------------------------ cart */
@Component({
  selector: 'page-cart',
  imports: [RouterLink, FormsModule, Icon, ProductCard],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
  <main class="wrap mt-6 flex flex-col gap-8">
    <h1 class="metal m-0 font-display text-[44px] font-semibold leading-none tracking-[-0.05em] md:text-[64px]">Your cart <span class="align-middle font-sans text-base font-semibold tracking-normal text-mut [-webkit-text-fill-color:var(--color-mut)]">{{ cart.count() }} {{ cart.count() === 1 ? 'item' : 'items' }}</span></h1>

    @if (cart.items().length) {
      <div class="grid gap-6 lg:grid-cols-[minmax(0,1fr)_400px] lg:items-start">
        <div class="flex flex-col gap-3">
          <div class="rounded-[18px] border px-4 py-3.5" [class]="cart.freeDelivery() ? 'border-acc/25 bg-acc/5' : 'border-line bg-surf'">
            <p class="m-0 text-sm font-semibold" [class.text-acc]="cart.freeDelivery()">
              @if (cart.freeDelivery()) { You've unlocked free delivery } @else { Add <b>\${{ cart.toFree().toFixed(2) }}</b> more for free delivery }
            </p>
            <span class="mt-2.5 block h-1.5 overflow-hidden rounded-full bg-raised"><span class="block h-full rounded-full bg-acc transition-[width] duration-500" [style.width.%]="Math.min(100, cart.subtotal() / 50 * 100)"></span></span>
          </div>
          @for (it of cart.items(); track it.key) {
            <article class="pop-in flex gap-4 rounded-[22px] border border-line bg-surf p-3 sm:items-center sm:p-4">
              <a [routerLink]="['/p', it.id]" class="relative h-24 w-24 flex-none overflow-hidden rounded-2xl bg-[#0B0B0C] sm:h-[110px] sm:w-[110px]"><img class="photo" [src]="it.image" [alt]="it.product.name" [style.object-position]="it.product.imagePos || '50% 50%'" /></a>
              <div class="flex min-w-0 flex-1 flex-col gap-2 sm:flex-row sm:items-center sm:gap-5">
                <div class="flex min-w-0 flex-1 flex-col gap-1">
                  <div class="flex items-start justify-between gap-3"><a [routerLink]="['/p', it.id]" class="font-bold no-underline hover:underline">{{ it.product.name }}</a><span class="font-display text-lg font-semibold sm:hidden">\${{ it.total }}</span></div>
                  <span class="text-[13px] text-mut">{{ it.finish ? it.finish + ' · ' : '' }}{{ it.product.short }}</span>
                  <span class="flex items-center gap-1.5 text-xs text-ok"><ui-icon name="check" [size]="12" /> In stock · delivers tomorrow</span>
                </div>
                <div class="flex items-center justify-between gap-4">
                  <div class="inline-flex h-10 items-center rounded-full border border-line2" role="group" [attr.aria-label]="'Quantity of ' + it.product.name">
                    <button type="button" class="grid h-10 w-10 place-items-center disabled:opacity-30" aria-label="Fewer" [disabled]="it.qty <= 1" (click)="cart.setQty(it.key, it.qty - 1)"><ui-icon name="minus" [size]="14" /></button>
                    <span class="w-5 text-center font-semibold tabular-nums">{{ it.qty }}</span>
                    <button type="button" class="grid h-10 w-10 place-items-center disabled:opacity-30" aria-label="More" [disabled]="it.qty >= 9" (click)="cart.setQty(it.key, it.qty + 1)"><ui-icon name="plus" [size]="14" /></button>
                  </div>
                  <button type="button" class="text-[13px] font-semibold text-mut underline hover:text-danger" (click)="cart.remove(it.key)">Remove</button>
                  <span class="hidden w-20 text-right font-display text-xl font-semibold sm:block">\${{ it.total }}</span>
                </div>
              </div>
            </article>
          }
          <a routerLink="/" class="mt-1 flex items-center gap-2 self-start text-sm font-bold no-underline"><ui-icon name="back" [size]="16" /> Keep shopping</a>
        </div>

        <aside class="chrome lg:sticky lg:top-24" aria-label="Summary">
          <div class="flex flex-col gap-4 rounded-[25px] bg-surf p-6">
            <h2 class="m-0 font-display text-[22px] font-semibold">Summary</h2>
            <form class="flex flex-col gap-2" (submit)="apply($event)">
              <label for="promo" class="label !mb-0">Promo code</label>
              <div class="flex gap-2">
                <input id="promo" class="field !h-12 uppercase" [class.invalid]="promoError()" [(ngModel)]="code" name="promo" placeholder="ONDO10" autocomplete="off" [disabled]="!!cart.promo()" />
                @if (cart.promo()) {
                  <button type="button" class="btn btn-outline !h-12" (click)="cart.promo.set(null); code = ''">Remove</button>
                } @else {
                  <button type="submit" class="btn btn-outline !h-12 min-w-[92px]" [disabled]="applying()">
                    @if (applying()) { <svg class="spin" width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="9" stroke="currentColor" stroke-opacity=".25" stroke-width="3"/><path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg> } @else { Apply }
                  </button>
                }
              </div>
              @if (promoError()) { <p class="m-0 text-xs text-danger" role="alert">That code isn't valid. Try ONDO10.</p> }
              @if (cart.promo()) { <p class="m-0 flex items-center gap-1.5 text-xs text-ok"><ui-icon name="check" [size]="12" /> {{ cart.promo() }} applied: 10% off</p> }
            </form>
            <dl class="m-0 flex flex-col gap-2.5 border-t border-line pt-4 text-sm">
              <div class="flex justify-between"><dt class="text-mut">Subtotal · {{ cart.count() }} items</dt><dd class="m-0">{{ m(cart.subtotal()) }}</dd></div>
              @if (cart.discount()) { <div class="flex justify-between text-ok"><dt>Discount</dt><dd class="m-0">−{{ m(cart.discount()) }}</dd></div> }
              <div class="flex justify-between"><dt class="text-mut">Delivery</dt><dd class="m-0">{{ cart.freeDelivery() ? 'Free' : '$5.00' }}</dd></div>
            </dl>
            <div class="flex items-baseline justify-between border-t border-line pt-4"><span class="font-semibold">Total</span><span class="font-display text-[34px] font-semibold tracking-[-0.03em]">{{ m(total()) }}</span></div>
            <a routerLink="/checkout" class="btn btn-primary btn-lg w-full"><ui-icon name="lock" [size]="16" /> Check out</a>
            <p class="m-0 text-center text-xs text-mut">Card · Apple Pay · Google Pay</p>
          </div>
        </aside>
      </div>
    } @else {
      <div class="rounded-[28px] border border-dashed border-line2 px-6 py-16 text-center">
        <span class="mx-auto grid h-14 w-14 place-items-center rounded-full border border-line2 text-mut"><ui-icon name="bag" [size]="22" /></span>
        <p class="mt-5 mb-0 font-display text-2xl font-semibold">Your cart is empty</p>
        <p class="mt-2 text-mut">Pick something from Just landed and it'll wait here for you.</p>
        <a routerLink="/" class="btn btn-light mt-6">Start shopping <ui-icon name="arrow" [size]="16" /></a>
      </div>
    }

    <section aria-labelledby="rec-h" class="mt-8 flex flex-col gap-5">
      <h2 id="rec-h" class="h2 m-0">You may also like</h2>
      <div class="grid grid-cols-2 gap-3 md:gap-[18px] lg:grid-cols-4">
        @for (p of recs(); track p.id) { <ui-product-card [product]="p" /> }
      </div>
    </section>
  </main>`,
})
export class CartPage {
  protected cart = inject(Cart);
  private net = inject(Network);
  protected Math = Math;
  protected m = money2;
  protected code = '';
  protected applying = signal(false);
  protected promoError = signal(false);
  protected total = computed(() => this.cart.subtotal() - this.cart.discount() + (this.cart.freeDelivery() ? 0 : 5));
  protected recs = computed(() => {
    const inCart = new Set(this.cart.lines().map((l) => l.id));
    return ['air-buds', 'orbit-speaker', 'pulse-watch', 'studio-x1-lite', 'nano-board', 'studio-x1'].filter((id) => !inCart.has(id)).slice(0, 4).map((id) => PRODUCTS.find((p) => p.id === id)!);
  });
  async apply(e: Event) {
    e.preventDefault();
    const c = this.code.trim().toUpperCase();
    if (!c) return;
    this.applying.set(true);
    this.promoError.set(false);
    await this.net.request();
    this.applying.set(false);
    if (PROMOS[c]) this.cart.promo.set(c); else this.promoError.set(true);
  }
}

/* ------------------------------------------------------------------ checkout */
const DELIVERY = [
  { id: 'pickup', name: 'Pickup point', when: 'Ready tomorrow · Vake', price: 0 },
  { id: 'courier', name: 'Courier', when: 'Tomorrow, 10:00–18:00', price: 5 },
  { id: 'express', name: 'Express', when: 'Today within 3 hours', price: 12 },
];

@Component({
  selector: 'page-checkout',
  imports: [RouterLink, FormsModule, Icon, Logo],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
  <header class="wrap flex h-[72px] items-center justify-between">
    <a routerLink="/" class="no-underline" aria-label="Ondo home"><ui-logo /></a>
    <span class="hidden items-center gap-2 text-sm text-mut sm:flex"><ui-icon name="lock" [size]="14" class="text-ok" /> Secure checkout</span>
    <a routerLink="/cart" class="flex items-center gap-2 text-sm font-bold no-underline"><ui-icon name="back" [size]="16" /> Back to cart</a>
  </header>
  <main class="wrap mt-4 pb-32 md:pb-16">
    <h1 class="metal m-0 font-display text-[40px] font-semibold leading-none tracking-[-0.05em] md:text-[60px]">Checkout</h1>
    @if (!cart.items().length) {
      <div class="mt-8 rounded-[28px] border border-dashed border-line2 px-6 py-14 text-center">
        <p class="m-0 font-display text-2xl font-semibold">Nothing to check out yet</p>
        <a routerLink="/" class="btn btn-light mt-6">Start shopping</a>
      </div>
    } @else {
    <form class="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_420px] lg:items-start" (submit)="pay($event)" novalidate>
      <div class="flex flex-col gap-4">
        <section class="card p-5 md:p-6"><h2 class="m-0 mb-4 font-display text-xl font-semibold">1 · Contact</h2>
          <div class="grid gap-4 sm:grid-cols-2">
            <div><label class="label" for="email">Email</label><input id="email" name="email" type="email" class="field" [class.invalid]="err('email')" [(ngModel)]="f.email" autocomplete="email" placeholder="you@email.com" [attr.aria-invalid]="err('email')" aria-describedby="email-e" />
              @if (err('email')) { <p id="email-e" class="mt-1.5 mb-0 text-xs text-danger">Enter an email like name&#64;mail.com, so we can send the receipt.</p> }</div>
            <div><label class="label" for="phone">Phone</label><input id="phone" name="phone" type="tel" class="field" [class.invalid]="err('phone')" [(ngModel)]="f.phone" autocomplete="tel" placeholder="+995 5__ __ __ __" [attr.aria-invalid]="err('phone')" />
              @if (err('phone')) { <p class="mt-1.5 mb-0 text-xs text-danger">Enter a full number, like +995 555 12 34 56.</p> }</div>
          </div>
        </section>

        <section class="card p-5 md:p-6"><h2 class="m-0 mb-4 font-display text-xl font-semibold">2 · Address</h2>
          <div class="grid gap-4 sm:grid-cols-2">
            <div><label class="label" for="fn">First name</label><input id="fn" name="fn" class="field" [class.invalid]="err('first')" [(ngModel)]="f.first" autocomplete="given-name" />@if (err('first')) { <p class="mt-1.5 mb-0 text-xs text-danger">Add your first name.</p> }</div>
            <div><label class="label" for="ln">Last name</label><input id="ln" name="ln" class="field" [class.invalid]="err('last')" [(ngModel)]="f.last" autocomplete="family-name" />@if (err('last')) { <p class="mt-1.5 mb-0 text-xs text-danger">Add your last name.</p> }</div>
            @if (f.delivery !== 'pickup') {
              <div class="sm:col-span-2"><label class="label" for="st">Street address</label><input id="st" name="st" class="field" [class.invalid]="err('street')" [(ngModel)]="f.street" autocomplete="street-address" placeholder="12 Rustaveli Ave, apt 4" />@if (err('street')) { <p class="mt-1.5 mb-0 text-xs text-danger">The courier needs a street and number.</p> }</div>
              <div><label class="label" for="city">City</label><input id="city" name="city" class="field" [(ngModel)]="f.city" autocomplete="address-level2" /></div>
              <div><label class="label" for="pc">Postcode</label><input id="pc" name="pc" class="field" [class.invalid]="err('post')" [(ngModel)]="f.post" autocomplete="postal-code" inputmode="numeric" placeholder="0108" />@if (err('post')) { <p class="mt-1.5 mb-0 text-xs text-danger">Postcodes in Georgia have 4 digits.</p> }</div>
            }
          </div>
        </section>

        <section class="card p-5 md:p-6"><h2 class="m-0 mb-4 font-display text-xl font-semibold">3 · Delivery</h2>
          <div class="flex flex-col gap-2.5" role="radiogroup">
            @for (d of deliveries; track d.id) {
              <label class="flex cursor-pointer items-center gap-3.5 rounded-2xl border p-4 transition-colors" [class]="f.delivery === d.id ? 'border-acc bg-acc/5' : 'border-line hover:border-line2'">
                <input type="radio" name="delivery" class="h-5 w-5 accent-[#C6FF3D]" [value]="d.id" [(ngModel)]="f.delivery" />
                <span class="flex flex-1 flex-col"><span class="text-[15px] font-semibold">{{ d.name }}</span><span class="text-xs text-mut">{{ d.when }}</span></span>
                <span class="text-sm font-semibold">{{ price(d) ? '$' + price(d) : 'Free' }}</span>
              </label>
            }
          </div>
        </section>

        <section class="card p-5 md:p-6"><h2 class="m-0 mb-4 font-display text-xl font-semibold">4 · Payment</h2>
          <div class="grid grid-cols-3 gap-2" role="radiogroup" aria-label="Payment method">
            @for (pm of ['Card', 'Apple Pay', 'Google Pay']; track pm) {
              <button type="button" role="radio" class="btn btn-sm !h-11" [class]="f.method === pm ? 'btn-light' : 'btn-outline'" [attr.aria-checked]="f.method === pm" (click)="f.method = pm">{{ pm }}</button>
            }
          </div>
          @if (f.method === 'Card') {
            <div class="mt-4 grid gap-4 sm:grid-cols-2">
              <div class="sm:col-span-2"><label class="label" for="cc">Card number</label><input id="cc" name="cc" class="field" [class.invalid]="err('card')" [(ngModel)]="f.card" inputmode="numeric" autocomplete="off" placeholder="4242 4242 4242 4242" />@if (err('card')) { <p class="mt-1.5 mb-0 text-xs text-danger">Card numbers have 16 digits.</p> }</div>
              <div><label class="label" for="exp">Expiry</label><input id="exp" name="exp" class="field" [class.invalid]="err('exp')" [(ngModel)]="f.exp" autocomplete="off" placeholder="MM / YY" />@if (err('exp')) { <p class="mt-1.5 mb-0 text-xs text-danger">Use MM / YY.</p> }</div>
              <div><label class="label" for="cvc">CVC</label><input id="cvc" name="cvc" class="field" [class.invalid]="err('cvc')" [(ngModel)]="f.cvc" inputmode="numeric" autocomplete="off" placeholder="123" />@if (err('cvc')) { <p class="mt-1.5 mb-0 text-xs text-danger">3 digits on the back.</p> }</div>
            </div>
          } @else {
            <p class="m-0 mt-4 text-sm text-mut">You'll confirm with {{ f.method }} when you press Pay.</p>
          }
          <p class="m-0 mt-4 flex items-center gap-2 text-xs text-mut"><ui-icon name="lock" [size]="12" class="text-ok" /> This is a demo store: no card is charged and nothing is stored.</p>
        </section>
      </div>

      <aside class="chrome lg:sticky lg:top-6" aria-label="Order summary">
        <div class="flex flex-col gap-4 rounded-[25px] bg-surf p-6">
          <h2 class="m-0 font-display text-[22px] font-semibold">Order summary</h2>
          @for (it of cart.items(); track it.key) {
            <div class="flex items-center gap-3">
              <span class="relative h-14 w-14 flex-none overflow-hidden rounded-xl bg-[#0B0B0C]"><img class="photo" [src]="it.image" alt="" [style.object-position]="it.product.imagePos || '50% 50%'" /></span>
              <span class="flex min-w-0 flex-1 flex-col"><span class="truncate text-sm font-bold">{{ it.product.name }}</span><span class="text-xs text-mut">{{ it.finish ? it.finish + ' · ' : '' }}Qty {{ it.qty }}</span></span>
              <span class="text-sm font-semibold">\${{ it.total }}</span>
            </div>
          }
          <dl class="m-0 flex flex-col gap-2.5 border-t border-line pt-4 text-sm">
            <div class="flex justify-between"><dt class="text-mut">Subtotal</dt><dd class="m-0">{{ m(cart.subtotal()) }}</dd></div>
            @if (cart.discount()) { <div class="flex justify-between text-ok"><dt>{{ cart.promo() }}</dt><dd class="m-0">−{{ m(cart.discount()) }}</dd></div> }
            <div class="flex justify-between"><dt class="text-mut">Delivery</dt><dd class="m-0">{{ deliveryPrice() ? m(deliveryPrice()) : 'Free' }}</dd></div>
          </dl>
          <div class="flex items-baseline justify-between border-t border-line pt-4"><span class="font-semibold">Total</span><span class="font-display text-[34px] font-semibold tracking-[-0.03em]">{{ m(total()) }}</span></div>
          @if (tried() && invalidCount()) { <p class="m-0 rounded-xl bg-danger/10 px-3 py-2.5 text-[13px] text-danger" role="alert">Check {{ invalidCount() }} {{ invalidCount() === 1 ? 'field' : 'fields' }} marked in red.</p> }
          <button type="submit" class="btn btn-lg w-full" [class]="paying() === 'done' ? 'btn-done' : 'btn-primary'" [disabled]="paying() !== 'idle'">
            @switch (paying()) {
              @case ('idle') { <ui-icon name="lock" [size]="16" /> Pay {{ m(total()) }} }
              @case ('loading') { <svg class="spin" width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="9" stroke="currentColor" stroke-opacity=".25" stroke-width="3"/><path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg> Paying… }
              @case ('done') { <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path class="draw" d="m5 12 5 5 9-10"/></svg> Paid }
            }
          </button>
          <p class="m-0 text-center text-xs text-mut">By paying you agree to the terms of sale.</p>
        </div>
      </aside>
    </form>
    }
  </main>`,
})
export class CheckoutPage {
  protected cart = inject(Cart);
  private net = inject(Network);
  private orders = inject(Orders);
  private account = inject(Account);
  private router = inject(Router);
  protected m = money2;
  protected deliveries = DELIVERY;
  protected f = { email: this.account.email() ?? '', phone: '', first: '', last: '', street: '', city: 'Tbilisi', post: '', delivery: 'courier', method: 'Card', card: '', exp: '', cvc: '' };
  protected tried = signal(false);
  protected paying = signal<'idle' | 'loading' | 'done'>('idle');
  private tick = signal(0); // re-evaluate totals when the form model changes

  protected price(d: (typeof DELIVERY)[number]) { return d.id === 'courier' && this.cart.freeDelivery() ? 0 : d.price; }
  protected deliveryPrice() { this.tick(); return this.price(DELIVERY.find((d) => d.id === this.f.delivery)!); }
  protected total() { return this.cart.subtotal() - this.cart.discount() + this.deliveryPrice(); }

  private checks(): Record<string, boolean> {
    const f = this.f, digits = (s: string) => s.replace(/\D/g, '');
    const ship = f.delivery !== 'pickup', card = f.method === 'Card';
    return {
      email: !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(f.email.trim()),
      phone: digits(f.phone).length < 9,
      first: !f.first.trim(),
      last: !f.last.trim(),
      street: ship && f.street.trim().length < 4,
      post: ship && !/^\d{4}$/.test(f.post.trim()),
      card: card && digits(f.card).length !== 16,
      exp: card && !/^(0[1-9]|1[0-2])\s*\/\s*\d{2}$/.test(f.exp.trim()),
      cvc: card && !/^\d{3}$/.test(f.cvc.trim()),
    };
  }
  protected err(k: string) { return this.tried() && this.checks()[k]; }
  protected invalidCount() { return Object.values(this.checks()).filter(Boolean).length; }

  async pay(e: Event) {
    e.preventDefault();
    this.tried.set(true);
    if (this.invalidCount()) {
      setTimeout(() => (document.querySelector('.field.invalid') as HTMLElement | null)?.focus());
      return;
    }
    this.paying.set('loading');
    await this.net.request();
    await this.net.request();
    const f = this.f, d = DELIVERY.find((x) => x.id === f.delivery)!;
    const order: Order = {
      no: String(48000 + Math.floor(Math.random() * 9000)),
      date: new Date().toISOString(),
      name: f.first.trim(),
      email: f.email.trim(),
      address: f.delivery === 'pickup' ? 'Pickup point, Vake' : `${f.street.trim()}, ${f.city.trim()} ${f.post.trim()}`,
      delivery: { name: d.name, when: d.when, price: this.deliveryPrice() },
      items: this.cart.items().map((i) => ({ name: i.product.name, finish: i.finish, qty: i.qty, total: i.total, image: i.image })),
      subtotal: this.cart.subtotal(),
      discount: this.cart.discount(),
      total: this.total(),
    };
    this.paying.set('done');
    this.orders.add(order);
    await new Promise((r) => setTimeout(r, 700));
    this.cart.clear();
    this.router.navigate(['/order', order.no]);
  }
}

/* ------------------------------------------------------------------ order placed */
@Component({
  selector: 'page-order',
  imports: [RouterLink, Icon, NotFoundPage],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
  @if (order(); as o) {
  <main class="wrap mt-10 flex flex-col items-center gap-8 text-center">
    <span class="pop-in grid h-20 w-20 place-items-center rounded-full bg-acc text-acci shadow-[0_0_60px_rgba(198,255,61,.45)]"><svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path class="draw" d="m5 12 5 5 9-10"/></svg></span>
    <div class="rise d1 flex flex-col gap-3">
      <h1 class="metal m-0 font-display text-[48px] font-semibold leading-none tracking-[-0.05em] md:text-[72px]">Order placed.</h1>
      <p class="m-0 text-base text-mut">Thanks, {{ o.name }}. We emailed your receipt to {{ o.email }}. Your order number is <b class="text-txt">#{{ o.no }}</b>.</p>
    </div>
    <div class="rise d2 grid w-full max-w-[880px] gap-4 text-left md:grid-cols-2">
      <div class="card flex flex-col gap-4 p-6">
        <span class="flex items-center justify-between text-[13px]"><span class="flex items-center gap-2 text-mut"><ui-icon name="truck" [size]="16" class="text-acc" /> {{ o.delivery.name }}</span><span class="text-[11px] font-bold tracking-[.08em] text-acc">CONFIRMED</span></span>
        <p class="m-0 font-display text-2xl font-semibold leading-tight">{{ o.delivery.when }}</p>
        <div class="grid grid-cols-4 gap-1.5" aria-label="Order progress: confirmed"><span class="h-1.5 rounded-full bg-acc"></span><span class="h-1.5 rounded-full bg-raised"></span><span class="h-1.5 rounded-full bg-raised"></span><span class="h-1.5 rounded-full bg-raised"></span></div>
        <div class="grid grid-cols-4 text-[11px] text-mut"><span class="text-txt">Confirmed</span><span>Packed</span><span>Shipped</span><span>Delivered</span></div>
        <p class="m-0 text-sm text-mut">{{ o.address }}</p>
      </div>
      <div class="card flex flex-col gap-3 p-6">
        <span class="font-display text-lg font-semibold">In this order</span>
        @for (i of o.items; track $index) {
          <div class="flex items-center gap-3"><span class="relative h-12 w-12 flex-none overflow-hidden rounded-xl bg-[#0B0B0C]"><img class="photo" [src]="i.image" alt="" /></span><span class="flex-1 text-sm font-semibold">{{ i.name }}{{ i.finish ? ' · ' + i.finish : '' }} @if (i.qty > 1) { × {{ i.qty }} }</span><span class="text-sm">\${{ i.total }}</span></div>
        }
        <div class="mt-1 flex items-baseline justify-between border-t border-line pt-3"><span class="font-semibold">Paid</span><span class="font-display text-2xl font-semibold">{{ m(o.total) }}</span></div>
      </div>
    </div>
    <div class="rise d3 flex flex-wrap justify-center gap-3">
      <a routerLink="/" class="btn btn-light">Keep shopping <ui-icon name="arrow" [size]="16" /></a>
      <a routerLink="/account" class="btn btn-outline">See your orders</a>
    </div>
  </main>
  } @else { <page-404 /> }`,
})
export class OrderPage {
  readonly no = input.required<string>();
  private orders = inject(Orders);
  protected order = computed(() => this.orders.find(this.no()));
  protected m = money2;
}
