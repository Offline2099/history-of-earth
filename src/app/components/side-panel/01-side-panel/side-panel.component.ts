import { Component, inject, input } from '@angular/core';
import { ViewportScroller } from '@angular/common';
import { TimelineDirection } from '../../../constants/timeline-structure/timeline-direction.enum';
import { TimelineBlock } from '../../../types/timeline-block.interface';
import { PanelBlockGroupComponent } from '../02-panel-block-group/panel-block-group.component';

@Component({
  selector: 'app-side-panel',
  host: { '(window:scroll)': 'onScroll()' },
  imports: [PanelBlockGroupComponent],
  templateUrl: './side-panel.component.html',
  styleUrl: './side-panel.component.scss'
})
export class SidePanelComponent {

  private scroller = inject(ViewportScroller);

  timeline = input.required<TimelineBlock[]>();
  direction = input.required<TimelineDirection>();

  verticalOffset = 0;
  isPanelOpen = false;
  readonly panelId = 'quick-navigation';

  onScroll(): void {
    const [_, y] = this.scroller.getScrollPosition();
    this.verticalOffset = y;
  }

  togglePanel(): void {
    this.isPanelOpen = !this.isPanelOpen;
  }

}
