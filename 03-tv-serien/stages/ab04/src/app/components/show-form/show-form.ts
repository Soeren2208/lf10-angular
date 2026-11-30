import { Component, effect, input, output, signal } from '@angular/core';
import { form, FormField, FormRoot, required, validate } from '@angular/forms/signals';
import type { ApiError } from '../../models/api-error';
import type { Show } from '../../models/show';

@Component({
  imports: [FormField, FormRoot],
  selector: 'app-show-form',
  styleUrl: './show-form.css',
  templateUrl: './show-form.html',
})
export class ShowForm {
  readonly shows = input.required<readonly Show[]>();
  readonly isSaving = input(false);
  readonly error = input<ApiError | null>(null);
  readonly created = input<Show | null>(null);
  readonly create = output<string>();

  private readonly model = signal({ title: '' });

  protected readonly showForm = form(this.model, (path) => {
    required(path.title, { message: 'Der Titel darf nicht leer sein.' });
    validate(path.title, ({ value }) =>
      this.shows().some((show) => show.sameTitleAs(value())) ? { kind: 'taken', message: 'Eine Serie mit diesem Titel gibt es schon.' } : undefined,
    );
  });

  constructor() {
    effect(() => {
      if (this.created()) {
        this.showForm().reset({ title: '' });
      }
    });
  }

  protected submit(): void {
    if (this.showForm().invalid()) {
      return;
    }
    this.create.emit(this.model().title);
  }
}
