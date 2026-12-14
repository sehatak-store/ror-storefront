import { provideHttpClient, withFetch, withInterceptors } from '@angular/common/http';
import { provideClientHydration, withEventReplay } from '@angular/platform-browser';
import { provideBrowserGlobalErrorListeners } from '@angular/core';
import type { ApplicationConfig } from '@angular/core';
import { provideRouter, withComponentInputBinding, withInMemoryScrolling } from '@angular/router';
import { provideRorApi } from '@core/api/api.providers';
import { provideRorPrimeNg } from '@core/design/prime.providers';
import { apiOriginInterceptor } from '@core/http/api-origin.interceptor';
import { provideI18nBootstrap, provideRorI18n } from '@core/i18n/i18n.providers';
import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(
      routes,
      withComponentInputBinding(),
      withInMemoryScrolling({
        scrollPositionRestoration: 'top',
        anchorScrolling: 'enabled',
      }),
    ),
    provideClientHydration(withEventReplay()),
    provideHttpClient(withFetch(), withInterceptors([apiOriginInterceptor])),
    provideRorI18n(),
    provideI18nBootstrap(),
    provideRorPrimeNg(),
    provideRorApi(),
  ],
};
