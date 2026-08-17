import { DivisionType } from '../timeline-structure/division-type.enum.';
import { TimelineDivision } from '../../types/timeline-division.interface';
import * as Epoch from './epochs';

export const Siderian: TimelineDivision = {
  type: DivisionType.period,
  name: 'Siderian',
  start: 2500,
  end: 2300,
  subdivisions: []
};

export const Rhyacian: TimelineDivision = {
  type: DivisionType.period,
  name: 'Rhyacian',
  start: Siderian.end,
  end: 2050,
  subdivisions: []
};

export const Orosirian: TimelineDivision = {
  type: DivisionType.period,
  name: 'Orosirian',
  start: Rhyacian.end,
  end: 1800,
  subdivisions: []
};

export const Statherian: TimelineDivision = {
  type: DivisionType.period,
  name: 'Statherian',
  start: Orosirian.end,
  end: 1600,
  subdivisions: []
};

export const Calymmian: TimelineDivision = {
  type: DivisionType.period,
  name: 'Calymmian',
  start: Statherian.end,
  end: 1400,
  subdivisions: []
};

export const Ectasian: TimelineDivision = {
  type: DivisionType.period,
  name: 'Ectasian',
  start: Calymmian.end,
  end: 1200,
  subdivisions: []
};

export const Stenian: TimelineDivision = {
  type: DivisionType.period,
  name: 'Stenian',
  start: Ectasian.end,
  end: 1000,
  subdivisions: []
};

export const Tonian: TimelineDivision = {
  type: DivisionType.period,
  name: 'Tonian',
  start: Stenian.end,
  end: 720,
  subdivisions: []
};

export const Cryogenian: TimelineDivision = {
  type: DivisionType.period,
  name: 'Cryogenian',
  start: Tonian.end,
  end: 635,
  subdivisions: []
};

export const Ediacaran: TimelineDivision = {
  type: DivisionType.period,
  name: 'Ediacaran',
  start: Cryogenian.end,
  end: 538,
  subdivisions: []
};

export const Cambrian: TimelineDivision = {
  type: DivisionType.period,
  name: 'Cambrian',
  start: Ediacaran.end,
  end: 485,
  subdivisions: []
};

export const Ordovician: TimelineDivision = {
  type: DivisionType.period,
  name: 'Ordovician',
  start: Cambrian.end,
  end: 444,
  subdivisions: []
};

export const Silurian: TimelineDivision = {
  type: DivisionType.period,
  name: 'Silurian',
  start: Ordovician.end,
  end: 419,
  subdivisions: []
};

export const Devonian: TimelineDivision = {
  type: DivisionType.period,
  name: 'Devonian',
  start: Silurian.end,
  end: 359,
  subdivisions: []
};

export const Carboniferous: TimelineDivision = {
  type: DivisionType.period,
  name: 'Carboniferous',
  start: Devonian.end,
  end: 299,
  subdivisions: []
};

export const Permian: TimelineDivision = {
  type: DivisionType.period,
  name: 'Permian',
  start: Carboniferous.end,
  end: 252,
  subdivisions: []
};

export const Triassic: TimelineDivision = {
  type: DivisionType.period,
  name: 'Triassic',
  start: Permian.end,
  end: 201,
  subdivisions: []
};

export const Jurassic: TimelineDivision = {
  type: DivisionType.period,
  name: 'Jurassic',
  start: Triassic.end,
  end: 145,
  subdivisions: []
};

export const Cretaceous: TimelineDivision = {
  type: DivisionType.period,
  name: 'Cretaceous',
  start: Jurassic.end,
  end: 66,
  subdivisions: []
};

export const Paleogene: TimelineDivision = {
  type: DivisionType.period,
  name: 'Paleogene',
  start: Cretaceous.end,
  end: 23,
  subdivisions: [Epoch.Paleocene, Epoch.Eocene, Epoch.Oligocene]
};

export const Neogene: TimelineDivision = {
  type: DivisionType.period,
  name: 'Neogene',
  start: Paleogene.end,
  end: 2.58,
  subdivisions: [Epoch.Miocene, Epoch.Pliocene]
};

export const Quaternary: TimelineDivision = {
  type: DivisionType.period,
  name: 'Quaternary',
  start: Neogene.end,
  end: 0,
  subdivisions: [Epoch.Pleistocene, Epoch.Holocene]
};
