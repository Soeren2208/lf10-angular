import { Component, computed, inject, signal } from '@angular/core';
import type { Show } from '../../models/show';
import { ShowService } from '../../services/show.service';
import { TvmazeService } from '../../services/tvmaze.service';
import { ShowDetail } from '../show-detail/show-detail';
import { ShowForm } from '../show-form/show-form';
import { ShowList } from '../show-list/show-list';

@Component({
  imports: [ShowDetail, ShowForm, ShowList],
  selector: 'app-main-view',
  styleUrl: './main-view.css',
  templateUrl: './main-view.html',
})
export class MainView {
  protected readonly service = inject(ShowService);
  private readonly tvmaze = inject(TvmazeService);

  private readonly selectedId = signal<number | null>(null);
  protected readonly selected = computed(() => this.service.shows().find((show) => show.id === this.selectedId()));
  protected readonly details = this.tvmaze.detailsOf(() => this.selected()?.title);

  constructor() {
    this.service.load();
  }

  protected choose(show: Show): void {
    this.selectedId.set(show.id);
  }
}
