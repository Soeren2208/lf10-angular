import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { catchError, map, Observable, throwError } from 'rxjs';
import { ApiError } from './api-error';
import type { CreateShowDto } from './create-show-dto';
import { Show } from './show';
import type { ShowDto } from './show-dto';

const BASE_URL = 'http://localhost:3000/api/shows';

/** Spricht mit dem Serien-Server. Hier und im Service leben die Observables. */
@Injectable({ providedIn: 'root' })
export class ShowApi {
  private readonly http = inject(HttpClient);

  getShows(): Observable<Show[]> {
    return this.http.get<ShowDto[]>(BASE_URL).pipe(
      map((dtos) => dtos.map((dto) => Show.fromDto(dto))),
      catchError((error) => throwError(() => ApiError.from(error))),
    );
  }

  createShow(title: string): Observable<Show> {
    const body: CreateShowDto = { title };
    return this.http.post<ShowDto>(BASE_URL, body).pipe(
      map((dto) => Show.fromDto(dto)),
      catchError((error) => throwError(() => ApiError.from(error))),
    );
  }
}
