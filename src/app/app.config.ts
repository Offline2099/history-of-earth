import {
  ApplicationConfig, provideBrowserGlobalErrorListeners,
  provideAppInitializer, inject
} from '@angular/core';
import { provideHttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { DescriptionService } from './services/description.service';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideHttpClient(),
    provideAppInitializer(() => {
      const descriptionService = inject(DescriptionService);
      return firstValueFrom(descriptionService.isEssentialDataFetched());
    })
  ]
};
