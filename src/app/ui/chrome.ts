import { ChangeDetectionStrategy, Component, ElementRef, computed, effect, inject, signal, viewChild } from '@angular/core';
import { NavigationEnd, Router, RouterLink, RouterLinkActive } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { filter, map } from 'rxjs';
import { CATEGORIES, PRODUCTS } from '../data/catalog';
import { Cart, Network, Saved, Speed, Toasts } from '../data/store';
import { Icon } from './icon';

@Component({
  selector: 'ui-logo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<span class="inline-flex items-center gap-2.5"><span class="grid h-[26px] w-[26px] place-items-center rounded-lg bg-txt"><span class="h-2.5 w-2.5 rounded-full bg-ink"></span></span><span class="font-display text-[22px] font-semibold tracking-[-0.04em]">ondo</span></span>`,
})
export class Logo {}

@Component({
  selector: 'ui-header',
  imports: [RouterLink, RouterLinkActive, Icon, Logo],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <header class="sticky top-0 z-40 border-b border-transparent bg-ink/80 backdrop-blur-xl transition-colors" [class.!border-line]="scrolled()">
      <div class="wrap flex h-[72px] items-center justify-between gap-4">
        <a routerLink="/" class="no-underline" aria-label="Ondo home"><ui-logo /></a>
        <nav aria-label="Categories" class="hidden items-center gap-1 rounded-full border border-line p-1 lg:flex">
          @for (c of cats; track c.slug) {
            <a [routerLink]="['/c', c.slug]" routerLinkActive="!bg-txt !text-ink" class="rounded-full px-4 py-2 text-sm font-semibold text-mut no-underline transition-colors hover:text-txt">{{ c.name }}</a>
          }
        </nav>
        <div class="flex items-center gap-2">
          <button type="button" class="icon-btn" aria-label="Search" (click)="openSearch()"><ui-icon name="search" /></button>
          <a routerLink="/saved" class="icon-btn relative hidden md:grid" [attr.aria-label]="'Saved, ' + saved.ids().length + ' items'">
            <ui-icon name="heart" />
            @if (saved.ids().length) { <span class="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full bg-acc"></span> }
          </a>
          <a routerLink="/account" class="icon-btn hidden md:grid" aria-label="Account"><ui-icon name="user" /></a>
          <a routerLink="/cart" class="btn btn-primary !h-11 !px-4 !text-sm" [attr.aria-label]="'Cart, ' + cart.count() + ' items'">
            <ui-icon name="bag" [size]="16" />
            <span class="hidden sm:inline">Cart ·</span>
            @for (b of [cart.bump()]; track b) { <span class="bump inline-block min-w-[1ch] tabular-nums">{{ cart.count() }}</span> }
          </a>
        </div>
      </div>
      <nav aria-label="Categories" class="no-scrollbar flex gap-2 overflow-x-auto px-5 pb-3 lg:hidden">
        @for (c of cats; track c.slug) {
          <a [routerLink]="['/c', c.slug]" routerLinkActive="on" class="chip !h-9 !text-[13px]">{{ c.name }}</a>
        }
      </nav>
    </header>

    @if (searchOpen()) {
      <div class="fixed inset-0 z-50 bg-ink/70 backdrop-blur-sm" style="animation: fadeIn .2s both" (click)="closeSearch()"></div>
      <div role="dialog" aria-modal="true" aria-label="Search" class="fixed inset-x-3 top-3 z-50 mx-auto max-w-[680px] overflow-hidden rounded-[26px] border border-line2 bg-surf shadow-2xl sm:top-20" style="animation: toastIn .35s var(--ease-out-expo) both" (keydown.escape)="closeSearch()">
        <form class="flex items-center gap-3 border-b border-line px-5" (submit)="submit($event)">
          <ui-icon name="search" class="text-mut" />
          <input #q type="search" class="h-16 flex-1 bg-transparent text-[17px] outline-none" placeholder="Search headphones, watches, dev boards…" aria-label="Search products"
            [value]="query()" (input)="query.set(q.value)" autocomplete="off" />
          <button type="button" class="icon-btn !h-9 !w-9" aria-label="Close search" (click)="closeSearch()"><ui-icon name="close" [size]="15" /></button>
        </form>
        <div class="max-h-[60vh] overflow-y-auto p-3">
          @if (!query().trim()) {
            <p class="px-3 pb-2 pt-1 text-xs font-bold uppercase tracking-[.12em] text-dim">Popular</p>
            <div class="flex flex-wrap gap-2 px-3 pb-3">
              @for (t of popular; track t) { <button type="button" class="chip !h-9 !text-[13px]" (click)="query.set(t)">{{ t }}</button> }
            </div>
          }
          @for (p of hits(); track p.id) {
            <a [routerLink]="['/p', p.id]" (click)="closeSearch()" class="flex items-center gap-4 rounded-2xl p-2.5 no-underline transition-colors hover:bg-raised">
              <span class="relative h-14 w-14 flex-none overflow-hidden rounded-xl bg-[#0B0B0C]"><img class="photo" [src]="p.image" alt="" [style.object-position]="p.imagePos || '50% 50%'" /></span>
              <span class="flex flex-1 flex-col"><span class="font-bold">{{ p.name }}</span><span class="text-[13px] text-mut">{{ p.short }}</span></span>
              <span class="font-display font-semibold">\${{ p.price }}</span>
            </a>
          } @empty {
            @if (query().trim()) {
              <div class="px-3 py-8 text-center"><p class="font-display text-lg font-semibold">Nothing for “{{ query() }}”</p><p class="mt-1 text-sm text-mut">Try “headphones”, “watch” or “STM32”.</p></div>
            }
          }
          @if (query().trim() && hits().length) {
            <button type="button" class="mt-1 flex w-full items-center justify-between rounded-2xl px-3 py-3 text-sm font-bold hover:bg-raised" (click)="submit($event)">See all results for “{{ query() }}” <ui-icon name="arrow" [size]="16" /></button>
          }
        </div>
      </div>
    }`,
  host: { '(window:scroll)': 'onScroll()', '(window:keydown)': 'slash($event)' },
})
export class Header {
  protected cats = CATEGORIES;
  protected cart = inject(Cart);
  protected saved = inject(Saved);
  private router = inject(Router);
  protected scrolled = signal(false);
  protected searchOpen = signal(false);
  protected query = signal('');
  protected popular = ['Headphones', 'Noise cancelling', 'Watch', 'STM32', 'Speaker'];
  private input = viewChild<ElementRef<HTMLInputElement>>('q');

  constructor() {
    effect(() => { const el = this.input(); if (el) setTimeout(() => el.nativeElement.focus()); });
  }
  protected hits = computed(() => searchProducts(this.query()).slice(0, 5));
  onScroll() { this.scrolled.set(window.scrollY > 8); }
  slash(e: KeyboardEvent) {
    if (e.key !== '/') return;
    const t = e.target as HTMLElement;
    if (t.closest('input, textarea, select')) return;
    e.preventDefault();
    this.openSearch();
  }
  openSearch() { this.searchOpen.set(true); }
  closeSearch() { this.searchOpen.set(false); }
  submit(e: Event) {
    e.preventDefault();
    const q = this.query().trim();
    if (!q) return;
    this.closeSearch();
    this.router.navigate(['/search'], { queryParams: { q } });
  }
}

export function searchProducts(q: string) {
  const words = q.toLowerCase().trim().split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  const syn: Record<string, string> = { headphone: 'over-ear open-back gaming kids', headphones: 'over-ear open-back gaming kids', earbuds: 'in-ear', buds: 'in-ear', watch: 'wearables', stm32: 'stm32', anc: 'noise', phone: 'phones', speaker: 'speakers' };
  return PRODUCTS.filter((p) => {
    const hay = [p.name, p.short, p.type, p.category, p.blurb, ...p.specs.map((s) => s.value)].join(' ').toLowerCase();
    const typeHay = (p.type + ' ' + p.category).toLowerCase();
    return words.every((w) => {
      if (syn[w]) return syn[w].split(' ').some((s) => typeHay.includes(s) || p.name.toLowerCase().includes(s) || hay.includes(' ' + s));
      return hay.includes(w) || hay.includes(w.replace(/s$/, ''));
    });
  });
}

@Component({
  selector: 'ui-speed',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="inline-flex items-center gap-1 rounded-full border border-line bg-surf p-1 text-xs" role="group" aria-label="Demo network speed">
      <span class="px-2 font-semibold text-dim">Network</span>
      @for (s of speeds; track s) {
        <button type="button" class="rounded-full px-3 py-1.5 font-semibold capitalize" [class]="net.speed() === s ? 'bg-txt text-ink' : 'text-mut hover:text-txt'" [attr.aria-pressed]="net.speed() === s" (click)="net.speed.set(s)">{{ s }}</button>
      }
    </div>`,
})
export class SpeedToggle {
  protected net = inject(Network);
  protected speeds: Speed[] = ['fast', 'normal', 'slow'];
}

@Component({
  selector: 'ui-footer',
  imports: [RouterLink, SpeedToggle],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <footer class="wrap mt-24 border-t border-line pt-10 pb-32 md:pb-10">
      <div class="flex flex-wrap justify-between gap-10">
        <form class="flex max-w-[480px] flex-[1_1_320px] flex-col gap-3" (submit)="sub($event)">
          <label for="nl" class="font-display text-xl font-semibold">New drops, first.</label>
          @if (done()) {
            <p class="flex h-[52px] items-center gap-2 text-sm font-semibold text-ok">You're on the list. One email a week, no more.</p>
          } @else {
            <div class="flex gap-2">
              <input id="nl" #nl type="email" required class="field !rounded-full" placeholder="you@email.com" autocomplete="email" />
              <button class="btn btn-primary !h-[52px]" type="submit">Subscribe</button>
            </div>
          }
        </form>
        <nav aria-label="Footer" class="flex flex-wrap gap-14 text-[15px]">
          <div class="flex flex-col gap-3"><span class="text-xs font-bold uppercase tracking-[.12em] text-dim">Shop</span>
            @for (c of cats; track c.slug) { <a [routerLink]="['/c', c.slug]" class="text-mut no-underline hover:text-txt">{{ c.name }}</a> }
          </div>
          <div class="flex flex-col gap-3"><span class="text-xs font-bold uppercase tracking-[.12em] text-dim">Help</span>
            <a routerLink="/help" fragment="delivery" class="text-mut no-underline hover:text-txt">Delivery</a>
            <a routerLink="/help" fragment="returns" class="text-mut no-underline hover:text-txt">Returns</a>
            <a routerLink="/help" fragment="warranty" class="text-mut no-underline hover:text-txt">Warranty</a>
            <a routerLink="/account" class="text-mut no-underline hover:text-txt">Your orders</a>
          </div>
        </nav>
      </div>
      <div class="mt-10 flex flex-wrap items-end justify-between gap-5 overflow-hidden">
        <span aria-hidden="true" class="font-display text-[clamp(96px,14vw,180px)] font-bold leading-[.8] tracking-[-0.06em] text-transparent" style="-webkit-text-stroke: 1px rgba(237,234,227,.22)">ondo</span>
        <span class="flex flex-col items-end gap-3 pb-2"><ui-speed /><span class="text-[13px] text-mut">© 2026 Ondo · Tbilisi · Demo store, no real orders are placed</span></span>
      </div>
    </footer>`,
})
export class Footer {
  protected cats = CATEGORIES;
  protected done = signal(false);
  sub(e: Event) {
    e.preventDefault();
    const f = e.target as HTMLFormElement;
    if (f.checkValidity()) this.done.set(true); else f.reportValidity();
  }
}

@Component({
  selector: 'ui-tabbar',
  imports: [RouterLink, RouterLinkActive, Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <nav aria-label="Main" class="fixed inset-x-3 bottom-3 z-40 flex justify-around rounded-[26px] border border-line2 bg-surf/90 px-1 py-2 shadow-[0_20px_50px_rgba(0,0,0,.6)] backdrop-blur-xl md:hidden" style="padding-bottom: max(8px, env(safe-area-inset-bottom))">
      @for (t of tabs; track t.label) {
        <a [routerLink]="t.link" routerLinkActive="!text-acc" [routerLinkActiveOptions]="{ exact: t.link === '/' }" class="relative flex min-w-[60px] flex-col items-center gap-1 rounded-2xl py-1 text-[11px] font-semibold text-mut no-underline">
          <ui-icon [name]="t.icon" [size]="20" />{{ t.label }}
          @if (t.label === 'Cart' && cart.count()) { <span class="absolute right-2.5 -top-0.5 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-acc px-1 text-[10px] font-bold text-acci">{{ cart.count() }}</span> }
        </a>
      }
    </nav>`,
})
export class TabBar {
  protected cart = inject(Cart);
  protected tabs = [
    { label: 'Home', icon: 'home', link: '/' },
    { label: 'Browse', icon: 'grid', link: '/c/audio' },
    { label: 'Saved', icon: 'heart', link: '/saved' },
    { label: 'Cart', icon: 'bag', link: '/cart' },
    { label: 'Me', icon: 'user', link: '/account' },
  ];
}

@Component({
  selector: 'ui-toast',
  imports: [RouterLink, Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="pointer-events-none fixed inset-x-0 bottom-24 z-50 flex justify-center px-4 md:bottom-6" aria-live="polite">
      @if (toasts.current(); as t) {
        @for (k of [t.id]; track k) {
          <div role="status" class="pointer-events-auto w-full max-w-[460px] overflow-hidden rounded-[20px] border border-ok/35 bg-raised shadow-[0_24px_60px_rgba(0,0,0,.6)]" style="animation: toastIn .5s var(--ease-out-expo) both">
            <div class="flex items-center gap-3 p-3 pl-3.5">
              <span class="relative grid h-10 w-10 flex-none place-items-center rounded-full bg-ok/15 text-ok">
                <span class="absolute inset-0 rounded-full border-2 border-ok" style="animation: ring .9s var(--ease-out-expo) both"></span>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path class="draw" d="m5 12 5 5 9-10"/></svg>
              </span>
              <span class="flex min-w-0 flex-1 flex-col"><span class="text-[15px] font-bold">{{ t.title }}</span><span class="truncate text-[13px] text-mut">{{ t.detail }}</span></span>
              @if (t.link) { <a [routerLink]="t.link" (click)="toasts.close()" class="btn btn-light btn-sm !h-10">{{ t.linkText }}</a> }
              <button type="button" class="icon-btn !h-9 !w-9 border-line2 text-mut" aria-label="Dismiss" (click)="toasts.close()"><ui-icon name="close" [size]="14" /></button>
            </div>
            <span aria-hidden="true" class="block h-[3px] origin-left bg-ok" style="animation: drain 3.2s linear both"></span>
          </div>
        }
      }
    </div>`,
})
export class Toast { protected toasts = inject(Toasts); }

/** Current URL as a signal, used to hide chrome on checkout. */
export function currentUrl() {
  const router = inject(Router);
  return toSignal(router.events.pipe(filter((e) => e instanceof NavigationEnd), map(() => router.url)), { initialValue: router.url });
}
