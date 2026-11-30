import { Component, input, output } from '@angular/core';
import type { Show } from '../../models/show';
import type { ShowDetails } from '../../models/show-details';

@Component({
  imports: [],
  selector: 'app-show-detail',
  styleUrl: './show-detail.css',
  templateUrl: './show-detail.html',
})
export class ShowDetail {
  readonly show = input.required<Show>();
  readonly details = input<ShowDetails | null>(null);
  readonly isLoading = input(false);
  readonly error = input<Error | null>(null);
  readonly retry = output();
}
