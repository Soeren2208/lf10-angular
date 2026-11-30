import { Component, input, output, signal } from '@angular/core';
import { form, FormField, required, validate } from '@angular/forms/signals';
import type { Show } from '../../models/show';

@Component({
  imports: [FormField],
  selector: 'app-show-list',
  styleUrl: './show-list.css',
  templateUrl: './show-list.html',
})
export class ShowList {
  readonly shows = input.required<readonly Show[]>();
  readonly selectedId = input<number | null>(null);
  readonly isChanging = input(false);
  readonly choose = output<Show>();
  readonly rename = output<{ id: number; title: string }>();
  readonly remove = output<number>();

  protected readonly editing = signal<Show | null>(null);
  protected readonly confirming = signal<Show | null>(null);

  private readonly model = signal({ title: '' });

  protected readonly editForm = form(this.model, (path) => {
    required(path.title, { message: 'Der Titel darf nicht leer sein.' });
    validate(path.title, ({ value }) =>
      this.shows().some((show) => show.id !== this.editing()?.id && show.sameTitleAs(value()))
        ? { kind: 'taken', message: 'Eine andere Serie hat diesen Titel schon.' }
        : undefined,
    );
  });

  protected startEdit(show: Show): void {
    this.confirming.set(null);
    this.editing.set(show);
    this.editForm().reset({ title: show.title });
  }

  protected cancelEdit(): void {
    this.editing.set(null);
  }

  protected save(show: Show): void {
    if (this.editForm().invalid()) {
      return;
    }
    this.rename.emit({ id: show.id, title: this.model().title });
  }

  protected ask(show: Show): void {
    this.editing.set(null);
    this.confirming.set(show);
  }

  protected cancelRemove(): void {
    this.confirming.set(null);
  }

  protected confirmRemove(show: Show): void {
    this.remove.emit(show.id);
  }
}
