import { ChangeDetectionStrategy, Component, computed } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Footer, Header, TabBar, Toast, currentUrl } from './ui/chrome';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, Header, Footer, TabBar, Toast],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <a href="#main" class="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-acc focus:px-4 focus:py-2 focus:text-acci" (click)="skip($event)">Skip to content</a>
    @if (!checkout()) { <ui-header /> }
    <div id="main" tabindex="-1" class="outline-none"><router-outlet /></div>
    @if (!checkout()) { <ui-footer /> }
    @if (!checkout() && !productPage()) { <ui-tabbar /> }
    <ui-toast />
  `,
})
export class App {
  private url = currentUrl();
  protected checkout = computed(() => this.url().startsWith('/checkout'));
  protected productPage = computed(() => this.url().startsWith('/p/'));
  skip(e: Event) { e.preventDefault(); document.getElementById('main')?.focus(); }
}
