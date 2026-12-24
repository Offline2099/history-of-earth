import { Component, inject, signal } from '@angular/core';
import { NgClass } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { TimelineDirection } from '../../../constants/timeline-structure/timeline-direction.enum';
import { DivisionGroupComponent } from '../02-division-group/division-group.component';
import { TimeScaleComponent } from '../04-time-scale/time-scale.component';
import { ScreenService } from '../../../services/screen.service';
import { TimelineBuilderService } from '../../../services/timeline-builder.service';
import { TimelineNavigatorService } from '../../../services/timeline-navigator.service';
import { TimelineStateService } from '../../../services/timeline-state.service';

const DIRECTION_BUTTONS = [
  {
    id: TimelineDirection.chronological,
    text: 'Chronological'
  },
  {
    id: TimelineDirection.inverse,
    text: 'Inverse'
  }
];

@Component({
  selector: 'app-timeline',
  imports: [NgClass, TimeScaleComponent, DivisionGroupComponent],
  templateUrl: './timeline.component.html',
  styleUrl: './timeline.component.scss'
})
export class TimelineComponent {

  readonly DIRECTION_BUTTONS = DIRECTION_BUTTONS;

  private screenService = inject(ScreenService);
  private timelineBuilder = inject(TimelineBuilderService);
  private timelineNavigator = inject(TimelineNavigatorService);
  private timelineState = inject(TimelineStateService);
  private route = inject(ActivatedRoute);

  timeline = this.timelineBuilder.build();
  direction = this.timelineState.direction;

  isDesktop = this.screenService.isDesktop;
  isAnimated = signal(true);
  frameId: number | null = null;

  constructor() {
    // A fragment in the address bar is a link to a division: it opens and
    // scrolls to it, exactly like the quick navigation panel does.
    this.route.fragment.subscribe(fragment => this.jumpTo(fragment));
  }

  isInverse(): boolean {
    return this.direction() === TimelineDirection.inverse;
  }

  setDirection(direction: TimelineDirection): void {
    if (this.direction() === direction) return;
    if (this.frameId !== null) cancelAnimationFrame(this.frameId);
    this.isAnimated.set(false);
    this.frameId = requestAnimationFrame(() => {
      this.direction.set(direction);
      this.isAnimated.set(true);
      this.frameId = null;
    });
  }

  private jumpTo(fragment: string | null): void {
    if (!fragment) return;
    const block = this.timelineBuilder.timelineBlockById(fragment);
    if (!block) return;
    this.timelineNavigator.navigateToTimelineBlock(block);
  }

}
