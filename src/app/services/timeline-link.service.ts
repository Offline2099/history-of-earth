import { Service, inject } from '@angular/core';
import { Router } from '@angular/router';
import { TimelineBlock } from '../types/timeline-block.interface';

/**
 * Puts a division into the address bar. The fragment is the only state the
 * router holds: `#jurassic` points at the Jurassic period, and the timeline
 * page reacts to the fragment by jumping to that division - the same way the
 * quick navigation panel does.
 */
@Service()
export class TimelineLinkService {

  private router = inject(Router);

  linkToBlock(block: TimelineBlock): void {
    // The navigation cannot fail for a fragment on the current route, but a rejected
    // promise would show up as an unhandled rejection in the console.
    this.router.navigate([], { fragment: block.id }).catch(() => undefined);
  }

}
