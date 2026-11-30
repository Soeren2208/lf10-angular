import { Component } from '@angular/core';
import { MainView } from './components/main-view/main-view';

@Component({
  selector: 'app-root',
  imports: [MainView],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {}
