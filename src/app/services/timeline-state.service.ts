import { Service, computed, signal } from '@angular/core';
import { DivisionType } from '../constants/timeline-structure/division-type.enum';
import { TimelineBlock } from '../types/timeline-block.interface';

/**
 * Which divisions are collapsed. One state for the whole app, so the timeline and
 * the side panel always agree on what is open.
 */
@Service()
export class TimelineStateService {

  private readonly state = signal<Record<string, boolean>>({});

  readonly isCollapsed = computed(() => this.state());

  initialize(blocks: TimelineBlock[]): void {
    this.state.set(this.constructCollapseState(blocks));
  }

  setCollapsed(id: string, value: boolean): void {
    this.state.update(state => ({ ...state, [id]: value }));
  }

  toggle(id: string): void {
    this.setCollapsed(id, !this.state()[id]);
  }

  private constructCollapseState(blocks: TimelineBlock[]): Record<string, boolean> {
    const state: Record<string, boolean> = {};
    blocks.forEach(block => {
      state[block.id] = block.type !== DivisionType.eon;
      Object.assign(state, this.constructCollapseState(block.subBlocks));
    });
    return state;
  }

}
