import {
  Component, Injector, inject, runInInjectionContext, afterNextRender,
  ElementRef, viewChild, signal, input, computed, effect, DOCUMENT
} from '@angular/core';
import { NgStyle } from '@angular/common';import { TimelineDirection } from '../../../constants/timeline-structure/timeline-direction.enum';
import { TimelineBlock } from '../../../types/timeline-block.interface';
import { getAncestors } from '../../../helpers/timeline-block.helper';
import { DescriptionElement } from '../../../types/description.types';
import { TimeScaleComponent } from '../04-time-scale/time-scale.component';
import { TimelineBuilderService } from '../../../services/timeline-builder.service';
import { ScreenService } from '../../../services/screen.service';
import { TooltipService } from '../../../services/tooltip.service';

// Height of the connector curve in the tooltip, in svg user units.
const CONNECTOR_HEIGHT = 72;

@Component({
  selector: '[app-time-point]',
  host: {
    '(mouseenter)': 'onMouseEnter()',
    '(mouseleave)': 'onMouseLeave()',
    '(window:scroll)': 'onScroll()'
  },
  imports: [TimeScaleComponent],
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

  connectorPaths = computed(() => this.constructConnectorPaths(this.block()));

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

  constructConnectorPaths(block?: TimelineBlock): Record<string, string> {
    if (!block) return {};
    return getAncestors(block).reduce((acc, ancestor) => {
      acc[ancestor.id] = this.constructConnectorPath(ancestor);
      return acc;
    }, {} as Record<string, string>);
  }

  ancestors(block: TimelineBlock): TimelineBlock[] {
    return getAncestors(block);
  }

  /**
   * The connector between two levels of the tooltip: the filled shape that
   * shows which part of the upper level belongs to the division of the lower
   * one. The upper edge spans the division inside its parent, the lower edge
   * the whole width of the parent. Both sides leave their level at a right
   * angle and curve into the next one.
   */
  constructConnectorPath(block: TimelineBlock): string {
    const parent = block.parent;
    const parentStart = parent?.start || this.timelineBuilder.build()[0].start;
    const parentEnd = parent?.end || 0;
    const parentLength = parentStart - parentEnd;
    const start = (parentStart - block.start) / parentLength;
    const end = (parentStart - block.end) / parentLength;
    const inverse = this.direction() === TimelineDirection.inverse;
    const left = inverse ? 100 * (1 - end) : 100 * start;
    const right = inverse ? 100 * (1 - start) : 100 * end;
    const height = CONNECTOR_HEIGHT;
    const control = height / 2;
    return [
      `M ${left} 0`,
      `L ${right} 0`,
      `C ${right} ${control} ${100} ${height - control} ${100} ${height}`,
      `L 0 ${height}`,
      `C 0 ${height - control} ${left} ${control} ${left} 0`,
      'Z'
    ].join(' ');
  }

}
