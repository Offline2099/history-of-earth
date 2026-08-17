import { DivisionType } from './division-type.enum.';

export const DIVISION_TYPE_NAME: Record<DivisionType, string> = {
  [DivisionType.eon]: 'Eon',
  [DivisionType.era]: 'Era',
  [DivisionType.period]: 'Period',
  [DivisionType.epoch]: 'Epoch'
};
