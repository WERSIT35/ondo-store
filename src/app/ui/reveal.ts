import { ChangeDetectionStrategy, Component, effect, inject, input, signal, untracked } from '@angular/core';
import { Network } from '../data/store';
import { preloadAll } from '../data/boot';

/**
 * Holds a page's photos back until every one is decoded (plus the simulated network time),
 * then fades the whole page in at once. A shimmer shows over the page only if that takes
 * longer than 300 ms, so fast loads never flash.
 */
@Component({
  selector: 'ui-reveal',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
  <div class="relative">
    @if (!ready() && delayed()) {
      <div aria-hidden="true" class="skel pointer-events-none absolute inset-0 z-[1] rounded-[28px]"></div>
    }
    <div class="transition-[opacity,visibility] duration-[450ms] ease-out"
         [class.opacity-0]="!ready()"
         [class.invisible]="!ready()"
         [attr.aria-busy]="!ready()">
      <ng-content />
    </div>
  </div>`,
})
export class Reveal {
  readonly urls = input<string[]>([]);
  private readonly net = inject(Network);
  readonly ready = signal(false);
  readonly delayed = signal(false);

  constructor() {
    effect((onCleanup) => {
      const urls = this.urls();
      let live = true;
      this.ready.set(false);
      this.delayed.set(false);
      const timer = setTimeout(() => { if (live) this.delayed.set(true); }, 300);
      // untracked: changing the speed toggle must not re-run the reveal by itself
      const wait = untracked(() => this.net.request());
      Promise.all([preloadAll(urls), wait]).then(() => { if (live) this.ready.set(true); });
      onCleanup(() => { live = false; clearTimeout(timer); });
    });
  }
}
