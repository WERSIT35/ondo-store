import { ChangeDetectionStrategy, Component, computed, effect, inject, input, signal, untracked } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CATEGORIES, IMG, PRODUCTS, product } from '../data/catalog';
import { Saved } from '../data/store';
import { AddButton } from '../ui/add-button';
import { Icon } from '../ui/icon';
import { ProductCard } from '../ui/product-card';
import { NotFoundPage } from './misc';

@Component({
  selector: 'page-product',
  imports: [RouterLink, AddButton, Icon, ProductCard, NotFoundPage],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
  @if (p(); as p) {
  <main class="wrap mt-4 flex flex-col gap-8 pb-24 md:pb-0">
    <nav aria-label="Breadcrumb" class="text-[13px] text-mut"><a routerLink="/" class="no-underline hover:text-txt">Home</a><span class="px-1.5 text-dim">/</span><a [routerLink]="['/c', p.category]" class="no-underline hover:text-txt">{{ catName() }}</a><span class="px-1.5 text-dim">/</span><span class="text-txt">{{ p.name }}</span></nav>

    <div class="grid gap-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:gap-12">
      <!-- gallery -->
      <div class="flex flex-col-reverse gap-3 md:grid md:grid-cols-[84px_minmax(0,1fr)] md:gap-4 lg:self-start lg:sticky lg:top-24">
        @if (views().length > 1) {
          <div class="no-scrollbar flex gap-2.5 overflow-x-auto md:flex-col md:overflow-visible" role="group" aria-label="Photos">
            @for (v of views(); track v.label) {
              <button type="button" class="relative h-[72px] w-[72px] flex-none overflow-hidden rounded-2xl border bg-[#0B0B0C] p-0 transition-all md:h-[84px] md:w-[84px]"
                [class]="view() === $index ? 'border-2 border-acc' : 'border-line opacity-70 hover:opacity-100'" [attr.aria-pressed]="view() === $index" [attr.aria-label]="'Show ' + v.label" (click)="view.set($index)">
                <img class="photo" [src]="v.src" alt="" />
              </button>
            }
          </div>
        }
        <div class="zoom relative aspect-[1248/920] overflow-hidden rounded-[28px] border border-line bg-[#0A0A0B] md:rounded-[32px]" [style.grid-column]="views().length < 2 ? '1 / -1' : null">
          @for (k of [main()]; track k) {
            <img class="photo zoomimg fade-swap" [src]="k" [alt]="p.name + (finish() ? ' in ' + finish() : '') + ', ' + views()[view()].label.toLowerCase()" [style.object-position]="view() === 0 ? (p.imagePos || '50% 50%') : '50% 50%'" [class.grayscale]="p.soldOut" />
          }
          @if (p.badge && !p.soldOut) { <span class="absolute left-5 top-5 rounded-lg px-3 py-1.5 text-xs font-bold" [class]="p.badge === 'New' ? 'bg-acc text-acci' : 'bg-danger text-ink'">{{ p.badge }}</span> }
          <button type="button" class="icon-btn absolute right-4 top-4 border-white/15 bg-ink/50 backdrop-blur" [attr.aria-pressed]="saved.has(p.id)" [attr.aria-label]="saved.has(p.id) ? 'Remove from saved' : 'Save'" (click)="saved.toggle(p.id)"><ui-icon name="heart" [fill]="saved.has(p.id)" [class.text-acc]="saved.has(p.id)" /></button>
          <span class="absolute bottom-4 left-4 rounded-full border border-white/12 bg-ink/70 px-3.5 py-2 text-[13px] font-semibold backdrop-blur">{{ views()[view()].label }}{{ view() === 0 && finish() ? ' · ' + finish() : '' }}</span>
          @if (views().length > 1) {
            <div aria-hidden="true" class="absolute bottom-6 right-5 flex gap-1.5">
              @for (v of views(); track v.label) { <span class="h-1.5 rounded-full transition-all duration-300" [class]="view() === $index ? 'w-6 bg-txt' : 'w-1.5 bg-line2'"></span> }
            </div>
          }
        </div>
      </div>

      <!-- buy box -->
      <div class="flex flex-col gap-5">
        <span class="text-xs font-bold tracking-[.08em] text-mut uppercase">{{ catName() }} · {{ p.type }}</span>
        <h1 class="metal m-0 -mt-2 font-display text-[44px] font-semibold leading-none tracking-[-0.05em] md:text-[60px]">{{ p.name }}</h1>
        <p class="m-0 max-w-[520px] text-base leading-relaxed text-mut">{{ p.blurb }}</p>
        <div class="flex items-baseline gap-3">
          <span class="font-display text-[40px] font-semibold tracking-[-0.04em]">\${{ p.price }}</span>
          @if (p.was) { <span class="text-lg text-dim line-through">\${{ p.was }}</span><span class="rounded-md bg-danger/15 px-2 py-0.5 text-xs font-bold text-danger">Save \${{ p.was - p.price }}</span> }
          @else if (p.price >= 100) { <span class="text-[13px] text-mut">or 4 × \${{ (p.price / 4).toFixed(2) }}, no interest</span> }
        </div>

        @if (p.finishes; as fs) {
          <div class="flex flex-col gap-3">
            <span class="text-[13px] font-semibold">Finish — <span class="text-mut">{{ finish() }}</span></span>
            <div class="flex gap-3" role="radiogroup" aria-label="Finish">
              @for (f of fs; track f.name) {
                <button type="button" role="radio" class="h-11 w-11 rounded-full border-0 transition-shadow" [style.background]="f.swatch"
                  [style.box-shadow]="finish() === f.name ? '0 0 0 3px #08080A, 0 0 0 5px #C6FF3D' : 'inset 0 0 0 1px rgba(255,255,255,.15)'"
                  [attr.aria-checked]="finish() === f.name" [attr.aria-label]="f.name" (click)="pickFinish(f.name)"></button>
              }
            </div>
          </div>
        }

        <div class="hidden flex-wrap items-center gap-3 md:flex">
          <div class="inline-flex h-14 items-center rounded-full border border-line2" role="group" aria-label="Quantity">
            <button type="button" class="grid h-14 w-12 place-items-center rounded-full disabled:opacity-30" aria-label="Fewer" [disabled]="qty() <= 1" (click)="qty.set(qty() - 1)"><ui-icon name="minus" [size]="16" /></button>
            <span class="w-6 text-center font-display text-lg font-semibold tabular-nums" aria-live="polite">{{ qty() }}</span>
            <button type="button" class="grid h-14 w-12 place-items-center rounded-full disabled:opacity-30" aria-label="More" [disabled]="qty() >= 9" (click)="qty.set(qty() + 1)"><ui-icon name="plus" [size]="16" /></button>
          </div>
          <div class="flex-1"><ui-add [productId]="p.id" [finish]="finish()" [qty]="qty()" [soldOut]="!!p.soldOut" variant="primary" size="lg" [full]="true" /></div>
        </div>
        @if (p.soldOut) {
          <p class="m-0 rounded-2xl border border-warn/30 bg-warn/10 px-4 py-3 text-sm text-warn">Sold out for now. Save it and we'll show it at the top of your saved list when it's back.</p>
        }

        <div class="card flex flex-col gap-2.5 !rounded-[20px] p-4 text-sm">
          <span class="flex items-center gap-2.5"><ui-icon name="truck" [size]="16" class="text-ok" /><span><b>Tomorrow</b> by courier in Tbilisi, if you order by 18:00</span></span>
          <span class="flex items-center gap-2.5"><ui-icon name="pin" [size]="16" class="text-mut" />Free pickup in Vake, ready today</span>
          <span class="flex items-center gap-2.5"><ui-icon name="shield" [size]="16" class="text-mut" />2-year warranty · 30-day returns</span>
        </div>

        @if (p.stats) {
          <div class="grid grid-cols-3 gap-3 border-y border-line py-4">
            @for (s of p.stats; track s.label) { <span class="flex flex-col"><span class="font-display text-[22px] font-semibold tracking-[-0.03em]">{{ s.value }}</span><span class="text-xs text-mut">{{ s.label }}</span></span> }
          </div>
        }
      </div>
    </div>

    @if (p.story) {
      <section id="inside" aria-labelledby="inside-h" class="reveal zoom relative mt-6 h-[440px] scroll-mt-24 overflow-hidden rounded-[32px] border border-line md:h-[560px]">
        <img class="photo zoomimg" [src]="img('teardown')" alt="Exploded view of the Studio X1 parts" loading="lazy" />
        <div aria-hidden="true" class="absolute inset-0 bg-[linear-gradient(180deg,rgba(8,8,10,0)_30%,rgba(8,8,10,.92)_100%)]"></div>
        <div class="absolute inset-x-6 bottom-6 flex max-w-[600px] flex-col gap-3 md:inset-x-10 md:bottom-9">
          <span class="eyebrow">Inside the X1</span>
          <h2 id="inside-h" class="metal m-0 font-display text-[36px] font-semibold leading-none tracking-[-0.045em] md:text-[52px]">Every part, on purpose.</h2>
          <p class="m-0 text-base leading-relaxed text-mut">40 mm drivers, a replaceable battery and cushions that clip off by hand. Built to be repaired, not replaced.</p>
        </div>
      </section>
    }

    <!-- specs -->
    <section aria-labelledby="specs-h" class="reveal mt-6 grid gap-8 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
      <div>
        <h2 id="specs-h" class="h2 m-0 mb-5">Specs</h2>
        <dl class="m-0">
          @for (s of p.specs; track s.label) {
            <div class="grid grid-cols-[minmax(120px,40%)_1fr] gap-4 border-b border-line py-3.5 text-sm"><dt class="text-mut">{{ s.label }}</dt><dd class="m-0">{{ s.value }}</dd></div>
          }
        </dl>
      </div>
      @if (p.inBox) {
        <div>
          <h3 class="m-0 mb-5 font-display text-2xl font-semibold">In the box</h3>
          <ul class="m-0 grid list-none grid-cols-2 gap-3 p-0">
            @for (b of p.inBox; track b) { <li class="card flex min-h-[72px] items-center gap-3 !rounded-[18px] px-4 text-sm font-semibold"><ui-icon name="check" [size]="16" class="text-acc" />{{ b }}</li> }
          </ul>
        </div>
      }
    </section>

    @if (p.story) {
      <section aria-labelledby="mute-h" class="reveal zoom relative mt-6 overflow-hidden rounded-[32px] border border-line md:h-[520px]">
        <div class="relative h-[280px] md:absolute md:inset-0 md:h-auto"><img class="photo zoomimg object-[30%_40%]" [src]="img('life-commute')" alt="Person wearing Studio X1 headphones on an evening tram" loading="lazy" /></div>
        <div aria-hidden="true" class="absolute inset-0 hidden bg-[linear-gradient(90deg,rgba(8,8,10,0)_35%,rgba(8,8,10,.88)_75%)] md:block"></div>
        <div class="relative flex max-w-[420px] flex-col gap-4 p-6 md:absolute md:right-12 md:top-1/2 md:-translate-y-1/2 md:p-0">
          <span class="eyebrow">Adaptive ANC</span>
          <h2 id="mute-h" class="metal m-0 font-display text-[40px] font-semibold leading-none tracking-[-0.045em] md:text-[52px]">Your commute, on mute.</h2>
          <p class="m-0 leading-relaxed text-mut">Six microphones listen to the tram so you don't have to. Transparency mode is one tap away when your stop comes up.</p>
        </div>
      </section>
    }

    <!-- reviews + faq -->
    <section aria-labelledby="rev-h" class="reveal mt-6 grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)]">
      <div class="card flex flex-col items-start gap-3 self-start p-6">
        <h2 id="rev-h" class="m-0 font-display text-2xl font-semibold">Reviews</h2>
        <p class="m-0 text-sm leading-relaxed text-mut">No reviews yet. Bought one? Tell other people how it holds up.</p>
        <a routerLink="/account" class="btn btn-outline btn-sm mt-1">Write the first review</a>
      </div>
      @if (p.faq) {
        <div>
          <h2 class="h2 m-0 mb-3">Questions</h2>
          @for (q of p.faq; track q[0]) {
            <div class="border-b border-line">
              <button type="button" class="flex w-full items-center justify-between gap-4 bg-transparent py-4 text-left text-[15px] font-semibold text-txt" [attr.aria-expanded]="open() === $index" (click)="open.set(open() === $index ? -1 : $index)">
                {{ q[0] }} <span class="grid h-8 w-8 flex-none place-items-center rounded-full border border-line2 transition-transform duration-300" [class.rotate-45]="open() === $index"><ui-icon name="plus" [size]="14" /></span>
              </button>
              @if (open() === $index) { <p class="m-0 pb-4 pr-12 text-sm leading-relaxed text-mut" style="animation: fadeIn .3s both">{{ q[1] }}</p> }
            </div>
          }
        </div>
      }
    </section>

    <section aria-labelledby="more-h" class="reveal mt-6 flex flex-col gap-5">
      <h2 id="more-h" class="h2 m-0">Goes well with</h2>
      <div class="grid grid-cols-2 gap-3 md:gap-[18px] lg:grid-cols-4">
        @for (r of related(); track r.id) { <ui-product-card [product]="r" /> }
      </div>
    </section>
  </main>

  <!-- phone buy bar -->
  <div class="fixed inset-x-0 bottom-0 z-40 flex items-center gap-3 border-t border-line2 bg-surf px-4 pt-3 md:hidden" style="padding-bottom: max(14px, env(safe-area-inset-bottom))">
    <span class="flex flex-col"><span class="text-xs text-mut">{{ finish() || p.short }}</span><span class="font-display text-xl font-semibold">\${{ p.price }}</span></span>
    <div class="flex-1"><ui-add [productId]="p.id" [finish]="finish()" [soldOut]="!!p.soldOut" variant="primary" size="lg" [full]="true" /></div>
  </div>
  } @else {
    <page-404 />
  }`,
})
export class ProductPage {
  readonly id = input.required<string>();
  protected img = IMG;
  protected saved = inject(Saved);
  protected p = computed(() => product(this.id()));
  protected catName = computed(() => CATEGORIES.find((c) => c.slug === this.p()?.category)?.name ?? '');
  protected finish = signal<string | undefined>(undefined);
  protected view = signal(0);
  protected qty = signal(1);
  protected open = signal(0);

  constructor() {
    effect(() => {
      const p = this.p();
      untracked(() => { this.finish.set(p?.finishes?.[0]?.name); this.view.set(0); this.qty.set(1); this.open.set(0); });
    });
  }
  protected views = computed(() => {
    const p = this.p();
    if (!p) return [];
    const front = p.finishes?.find((f) => f.name === this.finish())?.image ?? p.image;
    return [{ label: 'Front', src: front }, ...(p.gallery ?? [])];
  });
  protected main = computed(() => this.views()[this.view()]?.src);
  protected pickFinish(name: string) { this.finish.set(name); this.view.set(0); }
  protected related = computed(() => {
    const p = this.p();
    if (!p) return [];
    const same = PRODUCTS.filter((x) => x.id !== p.id && x.category === p.category && !x.soldOut);
    const other = PRODUCTS.filter((x) => x.id !== p.id && x.category !== p.category);
    return [...same, ...other].slice(0, 4);
  });
}
