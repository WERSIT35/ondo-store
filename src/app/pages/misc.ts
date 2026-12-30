import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { CATEGORIES, IMG, PRODUCTS } from '../data/catalog';
import { Account, Network, Orders, Saved, money2 } from '../data/store';
import { searchProducts } from '../ui/chrome';
import { Icon } from '../ui/icon';
import { ProductCard } from '../ui/product-card';

/* ------------------------------------------------------------------ 404 */
@Component({
  selector: 'page-404',
  imports: [RouterLink, Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
  <main class="wrap mt-6">
    <section class="relative overflow-hidden rounded-[32px] border border-line">
      <img class="photo opacity-35" [src]="img('teardown')" alt="" />
      <div aria-hidden="true" class="absolute inset-0 bg-[radial-gradient(70%_80%_at_30%_50%,rgba(8,8,10,.6),rgba(8,8,10,.95))]"></div>
      <div class="relative flex min-h-[520px] flex-col items-start justify-center gap-5 p-8 md:p-16">
        <span class="eyebrow">Error 404</span>
        <h1 class="metal m-0 font-display text-[64px] font-semibold leading-[.9] tracking-[-0.06em] md:text-[120px]">Lost a part.</h1>
        <p class="m-0 max-w-[460px] text-base leading-relaxed text-mut">This page came apart somewhere between the drivers and the battery. The link may be old, or the product may have been retired.</p>
        <div class="flex flex-wrap gap-3">
          <a routerLink="/" class="btn btn-primary">Back to home <ui-icon name="arrow" [size]="16" /></a>
          <a routerLink="/c/audio" class="btn btn-glass">Browse audio</a>
        </div>
      </div>
    </section>
  </main>`,
})
export class NotFoundPage { protected img = IMG; }

/* ------------------------------------------------------------------ search */
@Component({
  selector: 'page-search',
  imports: [RouterLink, Icon, ProductCard],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
  <main class="wrap mt-6 flex flex-col gap-6">
    <form class="flex items-center gap-3 rounded-full border border-line bg-surf pl-5 pr-1.5 focus-within:border-acc focus-within:shadow-[0_0_0_4px_rgba(198,255,61,.12)]" (submit)="go($event, box.value)" role="search">
      <ui-icon name="search" class="text-mut" />
      <input #box type="search" class="h-14 flex-1 bg-transparent text-[17px] outline-none" [value]="q() || ''" aria-label="Search products" placeholder="Search headphones, watches, dev boards…" />
      <button class="btn btn-light btn-sm" type="submit">Search</button>
    </form>
    <h1 class="m-0 font-display text-[34px] font-semibold tracking-[-0.04em] md:text-5xl">
      @if (q()) { <span class="text-mut">Results for</span> “{{ q() }}” } @else { Search }
    </h1>
    @if (q()) {
      <p class="m-0 -mt-3 text-sm text-mut" aria-live="polite">{{ results().length }} {{ results().length === 1 ? 'product' : 'products' }}</p>
      @if (results().length) {
        <div class="grid grid-cols-2 gap-3 md:gap-[18px] lg:grid-cols-4">
          @for (p of results(); track p.id) { <ui-product-card class="pop-in" [style.animation-delay.ms]="$index * 40" [product]="p" /> }
        </div>
      } @else {
        <div class="rounded-[28px] border border-dashed border-line2 px-6 py-14 text-center">
          <p class="m-0 font-display text-2xl font-semibold">Nothing for “{{ q() }}”</p>
          <p class="mt-2 text-mut">Check the spelling, or try a broader word like “headphones” or “watch”.</p>
        </div>
      }
    }
    <div class="flex flex-col gap-3">
      <span class="text-xs font-bold uppercase tracking-[.12em] text-dim">Browse instead</span>
      <div class="flex flex-wrap gap-2">@for (c of cats; track c.slug) { <a class="chip" [routerLink]="['/c', c.slug]">{{ c.name }}</a> }</div>
    </div>
  </main>`,
})
export class SearchPage {
  readonly q = input<string>();
  private router = inject(Router);
  protected cats = CATEGORIES;
  protected results = computed(() => searchProducts(this.q() ?? ''));
  go(e: Event, v: string) { e.preventDefault(); if (v.trim()) this.router.navigate(['/search'], { queryParams: { q: v.trim() } }); }
}

/* ------------------------------------------------------------------ saved */
@Component({
  selector: 'page-saved',
  imports: [RouterLink, Icon, ProductCard],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
  <main class="wrap mt-6 flex flex-col gap-6">
    <h1 class="metal m-0 font-display text-[44px] font-semibold leading-none tracking-[-0.05em] md:text-[64px]">Saved</h1>
    @if (items().length) {
      <div class="grid grid-cols-2 gap-3 md:gap-[18px] lg:grid-cols-4">
        @for (p of items(); track p.id) { <ui-product-card class="pop-in" [product]="p" /> }
      </div>
    } @else {
      <div class="rounded-[28px] border border-dashed border-line2 px-6 py-16 text-center">
        <span class="mx-auto grid h-14 w-14 place-items-center rounded-full border border-line2 text-mut"><ui-icon name="heart" [size]="22" /></span>
        <p class="mt-5 mb-0 font-display text-2xl font-semibold">Nothing saved yet</p>
        <p class="mt-2 text-mut">Tap the heart on anything you like and it'll wait here.</p>
        <a routerLink="/" class="btn btn-light mt-6">Find something <ui-icon name="arrow" [size]="16" /></a>
      </div>
    }
  </main>`,
})
export class SavedPage {
  private saved = inject(Saved);
  protected items = computed(() => {
    const ids = this.saved.ids();
    return PRODUCTS.filter((p) => ids.includes(p.id)).sort((a, b) => Number(!!a.soldOut) - Number(!!b.soldOut));
  });
}

/* ------------------------------------------------------------------ account */
@Component({
  selector: 'page-account',
  imports: [RouterLink, FormsModule, Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
  <main class="wrap mt-6 flex flex-col gap-8">
    @if (account.email(); as email) {
      <div class="flex flex-wrap items-end justify-between gap-4">
        <div><span class="eyebrow">Account</span><h1 class="metal m-0 mt-2 font-display text-[44px] font-semibold leading-none tracking-[-0.05em] md:text-[64px]">Hi there.</h1><p class="m-0 mt-2 text-mut">Signed in as {{ email }}</p></div>
        <button type="button" class="btn btn-outline" (click)="account.email.set(null)">Sign out</button>
      </div>
      <section aria-labelledby="ord-h" class="flex flex-col gap-4">
        <h2 id="ord-h" class="h2 m-0">Your orders</h2>
        @for (o of orders.list(); track o.no) {
          <a [routerLink]="['/order', o.no]" class="card flex flex-wrap items-center gap-4 p-4 no-underline transition-colors hover:border-line2 sm:p-5">
            <div class="flex -space-x-3">
              @for (i of o.items.slice(0, 3); track $index) { <span class="relative h-14 w-14 overflow-hidden rounded-xl border-2 border-surf bg-[#0B0B0C]"><img class="photo" [src]="i.image" alt="" /></span> }
            </div>
            <span class="flex min-w-[160px] flex-1 flex-col"><span class="font-bold">Order #{{ o.no }}</span><span class="text-[13px] text-mut">{{ date(o.date) }} · {{ o.items.length }} {{ o.items.length === 1 ? 'item' : 'items' }}</span></span>
            <span class="rounded-full bg-acc/10 px-3 py-1 text-xs font-bold text-acc">Confirmed</span>
            <span class="w-24 text-right font-display text-lg font-semibold">{{ m(o.total) }}</span>
            <ui-icon name="arrow" [size]="16" class="text-mut" />
          </a>
        } @empty {
          <div class="rounded-[24px] border border-dashed border-line2 px-6 py-12 text-center">
            <p class="m-0 font-display text-xl font-semibold">No orders yet</p>
            <p class="mt-2 text-sm text-mut">When you check out, your orders show up here.</p>
            <a routerLink="/" class="btn btn-light btn-sm mt-5">Start shopping</a>
          </div>
        }
      </section>
    } @else {
      <div class="mx-auto grid w-full max-w-[1000px] overflow-hidden rounded-[32px] border border-line md:grid-cols-2">
        <div class="relative hidden min-h-[520px] md:block"><img class="photo" [src]="img('x1-cushion')" alt="" /><span aria-hidden="true" class="absolute inset-0 bg-[linear-gradient(0deg,rgba(8,8,10,.85),rgba(8,8,10,0)_55%)]"></span><p class="absolute bottom-8 left-8 right-8 m-0 font-display text-3xl font-semibold leading-tight tracking-[-0.03em]">Track orders, save favourites, check out faster.</p></div>
        <form class="flex flex-col gap-4 bg-surf p-7 md:p-10" (submit)="signIn($event)" novalidate>
          <h1 class="m-0 font-display text-[34px] font-semibold tracking-[-0.04em]">Sign in</h1>
          <p class="m-0 -mt-2 text-sm text-mut">We'll email you a one-time link. No password to remember.</p>
          <div>
            <label class="label" for="ae">Email</label>
            <input id="ae" name="email" type="email" class="field" [class.invalid]="bad()" [(ngModel)]="email" autocomplete="email" placeholder="you@email.com" />
            @if (bad()) { <p class="mt-1.5 mb-0 text-xs text-danger" role="alert">Enter an email like name&#64;mail.com.</p> }
          </div>
          <button type="submit" class="btn btn-light btn-lg w-full" [disabled]="busy()">
            @if (busy()) { <svg class="spin" width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="9" stroke="currentColor" stroke-opacity=".25" stroke-width="3"/><path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg> Sending link… } @else { Email me a sign-in link }
          </button>
          <p class="m-0 text-xs text-dim">Demo store: you're signed in right away, no email is sent.</p>
        </form>
      </div>
    }
  </main>`,
})
export class AccountPage {
  protected account = inject(Account);
  protected orders = inject(Orders);
  private net = inject(Network);
  protected img = IMG;
  protected m = money2;
  protected email = '';
  protected bad = signal(false);
  protected busy = signal(false);
  protected date(iso: string) { return new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }); }
  async signIn(e: Event) {
    e.preventDefault();
    const ok = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(this.email.trim());
    this.bad.set(!ok);
    if (!ok) return;
    this.busy.set(true);
    await this.net.request();
    this.busy.set(false);
    this.account.email.set(this.email.trim());
  }
}

/* ------------------------------------------------------------------ help */
@Component({
  selector: 'page-help',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
  <main class="wrap mt-6 flex max-w-[820px] flex-col gap-6">
    <h1 class="metal m-0 font-display text-[44px] font-semibold leading-none tracking-[-0.05em] md:text-[64px]">Help</h1>
    @for (s of sections; track s.id) {
      <section [id]="s.id" class="card scroll-mt-28 p-6 md:p-8">
        <h2 class="m-0 font-display text-2xl font-semibold">{{ s.title }}</h2>
        <p class="m-0 mt-3 leading-relaxed text-mut">{{ s.body }}</p>
      </section>
    }
  </main>`,
})
export class HelpPage {
  protected sections = [
    { id: 'delivery', title: 'Delivery', body: 'Courier delivery in Tbilisi arrives the next day between 10:00 and 18:00, and is free on orders over $50 (otherwise $5). Express delivers within 3 hours for $12. Pickup in Vake is always free.' },
    { id: 'returns', title: 'Returns', body: 'Changed your mind? Send anything back within 30 days in its original box and we refund you in full, including delivery.' },
    { id: 'warranty', title: 'Warranty', body: 'Everything on Ondo has a 2-year warranty covering faults and batteries. It does not cover drops or water damage beyond the stated rating.' },
    { id: 'trade-in', title: 'Trade-in', body: 'Bring your old phone to the Vake pickup point. We check it on the spot, wipe it, and give you store credit for anything on Ondo. Phones we can’t reuse are recycled.' },
  ];
}
