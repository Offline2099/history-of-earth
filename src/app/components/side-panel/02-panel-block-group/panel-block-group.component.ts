import {
  AfterViewInit,
  Component,
  computed,
  inject,
  input,
  model,
  linkedSignal
} from '@angular/core';
import { DivisionType } from '../../../constants/timeline-structure/division-type.enum';
import { TimelineDirection } from '../../../constants/timeline-structure/timeline-direction.enum';
import { TimelineBlock } from '../../../types/timeline-block.interface';
import { DescriptionService } from '../../../services/description.service';
import { ScreenService } from '../../../services/screen.service';
import { TimelineBuilderService } from '../../../services/timeline-builder.service';
import { TimelineLinkService } from '../../../services/timeline-link.service';
import { TimelineNavigatorService } from '../../../services/timeline-navigator.service';

@Component({
  selector: 'app-panel-block-group',
  imports: [],
  templateUrl: './panel-block-group.component.html',
  styleUrl: './panel-block-group.component.scss'
})
export class PanelBlockGroupComponent implements AfterViewInit {

  readonly DivisionType = DivisionType;

  private timelineBuilder = inject(TimelineBuilderService);
  private timelineNavigator = inject(TimelineNavigatorService);
  private timelineLink = inject(TimelineLinkService);
  private descriptionService = inject(DescriptionService);
  private screenService = inject(ScreenService);

  group = input.required<TimelineBlock[]>();
  direction = input.required<TimelineDirection>();
  isPanelOpen = model.required<boolean>();

  isMobile = this.screenService.isMobile;

  // The inverse direction reverses the order of the entries. They are rendered
  // in reverse order instead of reversing the flex direction, so that the stack
  // stays anchored at the top and an expanded entry pushes the entries below it
  // down instead of pushing the entries above it up.
  blocks = computed<TimelineBlock[]>(() => {
    const blocks = this.group();
    return this.direction() === TimelineDirection.inverse ? [...blocks].reverse() : blocks;
  });
  // The panel keeps its own collapse state: opening an entry in the menu must not
  // open the same division on the page. Jumping to an entry is what expands the
  // page - that is handled by the navigator.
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
    // The division goes into the address bar, which jumps to it - the same way
    // as a link that was copied from another browser.
    this.timelineLink.linkToBlock(block);
  }

  preloadContent(group: TimelineBlock[]): void {
    const groupType = this.timelineBuilder.groupType(group);
    if (!groupType) return;
    this.descriptionService.getDescriptions(groupType);
    this.timelineNavigator.preloadImages(group);
  }

}
