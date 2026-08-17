import { Service, Signal, inject, computed } from '@angular/core';
import { BreakpointObserver } from '@angular/cdk/layout';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';
import { Screen } from '../constants/screen/screen.enum';
import { BREAKPOINTS } from '../constants/screen/breakpoints';

@Service()
export class ScreenService {

  private observer = inject(BreakpointObserver);

  isMobile = this.observe(BREAKPOINTS[Screen.mobile]);
  isTablet = this.observe(BREAKPOINTS[Screen.tablet]);
  isDesktopSmall = this.observe(BREAKPOINTS[Screen.desktopSmall]);
  isDesktopNormal = this.observe(BREAKPOINTS[Screen.desktopNormal]);
  isDesktop = computed(() => !this.isMobile() && !this.isTablet());

  private observe(feature: string): Signal<boolean> {
    return toSignal(
      this.observer.observe(feature).pipe(map(state => state.matches)),
      { requireSync: true }
    );
  }

}
