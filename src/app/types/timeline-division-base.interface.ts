import { DivisionType } from '../constants/timeline-structure/division-type.enum.';

export interface TimelineDivisionBase {
  type: DivisionType;
  name: string;
  start: number;
  end: number;
}
