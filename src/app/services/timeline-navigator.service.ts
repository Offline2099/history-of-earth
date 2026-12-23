import { 
  Service, Injector, inject, runInInjectionContext, afterNextRender
} from '@angular/core';
import { ViewportScroller } from '@angular/common';
import { TimelineBlock } from '../types/timeline-block.interface';
import { TimelineStateService } from './timeline-state.service';

/**
 * Moves the user through the timeline: scrolls to a division, opening everything
 * above it, and preloads the images of a group of divisions.
 */
@Service()
export class TimelineNavigatorService {

  private injector = inject(Injector);
  private scroller = inject(ViewportScroller);
  private timelineState = inject(TimelineStateService);

  navigateToTimelineBlock(block: TimelineBlock): void {
    // Open the target and every division above it, so that it is on screen.
    let ancestor = block.parent;
    while (ancestor) {
      this.timelineState.setCollapsed(ancestor.id, false);
      ancestor = ancestor.parent;
    }
    this.timelineState.setCollapsed(block.id, false);
    runInInjectionContext(this.injector, () => {
      afterNextRender(() => {
        this.scroller.scrollToAnchor(block.id);
      });
    });
  }

  preloadImages(group: TimelineBlock[]): void {
    const imageURLs = group
      .filter(block => block.hasImage)
      .map(block => `img/divisions/${block.typeId}/${block.id}.webp`);
    const preload = (array: string[], index: number = 0) => {
      if (index >= array.length) return;
      const img = new Image();
      img.src = array[index];
      img.onload = () => {
        preload(array, index + 1);
      };
      img.onerror = () => {
        preload(array, index + 1);
      };
    };
    preload(imageURLs);
  }

}
