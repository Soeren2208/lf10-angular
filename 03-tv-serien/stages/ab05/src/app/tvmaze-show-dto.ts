/** Was TVmaze zu einer Serie liefert, soweit wir es brauchen. TVmaze schickt noch viel mehr. */
export interface TvmazeShowDto {
  name: string;
  summary: string | null;
  premiered: string | null;
  image: { medium: string; original: string } | null;
}
