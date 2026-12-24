import { Component, inject, input } from '@angular/core';
import { ViewportScroller } from '@angular/common';
import { TimelineBlock } from '../../../types/timeline-block.interface';
import { PanelBlockGroupComponent } from '../02-panel-block-group/panel-block-group.component';
import { TimelineStateService } from '../../../services/timeline-state.service';

@Component({
  selector: 'app-side-panel',
  host: { '(window:scroll)': 'onScroll()' },
  imports: [PanelBlockGroupComponent],
  templateUrl: './side-panel.component.html',
  styleUrl: './side-panel.component.scss'
})
export class SidePanelComponent {

  private scroller = inject(ViewportScroller);
  private timelineState = inject(TimelineStateService);

  timeline = input.required<TimelineBlock[]>();
  direction = this.timelineState.direction;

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
