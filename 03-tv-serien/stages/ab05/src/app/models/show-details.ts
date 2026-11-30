import type { TvmazeShowDto } from './tvmaze-show-dto';

/** Bild und Beschreibung einer Serie, wie die Anwendung sie zeigt. */
export class ShowDetails {
  constructor(
    readonly name: string,
    readonly summary: string | null,
    readonly imageUrl: string | null,
    readonly year: string | null,
  ) {}

  /** Macht aus dem Datenformat von TVmaze die Details einer Serie. */
  static fromDto(dto: TvmazeShowDto): ShowDetails {
    return new ShowDetails(dto.name, dto.summary, dto.image?.medium ?? null, dto.premiered?.slice(0, 4) ?? null);
  }
}
