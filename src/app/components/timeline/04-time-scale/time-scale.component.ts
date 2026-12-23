import { Component, inject, input, computed } from '@angular/core';
import { NgStyle } from '@angular/common';
import { TimelineDirection } from '../../../constants/timeline-structure/timeline-direction.enum';
import { TimelineBlock } from '../../../types/timeline-block.interface';
import { TimelineBuilderService } from '../../../services/timeline-builder.service';
import { TimelineNavigatorService } from '../../../services/timeline-navigator.service';

interface Range {
  start: number;
  length: number;
}

interface TickMark {
  position: number;
  elementPosition: string;
  label?: string;
}

interface Scale {
  major: TickMark[];
  minor: TickMark[];
}

type Marker = Partial<Range>;

const MIN_STEP_PERCENTAGE = 0.2;
const MAX_STEP_PERCENTAGE = 0.4;

@Component({
  selector: 'app-time-scale',
  host: {
    '[class.inside-block]': 'block() !== undefined',
    '[class.inside-tooltip]': 'isInsideTooltip()',
    '[class.reversed]': 'direction() === Direction.inverse'
  },
  imports: [NgStyle],
  templateUrl: './time-scale.component.html',
  styleUrl: './time-scale.component.scss'
})
export class TimeScaleComponent {

  readonly Direction = TimelineDirection;

  private timelineBuilder = inject(TimelineBuilderService);
  private timelineNavigator = inject(TimelineNavigatorService);

  direction = input.required<TimelineDirection>();
  block = input<TimelineBlock>();
  isInsideTooltip = input(false);
  timeMarkerStart = input<number>();
  timeMarkerLength = input<number>();

  subBlocks = computed(() => this.block()?.subBlocks || this.timelineBuilder.build());
  scaleRange = computed(() => this.getScaleRange(this.subBlocks()));
  lengthPercentage = computed(() => this.getLengthPercentage(this.subBlocks(), this.scaleRange()));

  tickMarks = computed(() => this.constructTickMarks(this.direction(), this.scaleRange()));

  marker = computed<Marker>(() =>
    ({ start: this.timeMarkerStart(), length: this.timeMarkerLength() })
  );
  markerPosition = computed(() =>
    this.calculateMarkerPosition(this.direction(), this.marker(), this.scaleRange())
  );
  markerWidth = computed(() => this.calculateMarkerWidth(this.marker(), this.scaleRange()));

  getScaleRange(blocks: TimelineBlock[]): Range {
    if (!blocks.length) return { start: 0, length: 0 };
    return {
      start: blocks[blocks.length - 1].end,
      length: blocks[0].start - blocks[blocks.length - 1].end
    };
  }

  getLengthPercentage(blocks: TimelineBlock[], scaleRange: Range): Record<string, number> {
    return blocks.reduce((acc, block) => {
      acc[block.id] = 100 * (block.start - block.end) / scaleRange.length;
      return acc;
    }, {} as Record<string, number>);
  }

  constructTickMarks(direction: TimelineDirection, scaleRange: Range): Scale {
    const magnitude = `${Math.round(scaleRange.length)}`.length - 1;
    const start = this.floorToMagnitude(scaleRange.start, magnitude);
    let step = Math.pow(10, magnitude);
    if (step > MAX_STEP_PERCENTAGE * scaleRange.length) step /= 2;
    if (step < MIN_STEP_PERCENTAGE * scaleRange.length) step *= 2;
    return {
      major: this.constructMarks(direction, scaleRange, start, step, true),
      minor: this.constructMarks(direction, scaleRange, start, step / 10, false)
    };
  }

  floorToMagnitude(n: number, magnitude: number): number {
    const factor = Math.pow(10, magnitude);
    return factor * Math.floor(n / factor);
  }

  constructMarks(
    direction: TimelineDirection,
    scaleRange: Range,
    start: number,
    step: number,
    isMajorTickMark: boolean
  ): TickMark[] {
    if (scaleRange.length <= 0 || step <= 0) return [];
    const marks = [];
    let time = start;
    while (time < scaleRange.start + scaleRange.length) {
      const isOverlap = !isMajorTickMark && !(time % (10 * step));
      if (time <= scaleRange.start || isOverlap) {
        time += step;
        continue;
      }
      const ratio = (time - scaleRange.start) / scaleRange.length;
      const position = 100 * (direction === TimelineDirection.inverse ? (1 - ratio) : ratio);
      marks.push({
        position,
        elementPosition: isMajorTickMark ? `calc(${position}% - 1px)` : `${position}%`,
        label: isMajorTickMark ? this.tickMarkLabel(time, scaleRange.length) : undefined
      });
      time += step;
    }
    return marks;
  }

  tickMarkLabel(value: number, scaleRangeLength: number): string {
    return scaleRangeLength > 2e3
      ? `${Math.round(value / 1e3)} Billion Years Ago`
      : `${Math.round(value)} Million Years Ago`;
  }

  calculateMarkerPosition(direction: TimelineDirection, marker: Marker, scaleRange: Range): string {
    if (marker.start === undefined || marker.start === null) return '';
    const scaleRangeEnd = scaleRange.start + scaleRange.length;
    const ratio = (scaleRangeEnd - marker.start) / scaleRange.length;
    const position = direction === TimelineDirection.chronological
      ? ratio
      : 1 - ratio + (marker.length || 0) / scaleRange.length;
    return `calc(${100 * position}% - 3px)`;
  }

  calculateMarkerWidth(marker: Marker, scaleRange: Range): string {
    if (marker.start === undefined || marker.start === null) return '';
    if (marker.length === undefined || marker.length === 0) return '6px';
    const scaleRangeEnd = scaleRange.start + scaleRange.length;
    const markerEnd = marker.start + marker.length;
    const startPercentage = (100 * (scaleRangeEnd - marker.start)) / scaleRange.length;
    const endPercentage = (100 * (scaleRangeEnd - markerEnd)) / scaleRange.length;
    return `calc(${endPercentage - startPercentage}% + 6px)`;
  }

  navigateToBlock(block: TimelineBlock): void {
    this.timelineNavigator.navigateToTimelineBlock(block);
  }

  jumpLabel(block: TimelineBlock): string {
    return `Jump to ${block.name} ${block.typeName}`;
  }

}
