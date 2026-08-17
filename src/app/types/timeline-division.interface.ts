import { TimelineDivisionBase } from './timeline-division-base.interface';

export interface TimelineDivision extends TimelineDivisionBase {
  subdivisions: TimelineDivision[];
}
