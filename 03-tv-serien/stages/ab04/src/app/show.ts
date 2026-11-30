import type { ShowDto } from './show-dto';

const normalize = (text: string) => text.trim().toLowerCase();

/** Eine Serie in der Anwendung. */
export class Show {
  constructor(
    readonly id: number,
    readonly title: string,
  ) {}

  /** Macht aus dem Datenformat der API eine Serie. */
  static fromDto(dto: ShowDto): Show {
    return new Show(dto.id, dto.title);
  }

  /** Ob die Serie diesen Titel trägt. Groß- und Kleinschreibung und Leerzeichen am Rand zählen nicht. */
  sameTitleAs(title: string): boolean {
    return normalize(this.title) === normalize(title);
  }
}
