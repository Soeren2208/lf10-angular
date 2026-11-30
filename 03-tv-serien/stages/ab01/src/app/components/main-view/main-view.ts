import { Component, inject } from '@angular/core';
import { ShowService } from '../../services/show.service';
import { ShowList } from '../show-list/show-list';

@Component({
  imports: [ShowList],
  selector: 'app-main-view',
  styleUrl: './main-view.css',
  templateUrl: './main-view.html',
})
export class MainView {
  protected readonly service = inject(ShowService);

  constructor() {
    this.service.load();
  }
}
