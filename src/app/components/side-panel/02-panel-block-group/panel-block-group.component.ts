import { Component, inject, input, model, linkedSignal } from '@angular/core';
import { NgClass } from '@angular/common';
import { TimelineDirection } from '../../../constants/timeline-structure/timeline-direction.enum';
import { DivisionType } from '../../../constants/timeline-structure/division-type.enum';
import { TimelineBlock } from '../../../types/timeline-block.interface';
import { TimelineService } from '../../../services/timeline.service';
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

  private timelineService = inject(TimelineService);
  private descriptionService = inject(DescriptionService);
  private screenService = inject(ScreenService);

  group = input.required<TimelineBlock[]>();
  direction = input.required<TimelineDirection>();
  isPanelOpen = model.required<boolean>();

  isMobile = this.screenService.isMobile;
  isCollapsed = linkedSignal(() => this.constructCollapseState(this.group()));

  ngAfterViewInit(): void {
    this.preloadContent(this.group());
  }

  constructCollapseState(group: TimelineBlock[]): Record<string, boolean> {
    return group.reduce((acc, block) => {
      acc[block.id] = block.type !== DivisionType.eon;
      return acc;
    }, {} as Record<string, boolean>);
  }

  toggleBlock(id: string): void {
    this.isCollapsed.update(state => ({ ...state, [id]: !state[id] }));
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
    this.timelineService.navigateToTimelineBlock(block);
  }

  preloadContent(group: TimelineBlock[]): void {
    const groupType = this.timelineService.groupType(group);
    if (!groupType) return;
    this.descriptionService.getDescriptions(groupType);
    this.timelineService.preloadImages(group);
  }

}
