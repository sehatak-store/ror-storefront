import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import type { Translation, TranslocoLoader } from '@jsverse/transloco';
import type { Observable } from 'rxjs';
import { of } from 'rxjs';
import { isLang } from './languages';

/**
 * Loads `/i18n/{lang}/{scope}.json`. Transloco asks for `lang/scope` for normal
 * loads and `scope/lang` for fallback loads, so both shapes are normalized here.
 * A bare language path (Transloco's root fallback) resolves to an empty
 * translation because every key in this app lives inside a feature scope.
 * The origin interceptor makes the URL absolute when rendering on the server.
 */
@Injectable({ providedIn: 'root' })
export class RorTranslocoLoader implements TranslocoLoader {
  readonly #http = inject(HttpClient);

  getTranslation(langPath: string): Observable<Translation> {
    const path = this.#path(langPath);
    return path ? this.#http.get<Translation>(`/i18n/${path}.json`) : of({});
  }

  #path(langPath: string): string | null {
    const [first = '', second = ''] = langPath.split('/');

    if (isLang(first)) {
      return second ? `${first}/${second}` : null;
    }
    if (isLang(second)) {
      return `${second}/${first}`;
    }
    return langPath;
  }
}
