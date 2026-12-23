import { Component, Signal, inject, input } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { switchMap, of } from 'rxjs';
import { TimelineDirection } from '../../../constants/timeline-structure/timeline-direction.enum';
import { DivisionType } from '../../../constants/timeline-structure/division-type.enum';
import { TimelineBlock } from '../../../types/timeline-block.interface';
import { getAncestors } from '../../../helpers/timeline-block.helper';
import { DescriptionList } from '../../../types/description.types';
import { DescriptionComponent } from '../03-description/description.component';
import { TimeScaleComponent } from '../04-time-scale/time-scale.component';
import { TimelineBuilderService } from '../../../services/timeline-builder.service';
import { TimelineNavigatorService } from '../../../services/timeline-navigator.service';
import { TimelineStateService } from '../../../services/timeline-state.service';
import { DescriptionService } from '../../../services/description.service';
import { ScreenService } from '../../../services/screen.service';

@Component({
  selector: 'app-division-group',
  host: { '[class.reversed]': 'this.direction() === Direction.inverse' },
  imports: [NgTemplateOutlet, TimeScaleComponent, DescriptionComponent],
  templateUrl: './division-group.component.html',
  styleUrl: './division-group.component.scss'
})
export class DivisionGroupComponent {

  readonly Direction = TimelineDirection;
  readonly DivisionType = DivisionType;

  private timelineBuilder = inject(TimelineBuilderService);
  private timelineNavigator = inject(TimelineNavigatorService);
  private timelineState = inject(TimelineStateService);
  private descriptionService = inject(DescriptionService);
  private screenService = inject(ScreenService);

  group = input.required<TimelineBlock[]>();
  direction = input.required<TimelineDirection>();

  isCollapsed = this.timelineState.isCollapsed;
  descriptions = this.getDescriptions(this.group);

  isDesktop = this.screenService.isDesktop;
  isMobile = this.screenService.isMobile;

  ngAfterViewInit(): void {
    this.timelineNavigator.preloadImages(this.group());
  }

  getDescriptions(group: Signal<TimelineBlock[]>): Signal<DescriptionList | null> {
    return toSignal(
      toObservable(group).pipe(
        switchMap(group => {
          const type = this.timelineBuilder.groupType(group);
          return type ? this.descriptionService.getDescriptions(type) : of(null);
        })
      ),
      { initialValue: null }
    );
  }

  toggleBlock(id: string): void {
    this.timelineState.toggle(id);
  }

  toggleLabel(block: TimelineBlock): string {
    const action = this.isCollapsed()[block.id] ? 'Expand' : 'Collapse';
    return `${action} ${block.name} ${block.typeName}`;
  }

  jumpLabel(block: TimelineBlock): string {
    return `Jump to ${block.name} ${block.typeName}`;
  }

  ancestors(block: TimelineBlock): TimelineBlock[] {
    return getAncestors(block);
  }

  navigateToBlock(block: TimelineBlock): void {
    this.timelineNavigator.navigateToTimelineBlock(block);
  }

}
