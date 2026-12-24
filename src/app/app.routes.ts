import { Routes } from '@angular/router';
import { TimelineComponent } from './components/timeline/01-timeline/timeline.component';

/**
 * The timeline is the only page of the app. Which division is shown is part of
 * the fragment (`/#jurassic`), so a link to a division can be copied and shared.
 */
export const routes: Routes = [
  { path: '', component: TimelineComponent },
  { path: '**', redirectTo: '' }
];
