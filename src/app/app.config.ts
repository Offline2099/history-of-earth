import {
  ApplicationConfig, provideBrowserGlobalErrorListeners,
  provideAppInitializer, inject
} from '@angular/core';
import { provideHttpClient } from '@angular/common/http';
import { provideRouter } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { DescriptionService } from './services/description.service';
import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideHttpClient(),
    provideRouter(routes),
    provideAppInitializer(() => {
      const descriptionService = inject(DescriptionService);
      return firstValueFrom(descriptionService.isEssentialDataFetched());
    })
  ]
};
