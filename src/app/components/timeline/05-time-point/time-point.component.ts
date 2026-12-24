import {
  Component, Injector, inject, runInInjectionContext, afterNextRender,
  ElementRef, viewChild, signal, input, computed, effect, DOCUMENT
} from '@angular/core';
import { NgStyle } from '@angular/common';
import { TimelineDirection } from '../../../constants/timeline-structure/timeline-direction.enum';
import { TimelineBlock } from '../../../types/timeline-block.interface';
import { getAncestors } from '../../../helpers/timeline-block.helper';
import { DescriptionElement } from '../../../types/description.types';
import { TimeScaleComponent } from '../04-time-scale/time-scale.component';
import { TimelineBuilderService } from '../../../services/timeline-builder.service';
import { ScreenService } from '../../../services/screen.service';
import { TooltipService } from '../../../services/tooltip.service';

@Component({
  selector: '[app-time-point]',
  host: {
    '(mouseenter)': 'onMouseEnter()',
    '(mouseleave)': 'onMouseLeave()',
    '(window:scroll)': 'onScroll()'
  },
  imports: [NgStyle, TimeScaleComponent],
  templateUrl: './time-point.component.html',
  styleUrl: './time-point.component.scss'
})
export class TimePointComponent {

  private injector = inject(Injector);
  private element = inject<ElementRef<HTMLElement>>(ElementRef);
  private document = inject(DOCUMENT);
  private timelineBuilder = inject(TimelineBuilderService);
  private screenService = inject(ScreenService);
  private tooltipService = inject(TooltipService);

  tooltip = viewChild<ElementRef<HTMLElement>>('tooltip');

  direction = input.required<TimelineDirection>();
  point = input.required<DescriptionElement>();

  isDesktop = this.screenService.isDesktop;
  isHovered = signal(false);

  block = computed(() => this.timelineBlockForPoint(this.point()));

  markerStart = computed(() => this.timeMarkerStart(this.point()));
  markerLength = computed(() => this.timeMarkerLength(this.point()));

  isMarkerWithinParent = computed(() =>
    !this.markerSpansOutsideParent(this.block(), this.point())
  );

  constructor() {
    // The tooltip is an overlay, but it is rendered inside the description text,
    // where the stacking context of the timeline content caps its z-index: the
    // neighbouring division is then painted over it. Moving the tooltip into the
    // body puts it into the root stacking context, where it stays on top.
    effect(() => {
      const tooltip = this.tooltip()?.nativeElement;
      if (tooltip && tooltip.parentElement !== this.document.body) {
        this.document.body.appendChild(tooltip);
      }
    });
  }

  clipPaths = computed(() => this.constructClipPaths(this.direction(), this.block()));

  onMouseEnter() {
    if (!this.isDesktop()) return;
    this.isHovered.set(true);
    runInInjectionContext(this.injector, () => {
      afterNextRender(() => {
        this.tooltipService.showTooltip(this.isHovered, this.element, this.tooltip);
      });
    });
  }

  onMouseLeave() {
    if (!this.isDesktop()) return;
    this.isHovered.set(false);
  }

  onScroll() {
    if (!this.isDesktop()) return;
    this.isHovered.set(false);
  }

  timelineBlockForPoint(point: DescriptionElement): TimelineBlock | undefined {
    if (point.start === undefined) return undefined;
    return this.timelineBuilder.timelineBlockByTime(point.start);
  }

  timeMarkerStart(point: DescriptionElement): number | undefined {
    return point.start;
  }

  timeMarkerLength(point: DescriptionElement): number | undefined {
    if (point.end === undefined || point.start === undefined) return undefined
    return point.end - point.start;
  }

  markerSpansOutsideParent(block: TimelineBlock | undefined, point: DescriptionElement): boolean {
    if (!block || point.end === undefined) return true;
    const endBlock = this.timelineBuilder.timelineBlockByTime(point.end);
    if (!endBlock) return false;
    return endBlock.parent !== block.parent;
  }

  constructClipPaths(direction: TimelineDirection, block?: TimelineBlock): Record<string, string> {
    if (!block) return {};
    return getAncestors(block).reduce((acc, block) => {
      acc[block.id] = this.constructClipPath(block, direction);
      return acc;
    }, {} as Record<string, string>);
  }

  ancestors(block: TimelineBlock): TimelineBlock[] {
    return getAncestors(block);
  }

  constructClipPath(block: TimelineBlock, direction: TimelineDirection): string {
    const parent = block.parent;
    const parentStart = parent?.start || this.timelineBuilder.build()[0].start;
    const parentEnd = parent?.end || 0;
    const parentLength = parentStart - parentEnd;
    const start = (parentStart - block.start) / parentLength;
    const end = (parentStart - block.end) / parentLength;
    return direction === TimelineDirection.chronological
      ? `polygon(${100 * start}% 0, ${100 * end}% 0, 100% 100%, 0% 100%)`
      : `polygon(${100 * (1 - end)}% 0, ${100 * (1 - start)}% 0, 100% 100%, 0% 100%)`;
  }

}
