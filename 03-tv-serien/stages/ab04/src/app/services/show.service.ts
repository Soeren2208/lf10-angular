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
  private readonly writableSaving = signal(false);
  private readonly writableSaveError = signal<ApiError | null>(null);
  private readonly writableLastCreated = signal<Show | null>(null);
  private readonly writableChanging = signal(false);
  private readonly writableChangeError = signal<ApiError | null>(null);

  readonly shows = this.writableShows.asReadonly();
  readonly isLoading = this.writableLoading.asReadonly();
  readonly error = this.writableError.asReadonly();
  readonly isSaving = this.writableSaving.asReadonly();
  readonly saveError = this.writableSaveError.asReadonly();
  readonly lastCreated = this.writableLastCreated.asReadonly();
  readonly isChanging = this.writableChanging.asReadonly();
  readonly changeError = this.writableChangeError.asReadonly();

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

  add(title: string): void {
    this.writableSaving.set(true);
    this.writableSaveError.set(null);
    this.api.createShow(title).subscribe({
      next: (show) => {
        this.writableShows.update((shows) => [...shows, show]);
        this.writableLastCreated.set(show);
        this.writableSaving.set(false);
      },
      error: (error: ApiError) => {
        this.writableSaveError.set(error);
        this.writableSaving.set(false);
      },
    });
  }

  rename(id: number, title: string): void {
    this.writableChanging.set(true);
    this.writableChangeError.set(null);
    this.api.updateShow(id, title).subscribe({
      next: (updated) => {
        this.writableShows.update((shows) => shows.map((show) => (show.id === updated.id ? updated : show)));
        this.writableChanging.set(false);
      },
      error: (error: ApiError) => {
        this.writableChangeError.set(error);
        this.writableChanging.set(false);
      },
    });
  }

  remove(id: number): void {
    this.writableChanging.set(true);
    this.writableChangeError.set(null);
    this.api.deleteShow(id).subscribe({
      next: () => {
        this.writableShows.update((shows) => shows.filter((show) => show.id !== id));
        this.writableChanging.set(false);
      },
      error: (error: ApiError) => {
        this.writableChangeError.set(error);
        this.writableChanging.set(false);
      },
    });
  }
}
