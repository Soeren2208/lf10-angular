import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { catchError, map, Observable, throwError } from 'rxjs';
import { ApiError } from '../models/api-error';
import type { CreateShowDto } from '../models/create-show-dto';
import { Show } from '../models/show';
import type { ShowDto } from '../models/show-dto';

const BASE_URL = 'http://localhost:3000/api/shows';

/** Spricht mit dem Serien-Server. Hier und im Service leben die Observables. */
@Service()
export class ShowApiService {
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
