import { Service, computed, inject, signal } from '@angular/core';
import { DivisionType } from '../constants/timeline-structure/division-type.enum';
import { TimelineDirection } from '../constants/timeline-structure/timeline-direction.enum';
import { TimelineBlock } from '../types/timeline-block.interface';
import { TimelineBuilderService } from './timeline-builder.service';

/**
 * The state of the timeline: which divisions are collapsed and in which
 * direction the timeline is read. One state for the whole app, so every view
 * agrees on what is open and on which way round it is.
 */
@Service()
export class TimelineStateService {

  private readonly timelineBuilder = inject(TimelineBuilderService);

  private readonly state = signal<Record<string, boolean>>(
    this.constructCollapseState(this.timelineBuilder.build())
  );

  readonly isCollapsed = computed(() => this.state());

  readonly direction = signal<TimelineDirection>(TimelineDirection.chronological);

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
