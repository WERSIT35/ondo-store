import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CATEGORIES, IMG, product } from '../data/catalog';
import { Reveal } from '../ui/reveal';
import { AddButton } from '../ui/add-button';
import { Icon } from '../ui/icon';
import { ProductCard } from '../ui/product-card';

@Component({
  selector: 'page-home',
  imports: [RouterLink, AddButton, Icon, ProductCard, Reveal],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
  <ui-reveal [urls]="urls"><main class="wrap mt-3 flex flex-col gap-7 md:mt-5">
    <!-- hero -->
    <section aria-label="Studio X1" class="relative h-[640px] overflow-hidden rounded-[30px] border border-line bg-[#050507] md:h-[700px] md:rounded-[36px]">
      <div class="kb absolute inset-0"><img class="photo object-[72%_50%] md:object-[62%_50%]" [src]="img('hero')" alt="Studio X1 headphones floating in dark mist with a lime rim light" fetchpriority="high" width="1344" height="756" /></div>
      <div aria-hidden="true" class="absolute inset-0 bg-[linear-gradient(180deg,rgba(5,5,7,.85)_0%,rgba(5,5,7,.1)_40%,rgba(5,5,7,.2)_55%,rgba(5,5,7,.95)_100%)] md:bg-[linear-gradient(90deg,rgba(5,5,7,.94)_0%,rgba(5,5,7,.72)_32%,rgba(5,5,7,0)_58%),linear-gradient(0deg,rgba(5,5,7,.7)_0%,rgba(5,5,7,0)_30%)]"></div>
      <div class="hidden md:block">
        @for (h of hotspots; track h.label) {
          <span class="absolute z-[2] flex items-center gap-2" [style.left]="h.x" [style.top]="h.y">
            <span class="relative h-3 w-3"><span class="ping absolute inset-0 rounded-full bg-acc"></span><span class="absolute inset-0.5 rounded-full bg-acc"></span></span>
            <span class="rounded-full border border-white/12 bg-ink/70 px-3 py-1.5 text-xs font-semibold backdrop-blur">{{ h.label }}</span>
          </span>
        }
      </div>
      <div class="absolute inset-x-6 top-7 bottom-6 flex flex-col justify-between md:inset-x-12 md:top-12 md:bottom-11 md:max-w-[520px]">
        <div class="flex flex-col gap-4 md:gap-5">
          <span class="rise inline-flex items-center gap-2 self-start rounded-full border border-white/14 bg-ink/40 px-3.5 py-1.5 text-[13px] font-semibold text-mut"><span class="h-[7px] w-[7px] rounded-full bg-acc shadow-[0_0_10px_#C6FF3D]"></span>New · Studio X1</span>
          <h1 class="rise d1 metal m-0 font-display text-[52px] font-semibold leading-[.95] tracking-[-0.05em] md:text-[80px]">Sound,<br />sharpened.</h1>
          <p class="rise d2 m-0 hidden max-w-[400px] text-[17px] leading-relaxed text-mut md:block">Closed-back studio sound with adaptive noise cancelling, in a machined aluminium frame that folds flat.</p>
        </div>
        <div class="flex flex-col gap-5 md:gap-7">
          <div class="rise d3 flex flex-wrap items-center gap-2.5">
            <ui-add productId="studio-x1" variant="primary" size="lg" label="Add to cart · $189" />
            <a routerLink="/p/studio-x1" class="btn btn-glass btn-lg">Explore <ui-icon name="arrow" [size]="17" /></a>
          </div>
          <div class="rise d4 flex flex-wrap items-end gap-7">
            <a routerLink="/p/studio-x1" fragment="inside" class="hidden items-center gap-3.5 rounded-[20px] border border-white/10 bg-surf/70 py-2 pl-2 pr-[18px] no-underline backdrop-blur-xl md:flex">
              <span class="relative h-[68px] w-[112px] flex-none overflow-hidden rounded-[14px]"><img class="photo" [src]="img('teardown')" alt="" loading="lazy" /><span class="absolute inset-0 grid place-items-center bg-ink/25"><span class="grid h-[34px] w-[34px] place-items-center rounded-full bg-txt text-ink"><ui-icon name="play" [size]="12" /></span></span></span>
              <span class="flex flex-col gap-0.5"><span class="text-xs font-semibold text-mut">Inside · 2 min read</span><span class="font-display text-base font-semibold">Inside the X1</span></span>
            </a>
            <div class="flex gap-6">
              @for (s of stats; track s[1]) {
                <span class="flex flex-col"><span class="font-display text-[22px] font-semibold tracking-[-0.03em] md:text-[26px]">{{ s[0] }}</span><span class="text-xs text-mut">{{ s[1] }}</span></span>
              }
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- trust strip -->
    <div aria-label="Why Ondo" class="overflow-hidden rounded-full border border-line py-3.5 [mask-image:linear-gradient(90deg,transparent,#000_8%,#000_92%,transparent)]">
      <ul class="marq m-0 flex w-max list-none gap-6 p-0 pl-6">
        @for (t of trust2; track $index) {
          <li class="inline-flex items-center gap-2.5 whitespace-nowrap text-sm font-semibold text-mut" [attr.aria-hidden]="$index >= trust.length"><ui-icon [name]="t[1]" [size]="16" class="text-acc" />{{ t[0] }}<span class="pl-4 text-line2" aria-hidden="true">•</span></li>
        }
      </ul>
    </div>

    <!-- categories -->
    <section aria-labelledby="world-h" class="reveal mt-10 flex flex-col gap-5">
      <div class="flex flex-wrap items-end justify-between gap-4">
        <h2 id="world-h" class="h2 m-0">Shop by world</h2>
        <a routerLink="/c/audio" class="flex items-center gap-2 text-[15px] font-bold no-underline">All categories <ui-icon name="arrow" [size]="16" /></a>
      </div>
      <div class="grid grid-cols-2 gap-3 md:gap-[18px] lg:grid-cols-4">
        @for (c of tiles; track c.slug) {
          <a [routerLink]="['/c', c.slug]" class="lift zoom relative block aspect-[4/5] overflow-hidden rounded-[22px] border border-line bg-[#0B0B0C] no-underline md:rounded-[26px]">
            <img class="photo zoomimg" [src]="c.image" [alt]="c.name" loading="lazy" [style.object-position]="c.imagePos" />
            <span aria-hidden="true" class="absolute inset-0 bg-[linear-gradient(180deg,rgba(8,8,10,.6)_0%,rgba(8,8,10,0)_34%,rgba(8,8,10,0)_60%,rgba(8,8,10,.8)_100%)]"></span>
            <span class="absolute inset-x-4 top-4 flex items-start justify-between md:inset-x-[22px] md:top-5">
              <span class="flex flex-col gap-1"><span class="font-display text-[22px] font-semibold tracking-[-0.03em] md:text-[28px]">{{ c.name }}</span><span class="hidden text-sm text-mut sm:block">{{ c.sub }}</span></span>
              <span class="hidden h-11 w-11 flex-none place-items-center rounded-full border border-white/16 bg-txt/10 backdrop-blur sm:grid"><ui-icon name="arrow" [size]="16" /></span>
            </span>
          </a>
        }
      </div>
    </section>

    <!-- just landed -->
    <section aria-labelledby="new-h" class="reveal mt-10 flex flex-col gap-5">
      <div class="flex flex-wrap items-end justify-between gap-4">
        <h2 id="new-h" class="h2 m-0">Just landed</h2>
        <a routerLink="/c/audio" class="flex items-center gap-2 text-[15px] font-bold no-underline">See all <ui-icon name="arrow" [size]="16" /></a>
      </div>
      <div class="grid grid-cols-2 gap-3 md:gap-[18px] lg:grid-cols-4">
        @for (p of landed; track p.id) { <ui-product-card class="pop-in" [style.animation-delay.ms]="$index * 60" [product]="p" /> }
      </div>
    </section>

    <!-- engineered bento -->
    <section aria-labelledby="eng-h" class="reveal mt-10 flex flex-col gap-5">
      <h2 id="eng-h" class="h2 m-0">Engineered in the details</h2>
      <div class="grid gap-[18px] lg:grid-cols-12">
        <a routerLink="/p/studio-x1" fragment="inside" class="zoom relative h-[380px] overflow-hidden rounded-[28px] border border-line no-underline md:h-[480px] lg:col-span-8">
          <img class="photo zoomimg" [src]="img('teardown')" alt="Exploded view of the Studio X1 parts" loading="lazy" />
          <span aria-hidden="true" class="absolute inset-0 bg-[linear-gradient(180deg,rgba(8,8,10,0)_40%,rgba(8,8,10,.9)_100%)]"></span>
          <span class="absolute inset-x-6 bottom-6 flex items-end justify-between gap-4 md:inset-x-8">
            <span class="flex flex-col gap-2"><span class="eyebrow">Inside the X1</span><span class="font-display text-[28px] font-semibold leading-none tracking-[-0.04em] md:text-4xl">Every part, on purpose.</span><span class="text-[15px] text-mut">Replaceable battery and cushions. Built to be repaired.</span></span>
            <span class="grid h-[52px] w-[52px] flex-none place-items-center rounded-full bg-txt text-ink"><ui-icon name="arrow" [size]="18" /></span>
          </span>
        </a>
        <div class="grid gap-[18px] sm:grid-cols-2 lg:col-span-4 lg:grid-cols-1">
          <div class="zoom relative min-h-[230px] overflow-hidden rounded-[28px] border border-line">
            <img class="photo zoomimg" [src]="img('x1-cushion')" alt="Close-up of the memory-foam ear cushion" loading="lazy" />
            <span aria-hidden="true" class="absolute inset-0 bg-[linear-gradient(180deg,rgba(8,8,10,0)_40%,rgba(8,8,10,.85)_100%)]"></span>
            <span class="absolute left-6 bottom-5 flex flex-col gap-1"><span class="font-display text-[22px] font-semibold">Memory foam that breathes</span><span class="text-sm text-mut">Hours without the pressure.</span></span>
          </div>
          <div class="card flex flex-col justify-between gap-4 !rounded-[28px] p-6">
            <div aria-hidden="true" class="flex h-10 gap-1.5">
              @for (b of [1,1,1,.45,0]; track $index) { <span class="flex-1 rounded-md" [class]="b ? 'bg-acc' : 'border border-line'" [style.opacity]="b || 1"></span> }
            </div>
            <span class="flex items-baseline justify-between"><span class="font-display text-[44px] font-semibold leading-none tracking-[-0.05em]">40 h</span><span class="text-sm text-mut">10 min charge → 4 h</span></span>
          </div>
        </div>
      </div>
    </section>

    <!-- commute -->
    <section aria-labelledby="mute-h" class="reveal zoom relative mt-10 overflow-hidden rounded-[32px] border border-line md:h-[540px]">
      <div class="relative h-[300px] md:absolute md:inset-0 md:h-auto"><img class="photo zoomimg object-[30%_40%]" [src]="img('life-commute')" alt="Person wearing Studio X1 headphones on an evening tram" loading="lazy" /></div>
      <div aria-hidden="true" class="absolute inset-0 hidden bg-[linear-gradient(90deg,rgba(8,8,10,0)_35%,rgba(8,8,10,.9)_72%)] md:block"></div>
      <div class="relative flex max-w-[440px] flex-col gap-4 p-6 md:absolute md:right-14 md:top-1/2 md:-translate-y-1/2 md:p-0">
        <span class="eyebrow">Adaptive ANC</span>
        <h2 id="mute-h" class="metal m-0 font-display text-[40px] font-semibold leading-[.98] tracking-[-0.045em] md:text-[56px]">Your commute, on mute.</h2>
        <p class="m-0 text-base leading-relaxed text-mut">Six microphones listen to the tram so you don't have to. One tap brings the world back when your stop comes up.</p>
        <a routerLink="/p/studio-x1" class="btn btn-light mt-1.5 self-start">Shop Studio X1 <ui-icon name="arrow" [size]="16" /></a>
      </div>
    </section>

    <!-- trade-in -->
    <section aria-labelledby="trade-h" class="reveal mt-10 grid overflow-hidden rounded-[32px] border border-line bg-[linear-gradient(110deg,#111114_0%,#16180F_100%)] md:grid-cols-[1.2fr_1fr]">
      <div class="order-2 flex flex-col justify-center gap-4 p-7 md:order-1 md:p-14">
        <span class="text-[13px] font-bold tracking-[.08em] text-acc">TRADE-IN</span>
        <h2 id="trade-h" class="m-0 font-display text-[34px] font-semibold leading-[1.02] tracking-[-0.045em] md:text-5xl">Your old phone is worth more than a drawer.</h2>
        <p class="m-0 max-w-[460px] text-base leading-relaxed text-mut">Get credit toward anything on Ondo. We check it, wipe it and recycle what can't be reused.</p>
        <a routerLink="/help" fragment="trade-in" class="btn btn-primary self-start">Check my phone <ui-icon name="arrow" [size]="16" /></a>
      </div>
      <div class="zoom relative order-1 min-h-[300px] overflow-hidden md:order-2 md:min-h-[420px]">
        <img class="photo zoomimg object-[50%_35%]" [src]="img('trade-in')" alt="Hand holding an old smartphone" loading="lazy" />
        <span aria-hidden="true" class="absolute inset-0 hidden bg-[linear-gradient(90deg,#131411_0%,rgba(19,20,17,.6)_22%,rgba(19,20,17,0)_50%)] md:block"></span>
      </div>
    </section>
  </main></ui-reveal>`,
})
export class HomePage {
  protected img = IMG;
  protected stats = [['40 h', 'Battery'], ['−38 dB', 'Noise cut'], ['250 g', 'Weight']];
  protected hotspots = [{ x: '69%', y: '16%', label: 'Aluminium band' }, { x: '58%', y: '60%', label: 'Memory-foam cushions' }, { x: '80%', y: '44%', label: 'Fold-flat hinge' }];
  protected trust = [['Free delivery over $50', 'truck'], ['2-year warranty', 'shield'], ['30-day returns', 'refresh'], ['Ships from Tbilisi', 'pin'], ['Secure checkout', 'lock'], ['Trade in your old phone', 'gift']];
  protected trust2 = [...this.trust, ...this.trust];
  protected tiles = [
    { ...CATEGORIES[0], sub: 'Headphones, earbuds, speakers' },
    { ...CATEGORIES[1], sub: 'Flagships and trade-ins' },
    { ...CATEGORIES[2], sub: 'Watches and trackers' },
    { ...CATEGORIES[4], sub: 'Dev boards, sensors, kits' },
  ];
  protected landed = ['studio-x1', 'orbit-speaker', 'pulse-watch', 'nano-board'].map((id) => product(id)!);
  // every photo above the fold and in the grids: decoded first, then revealed together
  protected urls = [IMG('hero'), IMG('teardown'), IMG('x1-cushion'), IMG('life-commute'), IMG('trade-in'), ...CATEGORIES.map((c) => c.image), ...this.landed.map((p) => p.image)];
}
