import { TimelineBlock } from '../types/timeline-block.interface';

/**
 * The ancestors of a block, from the root eon down to its direct parent.
 *
 * Derived on demand from the parent link, so a block never has to carry a copy
 * of its own ancestry.
 */
export function getAncestors(block: TimelineBlock): TimelineBlock[] {
  const ancestors: TimelineBlock[] = [];
  let current = block.parent;
  while (current) {
    ancestors.unshift(current);
    current = current.parent;
  }
  return ancestors;
}
