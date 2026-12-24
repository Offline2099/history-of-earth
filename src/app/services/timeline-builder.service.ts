import { Service } from '@angular/core';
import { TimelineDirection } from '../constants/timeline-structure/timeline-direction.enum';
import { TIMELINE } from '../constants/timeline-data/timeline';
import { HAS_NO_IMAGE } from '../constants/timeline-data/has-no-image';
import { DivisionType } from '../constants/timeline-structure/division-type.enum';
import { DIVISION_TYPE_NAME } from '../constants/timeline-structure/division-type-name';
import { TimelineDivision } from '../types/timeline-division.interface';
import { TimelineBlock } from '../types/timeline-block.interface';

const CENOZOIC_ID = 'cenozoic';
const HOLOCENE_NAME = 'Holocene';

/**
 * Builds the timeline tree and formats the text shown on it. No DOM and no state:
 * every method is a function of the tree it is given.
 */
@Service()
export class TimelineBuilderService {

  private readonly timeline = this.constructTimelineBlocks(null, TIMELINE);

  build(): TimelineBlock[] {
    return this.timeline;
  }

  groupType(group: TimelineBlock[]): DivisionType | null {
    if (!group.length) return null;
    const firstType = group[0].type;
    return group.some(block => block.type !== firstType) ? null : firstType;
  }

  timelineBlockById(id: string): TimelineBlock | undefined {
    const search = (blocks: TimelineBlock[]): TimelineBlock | undefined => {
      for (const block of blocks) {
        if (block.id === id) return block;
        const found = search(block.subBlocks);
        if (found) return found;
      }
      return undefined;
    };
    return search(this.timeline);
  }

  /**
   * The ancestors of a block, from the root eon down to its direct parent.
   *
   * Derived on demand from the parent link, so a block never has to carry a copy
   * of its own ancestry.
   */
  ancestors(block: TimelineBlock): TimelineBlock[] {
    const ancestors: TimelineBlock[] = [];
    let current = block.parent;
    while (current) {
      ancestors.unshift(current);
      current = current.parent;
    }
    return ancestors;
  }

  timelineBlockByTime(time: number, group?: TimelineBlock[]): TimelineBlock | undefined {
    const blocks = group || this.timeline;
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
    parent: TimelineBlock | null,
    divisions: TimelineDivision[]
  ): TimelineBlock[] {
    return divisions.map(division => {
      // The data keeps the precise boundary values; only what is shown is rounded.
      const decimals = this.boundaryDecimals(division, parent);
      const block: TimelineBlock = {
        type: division.type,
        name: division.name,
        start: division.start,
        end: division.end,
        id: division.name.toLowerCase(),
        typeId: DIVISION_TYPE_NAME[division.type].toLowerCase(),
        typeName: DIVISION_TYPE_NAME[division.type],
        boundary: {
          start: this.boundaryText(division.start, decimals),
          end: this.boundaryText(division.end, decimals)
        },
        duration: this.divisionDuration(division, decimals),
        hasImage: !HAS_NO_IMAGE.includes(division),
        parent,
        subBlocks: []
      };
      block.subBlocks = this.constructTimelineBlocks(block, division.subdivisions);
      return block;
    });
  }

  // How many decimals a boundary is shown with. Eons and eras use whole Ma, periods
  // before the Cenozoic one, divisions inside the Cenozoic two. The Holocene is the
  // single exception and keeps its full value.
  private boundaryDecimals(
    division: TimelineDivision,
    parent: TimelineBlock | null
  ): number | null {
    if (division.type === DivisionType.eon || division.type === DivisionType.era) return 0;
    if (division.name === HOLOCENE_NAME) return null;
    return this.isInsideCenozoic(parent) ? 2 : 1;
  }

  private isInsideCenozoic(parent: TimelineBlock | null): boolean {
    let current = parent;
    while (current) {
      if (current.id === CENOZOIC_ID) return true;
      current = current.parent;
    }
    return false;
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

}
