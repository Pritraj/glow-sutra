import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideClientHydration, withEventReplay } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { Home } from './home/home';
import { NotFound } from './not-found/not-found';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter([
      { path: '', component: Home, title: 'Glow Sutra' },
      { path: '404', component: NotFound, title: 'Page not found | Glow Sutra' },
      { path: '**', component: NotFound, title: 'Page not found | Glow Sutra' },
    ]),
    provideClientHydration(withEventReplay()),
  ],
};
