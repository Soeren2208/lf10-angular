import { HttpErrorResponse } from '@angular/common/http';

/** Was schiefgegangen ist, in der Sprache der Anwendung. */
export type ApiErrorKind = 'offline' | 'server' | 'unknown';

/** Ein Fehler beim Zugriff auf den Server, mit einer Meldung, die man dem Benutzer zeigen kann. */
export class ApiError extends Error {
  constructor(
    readonly kind: ApiErrorKind,
    message: string,
  ) {
    super(message);
  }

  /** Übersetzt, was HttpClient meldet, in einen ApiError. */
  static from(error: unknown): ApiError {
    if (error instanceof HttpErrorResponse) {
      if (error.status === 0) {
        return new ApiError('offline', 'Der Server ist nicht erreichbar. Läuft er?');
      }
      if (error.status >= 500) {
        return new ApiError('server', 'Auf dem Server ist etwas schiefgegangen. Versuche es gleich noch einmal.');
      }
    }
    return new ApiError('unknown', 'Etwas ist schiefgegangen.');
  }
}
