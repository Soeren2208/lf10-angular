import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { catchError, map, Observable, throwError } from 'rxjs';
import { ApiError } from '../models/api-error';
import { Show } from '../models/show';
import type { ShowDto } from '../models/show-dto';

/** Spricht mit dem Serien-Server. Hier und im Service leben die Observables. */
@Service()
export class ShowApiService {
  private readonly http = inject(HttpClient);

  getShows(): Observable<Show[]> {
    return this.http.get<ShowDto[]>('http://localhost:3000/api/shows').pipe(
      map((dtos) => dtos.map((dto) => Show.fromDto(dto))),
      catchError((error) => throwError(() => ApiError.from(error))),
    );
  }
}
