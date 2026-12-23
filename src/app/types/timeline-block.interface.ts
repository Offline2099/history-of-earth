import { TimelineDirection } from '../constants/timeline-structure/timeline-direction.enum';
import { TimelineDivisionBase } from './timeline-division-base.interface';

export interface TimelineBlock extends TimelineDivisionBase {
  id: string;
  typeId: string;
  typeName: string;
  boundary: {
    start: string;
    end: string;
  };
  duration: Record<TimelineDirection, string[]>;
  hasImage: boolean;
  parent: TimelineBlock | null;
  subBlocks: TimelineBlock[];
}
