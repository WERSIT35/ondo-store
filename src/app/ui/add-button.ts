import { ChangeDetectionStrategy, Component, effect, inject, input, signal, untracked } from '@angular/core';
import { product } from '../data/catalog';
import { Cart, Network, Toasts, wait } from '../data/store';
import { Icon } from './icon';

/** Add to cart: spinner for as long as the request takes, then a green "Added" for 1.7 s. */
@Component({
  selector: 'ui-add',
  imports: [Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { style: 'display: contents' },
  template: `
    <button type="button" class="btn" [class]="cls()" [disabled]="soldOut()" (click)="add($event)"
      [attr.aria-label]="state() === 'idle' ? null : (state() === 'loading' ? 'Adding to cart' : 'Added to cart')" aria-live="polite">
      @switch (state()) {
        @case ('idle') {
          @if (soldOut()) { Sold out } @else { <ui-icon [name]="variant() === 'outline' ? 'plus' : 'bag'" [size]="16" /> {{ label() }} }
        }
        @case ('loading') {
          <svg class="spin" width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="9" stroke="currentColor" stroke-opacity=".25" stroke-width="3"/><path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>
          Adding…
        }
        @case ('done') {
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path class="draw" d="m5 12 5 5 9-10"/></svg>
          Added
        }
      }
    </button>`,
})
export class AddButton {
  readonly productId = input.required<string>();
  readonly finish = input<string | undefined>(undefined);
  readonly qty = input(1);
  readonly label = input('Add to cart');
  readonly variant = input<'primary' | 'outline' | 'light'>('outline');
  readonly size = input<'sm' | 'md' | 'lg'>('md');
  readonly full = input(false);
  readonly soldOut = input(false);

  private cart = inject(Cart);
  private net = inject(Network);
  private toasts = inject(Toasts);
  protected readonly state = signal<'idle' | 'loading' | 'done'>('idle');
  private run = 0;

  constructor() {
    // A new product in the same button (e.g. moving between product pages) starts fresh.
    effect(() => { this.productId(); untracked(() => { this.run++; this.state.set('idle'); }); });
  }

  protected cls() {
    const s = this.state();
    const v = s === 'done' ? 'btn-done' : this.variant() === 'primary' ? 'btn-primary' : this.variant() === 'light' ? 'btn-light' : 'btn-outline';
    return ['btn', v, this.size() === 'lg' ? 'btn-lg' : this.size() === 'sm' ? 'btn-sm' : '', this.full() ? 'w-full' : '', s === 'loading' ? 'cursor-progress' : ''].join(' ');
  }

  async add(e: Event) {
    e.preventDefault();
    e.stopPropagation();
    if (this.state() !== 'idle' || this.soldOut()) return;
    const run = this.run;
    this.state.set('loading');
    await this.net.request();
    if (run !== this.run) return;
    const p = product(this.productId());
    const finish = this.finish() ?? p?.finishes?.[0]?.name;
    this.cart.add(this.productId(), this.qty(), finish);
    this.state.set('done');
    this.toasts.show({ tone: 'ok', title: 'Added to cart', detail: (p?.name ?? '') + (finish ? ' · ' + finish : '') + (this.qty() > 1 ? ' × ' + this.qty() : ''), link: '/cart', linkText: 'View cart' });
    await wait(1700);
    if (run === this.run) this.state.set('idle');
  }
}
