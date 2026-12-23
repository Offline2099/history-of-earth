import { DivisionType } from '../timeline-structure/division-type.enum';
import { TimelineDivision } from '../../types/timeline-division.interface';

export const Paleocene: TimelineDivision = {
  type: DivisionType.epoch,
  name: 'Paleocene',
  start: 66,
  end: 56,
  subdivisions: []
};

export const Eocene: TimelineDivision = {
  type: DivisionType.epoch,
  name: 'Eocene',
  start: Paleocene.end,
  end: 33.9,
  subdivisions: []
};

export const Oligocene: TimelineDivision = {
  type: DivisionType.epoch,
  name: 'Oligocene',
  start: Eocene.end,
  end: 23.04,
  subdivisions: []
};

export const Miocene: TimelineDivision = {
  type: DivisionType.epoch,
  name: 'Miocene',
  start: Oligocene.end,
  end: 5.333,
  subdivisions: []
};

export const Pliocene: TimelineDivision = {
  type: DivisionType.epoch,
  name: 'Pliocene',
  start: Miocene.end,
  end: 2.58,
  subdivisions: []
};

export const Pleistocene: TimelineDivision = {
  type: DivisionType.epoch,
  name: 'Pleistocene',
  start: Pliocene.end,
  end: 0.0117,
  subdivisions: []
};

export const Holocene: TimelineDivision = {
  type: DivisionType.epoch,
  name: 'Holocene',
  start: Pleistocene.end,
  end: 0,
  subdivisions: []
};
