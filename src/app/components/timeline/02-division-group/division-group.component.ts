import { NgTemplateOutlet } from '@angular/common';
import { AfterViewInit, Component, Signal, computed, inject, input } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { switchMap, of } from 'rxjs';
import { DivisionType } from '../../../constants/timeline-structure/division-type.enum';
import { TimelineDirection } from '../../../constants/timeline-structure/timeline-direction.enum';
import { DescriptionList } from '../../../types/description.types';
import { TimelineBlock } from '../../../types/timeline-block.interface';
import { DescriptionComponent } from '../03-description/description.component';
import { TimeScaleComponent } from '../04-time-scale/time-scale.component';
import { DescriptionService } from '../../../services/description.service';
import { ScreenService } from '../../../services/screen.service';
import { TimelineBuilderService } from '../../../services/timeline-builder.service';
import { TimelineLinkService } from '../../../services/timeline-link.service';
import { TimelineNavigatorService } from '../../../services/timeline-navigator.service';
import { TimelineStateService } from '../../../services/timeline-state.service';

@Component({
  selector: 'app-division-group',
  imports: [NgTemplateOutlet, TimeScaleComponent, DescriptionComponent],
  templateUrl: './division-group.component.html',
  styleUrl: './division-group.component.scss'
})
export class DivisionGroupComponent implements AfterViewInit {

  readonly DivisionType = DivisionType;

  private timelineBuilder = inject(TimelineBuilderService);
  private timelineNavigator = inject(TimelineNavigatorService);
  private timelineLink = inject(TimelineLinkService);
  private timelineState = inject(TimelineStateService);
  private descriptionService = inject(DescriptionService);
  private screenService = inject(ScreenService);

  group = input.required<TimelineBlock[]>();
  direction = input.required<TimelineDirection>();

  isCollapsed = this.timelineState.isCollapsed;
  descriptions = this.getDescriptions(this.group);

  // The inverse direction reverses the order of the divisions. The blocks are
  // rendered in reverse order instead of reversing the flex direction, so that
  // the stack stays anchored at the top: an expanded block then pushes the
  // blocks below it down instead of pushing the blocks above it up.
  blocks = computed<TimelineBlock[]>(() => {
    const blocks = this.group();
    return this.direction() === TimelineDirection.inverse ? [...blocks].reverse() : blocks;
  });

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

  // The boundary markers sit before and after a division. In the inverse
  // direction the divisions are rendered in reverse order, so the boundary
  // above a division is its end and the boundary below it is its start.
  leadingBoundaryText(block: TimelineBlock): string {
    return this.direction() === TimelineDirection.inverse
      ? block.boundary.end
      : block.boundary.start;
  }

  trailingBoundaryText(block: TimelineBlock): string {
    return this.direction() === TimelineDirection.inverse
      ? block.boundary.start
      : block.boundary.end;
  }

  toggleLabel(block: TimelineBlock): string {
    const action = this.isCollapsed()[block.id] ? 'Expand' : 'Collapse';
    return `${action} ${block.name} ${block.typeName}`;
  }

  jumpLabel(block: TimelineBlock): string {
    return `Jump to ${block.name} ${block.typeName}`;
  }

  ancestors(block: TimelineBlock): TimelineBlock[] {
    return this.timelineBuilder.ancestors(block);
  }

  navigateToBlock(block: TimelineBlock): void {
    this.timelineLink.linkToBlock(block);
  }

}
