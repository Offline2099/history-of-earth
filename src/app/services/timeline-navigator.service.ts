import { ViewportScroller } from '@angular/common';
import {
  Service,
  Injector,
  inject,
  runInInjectionContext,
  afterNextRender,
  DOCUMENT
} from '@angular/core';
import { TimelineBlock } from '../types/timeline-block.interface';
import { TimelineStateService } from './timeline-state.service';

/**
 * Moves the user through the timeline: scrolls to a division, opening everything
 * above it, and preloads the images of a group of divisions.
 */
@Service()
export class TimelineNavigatorService {

  private injector = inject(Injector);
  private document = inject(DOCUMENT);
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
        this.scrollToBlock(block);
        this.keepBlockInPlace(block);
      });
    });
  }

  private scrollToBlock(block: TimelineBlock): void {
    this.scroller.scrollToAnchor(block.id);
  }

  /**
   * The page is still filling up when the first jump happens: the descriptions
   * are fetched and the images arrive after the first paint and change the height
   * of everything above the division, which moves it. Keep scrolling to the
   * division while the page grows, and let go as soon as it has settled.
   */
  private keepBlockInPlace(block: TimelineBlock): void {
    const view = this.document.defaultView;
    if (!view) return;
    let height = -1;
    let stable = 0;
    const stop = () => {
      observer.disconnect();
      view.clearTimeout(timeout);
      view.removeEventListener('wheel', stop);
      view.removeEventListener('touchstart', stop);
      view.removeEventListener('keydown', stop);
    };
    const observer = new ResizeObserver(() => {
      const current = this.document.documentElement.scrollHeight;
      if (current === height) {
        if (++stable >= 3) stop();
        return;
      }
      height = current;
      stable = 0;
      this.scrollToBlock(block);
    });
    observer.observe(this.document.documentElement);
    const timeout = view.setTimeout(stop, 5000);
    view.addEventListener('wheel', stop, { once: true });
    view.addEventListener('touchstart', stop, { once: true });
    view.addEventListener('keydown', stop, { once: true });
  }

  preloadImages(group: TimelineBlock[]): void {
    const imageURLs = group
      .filter(block => block.hasImage)
      .map(block => `img/divisions/${block.typeId}/${block.id}.webp`);
    const preload = (array: string[], index = 0) => {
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
