import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { catchError, map, Observable, throwError } from 'rxjs';
import { ApiError } from './api-error';
import { Show } from './show';
import type { ShowDto } from './show-dto';

/** Spricht mit dem Serien-Server. Hier und im Service leben die Observables. */
@Injectable({ providedIn: 'root' })
export class ShowApi {
  private readonly http = inject(HttpClient);

  getShows(): Observable<Show[]> {
    return this.http.get<ShowDto[]>('http://localhost:3000/api/shows').pipe(
      map((dtos) => dtos.map((dto) => Show.fromDto(dto))),
      catchError((error) => throwError(() => ApiError.from(error))),
    );
  }
}
