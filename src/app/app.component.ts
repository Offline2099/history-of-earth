import { Component, inject } from '@angular/core';
import { INTRO_TEXT } from './constants/intro-text';
import { FOOTER_NOTES } from './constants/footer-notes';
import { TimelineDirection } from './constants/timeline-structure/timeline-direction.enum';
import { TimelineComponent } from './components/timeline/01-timeline/timeline.component';
import { SidePanelComponent } from './components/side-panel/01-side-panel/side-panel.component';
import { TimelineBuilderService } from './services/timeline-builder.service';
import { TimelineStateService } from './services/timeline-state.service';

@Component({
  selector: 'app-root',
  imports: [TimelineComponent, SidePanelComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss'
})
export class AppComponent {

  readonly INTRO_TEXT = INTRO_TEXT;
  readonly FOOTER_NOTES = FOOTER_NOTES;

  private timelineBuilder = inject(TimelineBuilderService);
  private timelineState = inject(TimelineStateService);

  timeline = this.timelineBuilder.build();
  direction = TimelineDirection.chronological;

  constructor() {
    this.timelineState.initialize(this.timeline);
  }

}
