import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { INTRO_TEXT } from './constants/intro-text';
import { FOOTER_NOTES } from './constants/footer-notes';
import { SidePanelComponent } from './components/side-panel/01-side-panel/side-panel.component';
import { TimelineBuilderService } from './services/timeline-builder.service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, SidePanelComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss'
})
export class AppComponent {

  readonly INTRO_TEXT = INTRO_TEXT;
  readonly FOOTER_NOTES = FOOTER_NOTES;

  private timelineBuilder = inject(TimelineBuilderService);

  timeline = this.timelineBuilder.build();

}
