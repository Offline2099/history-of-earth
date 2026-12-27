import { DivisionType } from '../timeline-structure/division-type.enum';
import * as Period from './periods';
import { TimelineDivision } from '../../types/timeline-division.interface';

export const Eoarchean: TimelineDivision = {
  type: DivisionType.era,
  name: 'Eoarchean',
  start: 4031,
  end: 3600,
  subdivisions: []
};

export const Paleoarchean: TimelineDivision = {
  type: DivisionType.era,
  name: 'Paleoarchean',
  start: Eoarchean.end,
  end: 3200,
  subdivisions: []
};

export const Mesoarchean: TimelineDivision = {
  type: DivisionType.era,
  name: 'Mesoarchean',
  start: Paleoarchean.end,
  end: 2800,
  subdivisions: []
};

export const Neoarchean: TimelineDivision = {
  type: DivisionType.era,
  name: 'Neoarchean',
  start: Mesoarchean.end,
  end: 2500,
  subdivisions: []
};

export const Paleoproterozoic: TimelineDivision = {
  type: DivisionType.era,
  name: 'Paleoproterozoic',
  start: Neoarchean.end,
  end: 1600,
  subdivisions: [Period.Siderian, Period.Rhyacian, Period.Orosirian, Period.Statherian]
};

export const Mesoproterozoic: TimelineDivision = {
  type: DivisionType.era,
  name: 'Mesoproterozoic',
  start: Paleoproterozoic.end,
  end: 1000,
  subdivisions: [Period.Calymmian, Period.Ectasian, Period.Stenian]
};

export const Neoproterozoic: TimelineDivision = {
  type: DivisionType.era,
  name: 'Neoproterozoic',
  start: Mesoproterozoic.end,
  end: 538.8,
  subdivisions: [Period.Tonian, Period.Cryogenian, Period.Ediacaran]
};

export const Paleozoic: TimelineDivision = {
  type: DivisionType.era,
  name: 'Paleozoic',
  start: Neoproterozoic.end,
  end: 251.902,
  subdivisions: [
    Period.Cambrian,
    Period.Ordovician,
    Period.Silurian,
    Period.Devonian,
    Period.Carboniferous,
    Period.Permian
  ]
};

export const Mesozoic: TimelineDivision = {
  type: DivisionType.era,
  name: 'Mesozoic',
  start: Paleozoic.end,
  end: 66,
  subdivisions: [Period.Triassic, Period.Jurassic, Period.Cretaceous]
};

export const Cenozoic: TimelineDivision = {
  type: DivisionType.era,
  name: 'Cenozoic',
  start: Mesozoic.end,
  end: 0,
  subdivisions: [Period.Paleogene, Period.Neogene, Period.Quaternary]
};
