import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Boot } from './data/boot';
import { Footer, Header, TabBar, Toast, currentUrl } from './ui/chrome';
import { Splash } from './ui/splash';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, Header, Footer, TabBar, Toast, Splash],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <a href="#main" class="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-acc focus:px-4 focus:py-2 focus:text-acci" (click)="skip($event)">Skip to content</a>
    @if (!checkout()) { <ui-header /> }
    <div id="main" tabindex="-1" class="outline-none"><router-outlet /></div>
    @if (!checkout()) { <ui-footer /> }
    @if (!checkout() && !productPage()) { <ui-tabbar /> }
    <ui-toast />
    <ui-splash />
  `,
})
export class App {
  // injected here so the first-open splash starts as soon as the app does
  protected readonly boot = inject(Boot);
  private url = currentUrl();
  protected checkout = computed(() => this.url().startsWith('/checkout'));
  protected productPage = computed(() => this.url().startsWith('/p/'));
  skip(e: Event) { e.preventDefault(); document.getElementById('main')?.focus(); }
}
