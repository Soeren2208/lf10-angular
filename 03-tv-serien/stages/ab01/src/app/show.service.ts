import { inject, Injectable, signal } from '@angular/core';
import { Show } from './show';
import { ShowApi } from './show.api';

/** Hält die Serien für alle Ansichten. Von außen sind sie nur zu lesen. */
@Injectable({ providedIn: 'root' })
export class ShowService {
  private readonly api = inject(ShowApi);

  private readonly writableShows = signal<readonly Show[]>([]);
  private readonly writableLoading = signal(false);

  readonly shows = this.writableShows.asReadonly();
  readonly isLoading = this.writableLoading.asReadonly();

  load(): void {
    this.writableLoading.set(true);
    this.api.getShows().subscribe({
      next: (shows) => {
        this.writableShows.set(shows);
        this.writableLoading.set(false);
      },
    });
  }
}
