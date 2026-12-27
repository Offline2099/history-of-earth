import { BreakpointObserver } from '@angular/cdk/layout';
import { Service, Signal, inject, computed } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';
import { BREAKPOINTS } from '../constants/screen/breakpoints';
import { Screen } from '../constants/screen/screen.enum';

@Service()
export class ScreenService {

  private observer = inject(BreakpointObserver);

  isMobile = this.observe(BREAKPOINTS[Screen.mobile]);
  isTablet = this.observe(BREAKPOINTS[Screen.tablet]);
  isDesktop = computed(() => !this.isMobile() && !this.isTablet());

  private observe(feature: string): Signal<boolean> {
    return toSignal(
      this.observer.observe(feature).pipe(map(state => state.matches)),
      { requireSync: true }
    );
  }

}
