import { Component, input } from '@angular/core';
import type { Show } from '../../models/show';

@Component({
  imports: [],
  selector: 'app-show-list',
  styleUrl: './show-list.css',
  templateUrl: './show-list.html',
})
export class ShowList {
  readonly shows = input.required<readonly Show[]>();
}
