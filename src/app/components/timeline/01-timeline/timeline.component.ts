import { Component, inject, input, model, signal } from '@angular/core';
import { NgClass } from '@angular/common';
import { TimelineDirection } from '../../../constants/timeline-structure/timeline-direction.enum';
import { TimelineBlock } from '../../../types/timeline-block.interface';
import { DivisionGroupComponent } from '../02-division-group/division-group.component';
import { TimeScaleComponent } from '../04-time-scale/time-scale.component';
import { ScreenService } from '../../../services/screen.service';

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

  timeline = input.required<TimelineBlock[]>();
  direction = model.required<TimelineDirection>();

  isDesktop = this.screenService.isDesktop;
  isAnimated = signal(true);
  frameId: number | null = null;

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

}
