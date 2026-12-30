import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Product } from '../data/catalog';
import { Saved } from '../data/store';
import { AddButton } from './add-button';
import { Icon } from './icon';

@Component({
  selector: 'ui-product-card',
  imports: [RouterLink, AddButton, Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
  template: `
    @let p = product();
    <article class="lift group relative flex h-full flex-col gap-3 rounded-[24px] border border-line bg-surf p-2.5 transition-colors hover:border-line2 sm:gap-4 sm:p-3">
      <a [routerLink]="['/p', p.id]" class="relative block overflow-hidden rounded-[18px] bg-[#0B0B0C]" [style.aspect-ratio]="compact() ? '1 / 1' : '5 / 4'">
        <img class="photo zoomimg" [src]="p.image" [alt]="p.name" loading="lazy" decoding="async" width="1248" height="832"
          [style.object-position]="p.imagePos || '50% 50%'" [class.opacity-40]="p.soldOut" [class.grayscale]="p.soldOut" />
        @if (p.soldOut) {
          <span class="absolute left-3 top-3 rounded-lg border border-line2 bg-ink/70 px-2.5 py-1 text-[11px] font-bold text-mut">Sold out</span>
        } @else if (p.badge) {
          <span class="absolute left-3 top-3 rounded-lg px-2.5 py-1 text-[11px] font-bold" [class]="p.badge === 'New' ? 'bg-acc text-acci' : 'bg-danger text-ink'">{{ p.badge === 'Sale' && p.was ? '−' + pct(p) + '%' : p.badge }}</span>
        }
      </a>
      <button type="button" class="icon-btn absolute right-5 top-5 !h-9 !w-9 border-white/15 bg-ink/50 backdrop-blur" (click)="saved.toggle(p.id)"
        [attr.aria-pressed]="saved.has(p.id)" [attr.aria-label]="(saved.has(p.id) ? 'Remove ' : 'Save ') + p.name">
        <ui-icon name="heart" [size]="15" [fill]="saved.has(p.id)" [class.text-acc]="saved.has(p.id)" />
      </button>
      <div class="flex flex-1 flex-col gap-1 px-1.5">
        <div class="flex items-start justify-between gap-3">
          <a [routerLink]="['/p', p.id]" class="text-[15px] font-bold leading-snug no-underline hover:underline sm:text-base">{{ p.name }}</a>
          <span class="flex flex-col items-end">
            <span class="font-display text-[17px] font-semibold">\${{ p.price }}</span>
            @if (p.was) { <span class="text-xs text-dim line-through">\${{ p.was }}</span> }
          </span>
        </div>
        <span class="text-[13px] text-mut">{{ p.short }}</span>
      </div>
      <div class="px-0.5 pb-0.5">
        <ui-add [productId]="p.id" [soldOut]="!!p.soldOut" variant="outline" size="sm" [full]="true" />
      </div>
    </article>`,
})
export class ProductCard {
  readonly product = input.required<Product>();
  readonly compact = input(false);
  protected saved = inject(Saved);
  protected pct(p: Product) { return Math.round((1 - p.price / (p.was ?? p.price)) * 100); }
}
