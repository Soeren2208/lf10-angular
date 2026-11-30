import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { catchError, map, Observable, of, throwError } from 'rxjs';
import { ApiError } from './api-error';
import { ShowDetails } from './show-details';
import type { TvmazeShowDto } from './tvmaze-show-dto';

const SEARCH_URL = 'https://api.tvmaze.com/singlesearch/shows';

/** Übersetzt, was bei TVmaze schiefging: „nicht gefunden“ ist kein Fehler, alles andere schon. */
const toDetailsError = (error: unknown): Observable<ShowDetails | null> => {
  if (error instanceof HttpErrorResponse) {
    if (error.status === 404) {
      return of(null);
    }
    if (error.status === 0) {
      return throwError(() => new ApiError('offline', 'TVmaze ist nicht erreichbar. Prüfe deine Internetverbindung.'));
    }
    if (error.status === 429) {
      return throwError(
        () => new ApiError('rejected', 'TVmaze bekommt gerade zu viele Anfragen aus diesem Netz. Warte einen Moment und versuche es noch einmal.'),
      );
    }
    if (error.status >= 500) {
      return throwError(() => new ApiError('server', 'Bei TVmaze ist etwas schiefgegangen. Versuche es gleich noch einmal.'));
    }
  }
  return throwError(() => new ApiError('unknown', 'Die Details konnten nicht geladen werden.'));
};

/** Holt Bild und Beschreibung einer Serie aus der öffentlichen Datenbank TVmaze. */
@Injectable({ providedIn: 'root' })
export class TvmazeService {
  private readonly http = inject(HttpClient);

  /**
   * Eine Ressource, die zum Titel aus `title` die Details lädt. Ändert sich der Titel, lädt sie neu.
   * Ist der Titel `undefined`, lädt sie nichts. Gibt es zum Titel nichts, ist der Wert `null`.
   */
  detailsOf(title: () => string | undefined) {
    return rxResource({
      params: title,
      stream: ({ params }) => this.find(params),
      defaultValue: null,
    });
  }

  private find(title: string): Observable<ShowDetails | null> {
    return this.http.get<TvmazeShowDto>(SEARCH_URL, { params: { q: title } }).pipe(
      map((dto) => ShowDetails.fromDto(dto)),
      catchError(toDetailsError),
    );
  }
}
