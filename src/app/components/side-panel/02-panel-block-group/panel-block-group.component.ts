import { Component, inject, input, model } from '@angular/core';
import { NgClass } from '@angular/common';
import { TimelineDirection } from '../../../constants/timeline-structure/timeline-direction.enum';
import { DivisionType } from '../../../constants/timeline-structure/division-type.enum';
import { TimelineBlock } from '../../../types/timeline-block.interface';
import { TimelineBuilderService } from '../../../services/timeline-builder.service';
import { TimelineNavigatorService } from '../../../services/timeline-navigator.service';
import { TimelineStateService } from '../../../services/timeline-state.service';
import { DescriptionService } from '../../../services/description.service';
import { ScreenService } from '../../../services/screen.service';

@Component({
  selector: 'app-panel-block-group',
  host: { '[class.reversed]': 'direction() === Direction.inverse' },
  imports: [NgClass],
  templateUrl: './panel-block-group.component.html',
  styleUrl: './panel-block-group.component.scss'
})
export class PanelBlockGroupComponent {

  readonly Direction = TimelineDirection;
  readonly DivisionType = DivisionType;

  private timelineBuilder = inject(TimelineBuilderService);
  private timelineNavigator = inject(TimelineNavigatorService);
  private timelineState = inject(TimelineStateService);
  private descriptionService = inject(DescriptionService);
  private screenService = inject(ScreenService);

  group = input.required<TimelineBlock[]>();
  direction = input.required<TimelineDirection>();
  isPanelOpen = model.required<boolean>();

  isMobile = this.screenService.isMobile;
  isCollapsed = this.timelineState.isCollapsed;

  ngAfterViewInit(): void {
    this.preloadContent(this.group());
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

  navigateToBlock(block: TimelineBlock): void {
    this.isPanelOpen.set(false);
    this.timelineNavigator.navigateToTimelineBlock(block);
  }

  preloadContent(group: TimelineBlock[]): void {
    const groupType = this.timelineBuilder.groupType(group);
    if (!groupType) return;
    this.descriptionService.getDescriptions(groupType);
    this.timelineNavigator.preloadImages(group);
  }

}
