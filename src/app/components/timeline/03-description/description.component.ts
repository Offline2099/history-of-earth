import { Component, computed, inject, input, linkedSignal } from '@angular/core';
import { TimelineDirection } from '../../../constants/timeline-structure/timeline-direction.enum';
import { DivisionType } from '../../../constants/timeline-structure/division-type.enum';
import { DescriptionPartCategory } from '../../../constants/description-structure/description-part-category.enum';
import { DESCRIPTION_PART_CATEGORY_NAME } from '../../../constants/description-structure/description-part-category-name';
import { DescriptionElementType } from '../../../constants/description-structure/description-element-type.enum';
import { TimelineBlock } from '../../../types/timeline-block.interface';
import { Description } from '../../../types/description.types';
import { TimePointComponent } from '../05-time-point/time-point.component';
import { ScreenService } from '../../../services/screen.service';

@Component({
  selector: 'app-description',
  host: { '[class.collapsed]': 'isDescriptionCollapsed()' },
  imports: [TimePointComponent],
  templateUrl: './description.component.html',
  styleUrl: './description.component.scss'
})
export class DescriptionComponent {

  readonly Category = DescriptionPartCategory;
  readonly CATEGORY = DESCRIPTION_PART_CATEGORY_NAME;
  readonly ElementType = DescriptionElementType;

  private screenService = inject(ScreenService);

  block = input.required<TimelineBlock>();
  direction = input.required<TimelineDirection>();
  description = input<Description | null>(null);

  isDesktop = this.screenService.isDesktop;

  isDescriptionCollapsed = linkedSignal(() =>
    this.shouldDescriptionAppearCollapsed(this.block(), this.isDesktop())
  );

  descriptionId = computed(() => `description-${this.block().id}`);

  shouldDescriptionAppearCollapsed(block: TimelineBlock, isDesktop: boolean): boolean {
    return !isDesktop && block.type !== DivisionType.eon && block.subBlocks.length > 0;
  }

  toggleDescription(): void {
    this.isDescriptionCollapsed.update(value => !value);
  }

}
