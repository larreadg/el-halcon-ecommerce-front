import { bootstrapApplication } from '@angular/platform-browser';
import { registerLocaleData } from '@angular/common';
import localeEsPY from '@angular/common/locales/es-PY';
import { appConfig } from './app/app.config';
import { App } from './app/app';

registerLocaleData(localeEsPY);

bootstrapApplication(App, appConfig)
  .catch((err) => console.error(err));
