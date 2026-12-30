import { Injectable, inject, signal } from '@angular/core';
import { IMG } from './catalog';
import { Network, wait } from './store';

/** Decode each photo once and cache the promise, so a grid can reveal all at the same time. */
const decoded = new Map<string, Promise<void>>();
export function preloadImage(src: string): Promise<void> {
  if (!src) return Promise.resolve();
  let p = decoded.get(src);
  if (!p) {
    p = new Promise<void>((resolve) => {
      const img = new Image();
      img.decoding = 'async';
      img.onload = () => resolve();
      img.onerror = () => resolve(); // a broken photo must never block the page
      img.src = src;
    });
    decoded.set(src, p);
  }
  return p;
}
export const preloadAll = (srcs: string[]) => Promise.all(srcs.map(preloadImage)).then(() => undefined);

const BOOTED = 'ondo.booted';
function seenBefore(): boolean {
  try { return localStorage.getItem(BOOTED) === '1'; } catch { return false; }
}
function markBooted() {
  try { localStorage.setItem(BOOTED, '1'); } catch { /* storage can be off */ }
}

/**
 * First-open splash. Shows once per device, never on Fast, and never longer than 1.2 s.
 * It ends early only when the hero photo is decoded and at least 500 ms have passed.
 */
@Injectable({ providedIn: 'root' })
export class Boot {
  private readonly net = inject(Network);
  readonly splashDone = signal(false);
  readonly splashGone = signal(false);

  constructor() {
    const hero = preloadImage(IMG('hero'));
    if (seenBefore() || this.net.speed() === 'fast') {
      this.finish();
      return;
    }
    Promise.race([Promise.all([hero, wait(500)]), wait(1200)]).then(() => {
      markBooted();
      this.finish();
    });
  }

  private finish() {
    this.splashDone.set(true);
    setTimeout(() => this.splashGone.set(true), 550);
  }
}
