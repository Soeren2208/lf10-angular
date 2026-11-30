import { inject, Service, signal } from '@angular/core';
import type { ApiError } from '../models/api-error';
import { Show } from '../models/show';
import { ShowApiService } from './show-api.service';

/** Hält die Serien für alle Ansichten. Von außen sind sie nur zu lesen. */
@Service()
export class ShowService {
  private readonly api = inject(ShowApiService);

  private readonly writableShows = signal<readonly Show[]>([]);
  private readonly writableLoading = signal(false);
  private readonly writableError = signal<ApiError | null>(null);

  readonly shows = this.writableShows.asReadonly();
  readonly isLoading = this.writableLoading.asReadonly();
  readonly error = this.writableError.asReadonly();

  load(): void {
    this.writableLoading.set(true);
    this.writableError.set(null);
    this.api.getShows().subscribe({
      next: (shows) => {
        this.writableShows.set(shows);
        this.writableLoading.set(false);
      },
      error: (error: ApiError) => {
        this.writableError.set(error);
        this.writableLoading.set(false);
      },
    });
  }
}
