import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Boot } from '../data/boot';

/** First-open loading scene: lime pulse, wordmark and a progress bar. Fades out, then leaves the DOM. */
@Component({
  selector: 'ui-splash',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
  @if (!boot.splashGone()) {
    <div aria-hidden="true"
         class="fixed inset-0 z-[80] grid place-items-center bg-ink transition-opacity duration-500 ease-out"
         [class.opacity-0]="boot.splashDone()"
         [class.pointer-events-none]="boot.splashDone()">
      <div class="flex flex-col items-center gap-7">
        <div class="flex items-center gap-3 font-display text-5xl font-semibold tracking-[-0.03em]">
          <span class="dot-pulse h-3.5 w-3.5 rounded-full bg-acc shadow-[0_0_24px_rgba(198,255,61,.6)]"></span>Ondo
        </div>
        <div class="h-1 w-64 overflow-hidden rounded-full bg-line">
          <span class="bar-fill block h-full rounded-full bg-acc"></span>
        </div>
        <p class="m-0 text-sm text-dim">Loading the store</p>
      </div>
    </div>
  }`,
})
export class Splash {
  protected readonly boot = inject(Boot);
}
