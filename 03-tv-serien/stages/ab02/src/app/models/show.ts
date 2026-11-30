import type { ShowDto } from './show-dto';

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
}
