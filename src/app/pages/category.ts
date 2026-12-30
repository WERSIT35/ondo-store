import { ChangeDetectionStrategy, Component, computed, effect, input, signal, untracked } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { RouterLink } from '@angular/router';
import { CATEGORIES, PRODUCTS, category } from '../data/catalog';
import { Reveal } from '../ui/reveal';
import { Icon } from '../ui/icon';
import { ProductCard } from '../ui/product-card';
import { NotFoundPage } from './misc';

type Sort = 'featured' | 'new' | 'low' | 'high';

@Component({
  selector: 'page-category',
  imports: [RouterLink, NgTemplateOutlet, Icon, ProductCard, NotFoundPage, Reveal],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
  @if (cat(); as c) {
  <ui-reveal [urls]="urls()"><main class="wrap mt-4 flex flex-col gap-6">
    <nav aria-label="Breadcrumb" class="text-[13px] text-mut"><a routerLink="/" class="no-underline hover:text-txt">Home</a> <span class="px-1.5 text-dim">/</span> <span class="text-txt">{{ c.name }}</span></nav>

    <section class="rise zoom relative h-[220px] overflow-hidden rounded-[28px] border border-line md:h-[300px] md:rounded-[32px]">
      <img class="photo zoomimg" [src]="banner()" alt="" [style.object-position]="c.slug === 'audio' ? '50% 45%' : c.imagePos" />
      <div aria-hidden="true" class="absolute inset-0 bg-[linear-gradient(90deg,rgba(8,8,10,.92)_0%,rgba(8,8,10,.55)_50%,rgba(8,8,10,.1)_80%)]"></div>
      <div class="absolute inset-x-6 bottom-6 flex max-w-[560px] flex-col gap-2.5 md:inset-x-10 md:bottom-9">
        <h1 class="metal m-0 font-display text-[46px] font-semibold leading-[.92] tracking-[-0.055em] md:text-[84px]">{{ c.title }}</h1>
        <p class="m-0 text-[15px] leading-relaxed text-mut md:text-base">{{ c.blurb }}</p>
      </div>
    </section>

    @if (all().length) {
      <div class="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 md:mx-0 md:flex-wrap md:px-0" role="group" aria-label="Type">
        <button type="button" class="chip" [attr.aria-pressed]="!types().length" (click)="types.set([])">All</button>
        @for (t of c.types; track t) {
          @if (countType(t)) { <button type="button" class="chip" [attr.aria-pressed]="types().length === 1 && types()[0] === t" (click)="types.set([t])">{{ t }}</button> }
        }
      </div>

      <div class="grid gap-6 lg:grid-cols-[260px_minmax(0,1fr)]">
        <!-- desktop filters -->
        <aside class="card hidden self-start p-5 lg:block" aria-label="Filters">
          <ng-container *ngTemplateOutlet="filtersTpl" />
        </aside>

        <div class="flex flex-col gap-4">
          <div class="flex items-center justify-between gap-3">
            <p class="m-0 text-sm text-mut" aria-live="polite"><span class="font-display text-base font-semibold text-txt">{{ results().length }}</span> {{ results().length === 1 ? 'product' : 'products' }}</p>
            <div class="flex items-center gap-2">
              <button type="button" class="chip lg:hidden" (click)="sheet.set(true)"><ui-icon name="filter" [size]="16" /> Filters @if (activeCount()) { · {{ activeCount() }} }</button>
              <label class="relative">
                <span class="sr-only">Sort</span>
                <select class="chip appearance-none !pr-9" [value]="sort()" (change)="sort.set($any($event.target).value)">
                  <option value="featured">Featured</option><option value="new">Newest</option><option value="low">Price: low to high</option><option value="high">Price: high to low</option>
                </select>
                <ui-icon name="down" [size]="14" class="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2" />
              </label>
            </div>
          </div>
          @if (activeCount()) {
            <div class="flex flex-wrap gap-2">
              @for (t of types(); track t) { <button type="button" class="chip !h-8 border-acc/50 !text-[13px] text-acc" (click)="toggleType(t)">{{ t }} <ui-icon name="close" [size]="12" /></button> }
              @if (maxPrice()) { <button type="button" class="chip !h-8 border-acc/50 !text-[13px] text-acc" (click)="maxPrice.set(0)">Under \${{ maxPrice() }} <ui-icon name="close" [size]="12" /></button> }
              @if (inStock()) { <button type="button" class="chip !h-8 border-acc/50 !text-[13px] text-acc" (click)="inStock.set(false)">In stock <ui-icon name="close" [size]="12" /></button> }
              <button type="button" class="px-2 text-[13px] font-bold underline" (click)="reset()">Clear all</button>
            </div>
          }
          <div class="grid grid-cols-2 gap-3 md:gap-[18px] xl:grid-cols-3">
            @for (p of results(); track p.id) { <ui-product-card class="pop-in" [style.animation-delay.ms]="$index * 40" [product]="p" /> }
          </div>
          @if (!results().length) {
            <div class="rounded-[24px] border border-dashed border-line2 px-6 py-14 text-center">
              <p class="m-0 font-display text-xl font-semibold">Nothing matches those filters</p>
              <p class="mt-2 text-sm text-mut">Loosen the price or show sold-out items too.</p>
              <button type="button" class="btn btn-light btn-sm mt-5" (click)="reset()">Clear filters</button>
            </div>
          }
        </div>
      </div>
    } @else {
      <div class="rounded-[28px] border border-dashed border-line2 px-6 py-16 text-center">
        <p class="m-0 font-display text-2xl font-semibold">The first {{ c.name.toLowerCase() }} drop lands soon</p>
        <p class="mx-auto mt-2 max-w-[420px] text-mut">Subscribe at the bottom of the page and you'll hear first. Meanwhile, the audio range is in stock.</p>
        <a routerLink="/c/audio" class="btn btn-light mt-6">Browse audio <ui-icon name="arrow" [size]="16" /></a>
      </div>
    }
  </main></ui-reveal>

  @if (sheet()) {
    <div class="fixed inset-0 z-50 bg-ink/70 lg:hidden" style="animation: fadeIn .2s both" (click)="sheet.set(false)"></div>
    <div role="dialog" aria-modal="true" aria-label="Filters" class="fixed inset-x-0 bottom-0 z-50 max-h-[85dvh] overflow-y-auto rounded-t-[28px] border-t border-line2 bg-surf p-5 pb-8 lg:hidden" style="animation: sheetUp .4s var(--ease-out-expo) both" (keydown.escape)="sheet.set(false)">
      <span class="mx-auto mb-4 block h-1 w-10 rounded-full bg-line2"></span>
      <ng-container *ngTemplateOutlet="filtersTpl" />
      <button type="button" class="btn btn-primary btn-lg mt-6 w-full" (click)="sheet.set(false)">Show {{ results().length }} {{ results().length === 1 ? 'result' : 'results' }}</button>
    </div>
  }

  <ng-template #filtersTpl>
    <div class="flex items-center justify-between"><span class="flex items-center gap-2 font-display text-lg font-semibold"><ui-icon name="filter" [size]="16" /> Filters</span>
      @if (activeCount()) { <button type="button" class="text-[13px] font-bold text-acc" (click)="reset()">Clear all</button> }</div>
    @if (c.types.length > 1) {
      <div class="mt-5 border-t border-line pt-4" role="group" aria-labelledby="f-type">
        <p id="f-type" class="m-0 mb-3 text-[13px] font-bold">Type</p>
        @for (t of c.types; track t) {
          @if (countType(t)) {
            <label class="flex cursor-pointer items-center gap-3 py-1.5 text-sm">
              <input type="checkbox" class="h-[18px] w-[18px] accent-[#C6FF3D]" [checked]="types().includes(t)" (change)="toggleType(t)" />
              <span class="flex-1">{{ t }}</span><span class="text-xs text-dim">{{ countType(t) }}</span>
            </label>
          }
        }
      </div>
    }
    <div class="mt-5 border-t border-line pt-4" role="group" aria-labelledby="f-price">
      <p id="f-price" class="m-0 mb-3 text-[13px] font-bold">Max price</p>
      <div class="flex flex-wrap gap-2">
        @for (m of prices; track m) { <button type="button" class="chip !h-9 !px-3.5 !text-[13px]" [attr.aria-pressed]="maxPrice() === m" (click)="maxPrice.set(m)">{{ m ? '$' + m : 'Any' }}</button> }
      </div>
    </div>
    <label class="mt-5 flex cursor-pointer items-center justify-between border-t border-line pt-4 text-sm font-semibold">
      In stock only
      <input type="checkbox" role="switch" class="peer sr-only" [checked]="inStock()" (change)="inStock.set(!inStock())" />
      <span aria-hidden="true" class="relative h-7 w-12 rounded-full border border-line2 bg-raised transition-colors peer-checked:border-acc peer-checked:bg-acc peer-focus-visible:outline-2 peer-focus-visible:outline-acc after:absolute after:left-1 after:top-1 after:h-[18px] after:w-[18px] after:rounded-full after:bg-txt after:transition-transform peer-checked:after:translate-x-5 peer-checked:after:bg-ink"></span>
    </label>
  </ng-template>
  } @else {
    <page-404 />
  }`,
})
export class CategoryPage {
  readonly slug = input.required<string>();
  protected cat = computed(() => category(this.slug()));
  protected all = computed(() => PRODUCTS.filter((p) => p.category === this.slug()));
  // this category's banner and product photos
  protected urls = computed(() => { const c = this.cat(); return c ? [this.banner(), ...PRODUCTS.filter((p) => p.category === c.slug).map((p) => p.image)].filter(Boolean) : []; });
  protected banner = computed(() => (this.slug() === 'audio' ? 'img/hero.jpg' : this.cat()?.image ?? ''));
  protected types = signal<string[]>([]);
  protected maxPrice = signal(0);
  protected inStock = signal(false);
  protected sort = signal<Sort>('featured');
  protected sheet = signal(false);
  protected prices = [0, 100, 150, 200];

  constructor() {
    effect(() => { this.slug(); untracked(() => this.reset()); });
  }
  protected countType = (t: string) => this.all().filter((p) => p.type === t).length;
  protected activeCount = computed(() => this.types().length + (this.maxPrice() ? 1 : 0) + (this.inStock() ? 1 : 0));
  protected results = computed(() => {
    const ts = this.types(), max = this.maxPrice(), stock = this.inStock();
    const list = this.all().filter((p) => (!ts.length || ts.includes(p.type)) && (!max || p.price <= max) && (!stock || !p.soldOut));
    const s = this.sort();
    if (s === 'low') return [...list].sort((a, b) => a.price - b.price);
    if (s === 'high') return [...list].sort((a, b) => b.price - a.price);
    if (s === 'new') return [...list].sort((a, b) => b.added - a.added);
    return list;
  });
  protected toggleType(t: string) { this.types.update((ts) => (ts.includes(t) ? ts.filter((x) => x !== t) : [...ts, t])); }
  protected reset() { this.types.set([]); this.maxPrice.set(0); this.inStock.set(false); this.sort.set('featured'); }
  protected cats = CATEGORIES;
}
