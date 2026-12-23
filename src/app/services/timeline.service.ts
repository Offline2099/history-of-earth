import { 
  Service, Signal, signal, inject, Injector, runInInjectionContext, afterNextRender
} from '@angular/core';
import { ViewportScroller } from '@angular/common';
import { TimelineDirection } from '../constants/timeline-structure/timeline-direction.enum';
import { TIMELINE } from '../constants/timeline-data/timeline';
import { HAS_NO_IMAGE } from '../constants/timeline-data/has-no-image';
import { DivisionType } from '../constants/timeline-structure/division-type.enum';
import { DIVISION_TYPE_NAME } from '../constants/timeline-structure/division-type-name';
import { TimelineDivision } from '../types/timeline-division.interface';
import { TimelineBlock } from '../types/timeline-block.interface';

const CENOZOIC_ID = 'cenozoic';
const HOLOCENE_NAME = 'Holocene';

@Service()
export class TimelineService {

  private injector = inject(Injector);
  private scroller = inject(ViewportScroller);

  private timeline = this.constructTimelineBlocks([], TIMELINE);
  private isCollapsed = signal(this.constructCollapseState(this.timeline));

  getTimeline(): TimelineBlock[] {
    return this.timeline;
  }

  getCollapseState(): Signal<Record<string, boolean>> {
    return this.isCollapsed;
  }

  setCollapseState(id: string, value: boolean): void {
    this.isCollapsed.update(state => ({ ...state, [id]: value }));
  }

  navigateToTimelineBlock(block: TimelineBlock): void {
    block.ancestors.forEach(ancestor => this.setCollapseState(ancestor.id, false));
    this.setCollapseState(block.id, false);
    runInInjectionContext(this.injector, () => {
      afterNextRender(() => {
        this.scroller.scrollToAnchor(block.id);
      });
    });
  }

  groupType(group: TimelineBlock[]): DivisionType | null {
    if (!group.length) return null;
    const firstType = group[0].type;
    return group.some(block => block.type !== firstType) ? null : firstType;
  }

  preloadImages(group: TimelineBlock[]): void {
    const imageURLs = group
      .filter(block => block.hasImage)
      .map(block => `img/divisions/${block.typeId}/${block.id}.webp`);
    const preload = (array: string[], index: number = 0) => {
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

  timelineBlockByTime(time: number, group?: TimelineBlock[]): TimelineBlock | undefined {
    const blocks = group || this.getTimeline();
    // A division spans the closed interval [end, start] in "years ago" space, so the
    // present (0 Ma) belongs to the youngest division. When a time falls exactly
    // on a boundary the younger division owns it, and divisions are ordered from
    // oldest to youngest - hence the last matching block wins.
    let block: TimelineBlock | undefined;
    for (const candidate of blocks) {
      if (candidate.end <= time && time <= candidate.start) block = candidate;
    }
    if (!block || !block.subBlocks.length) return block;
    return this.timelineBlockByTime(time, block.subBlocks);
  }

  private constructTimelineBlocks(
    ancestors: TimelineBlock[],
    divisions: TimelineDivision[]
  ): TimelineBlock[] {
    return divisions.map(division => {
      // The data keeps the precise boundary values; only what is shown is rounded.
      const decimals = this.boundaryDecimals(division, ancestors);
      const block: TimelineBlock = {
        ...division,
        id: division.name.toLowerCase(),
        typeId: DIVISION_TYPE_NAME[division.type].toLowerCase(),
        typeName: DIVISION_TYPE_NAME[division.type],
        boundary: {
          start: this.boundaryText(division.start, decimals),
          end: this.boundaryText(division.end, decimals)
        },
        duration: this.divisionDuration(division, decimals),
        hasImage: !HAS_NO_IMAGE.includes(division),
        ancestors,
        subBlocks: []
      };
      block.subBlocks = this.constructTimelineBlocks(
        [...block.ancestors, block],
        division.subdivisions
      );
      return block;
    });
  }

  // How many decimals a boundary is shown with. Eons and eras use whole Ma, periods
  // before the Cenozoic one, divisions inside the Cenozoic two. The Holocene is the
  // single exception and keeps its full value.
  private boundaryDecimals(
    division: TimelineDivision,
    ancestors: TimelineBlock[]
  ): number | null {
    if (division.type === DivisionType.eon || division.type === DivisionType.era) return 0;
    if (division.name === HOLOCENE_NAME) return null;
    const inCenozoic = ancestors.some(ancestor => ancestor.id === CENOZOIC_ID);
    return inCenozoic ? 2 : 1;
  }

  private roundToDecimals(value: number, decimals: number | null): number {
    if (decimals === null) return value;
    const factor = Math.pow(10, decimals);
    return Math.round(value * factor) / factor;
  }

  private boundaryText(value: number, decimals: number | null): string {
    return value ? `≈ ${this.roundToDecimals(value, decimals)} Million Years Ago` : 'Present Time';
  }

  private divisionDuration(
    division: TimelineDivision,
    decimals: number | null
  ): Record<TimelineDirection, string[]> {
    const start = this.roundToDecimals(division.start, decimals);
    const end = this.roundToDecimals(division.end, decimals);
    return {
      [TimelineDirection.chronological]: [
        start + (end ? ` - ${end}` : ' Million Years Ago -'),
        end > 0 ? 'Million Years Ago' : 'Present Time'
      ],
      [TimelineDirection.inverse]: [
        end > 0 ? `${end} - ${start}` : 'Present Time -',
        end > 0 ? 'Million Years Ago' : `${start} Million Years Ago`
      ]
    };
  }

  private constructCollapseState(
    blocks: TimelineBlock[],
    initial?: Record<string, boolean>
  ): Record<string, boolean> {
    const state = initial || {};
    blocks.forEach(block => {
      state[block.id] = block.type !== DivisionType.eon;
      this.constructCollapseState(block.subBlocks, state);
    });
    return state;
  }

}
