/** Shapes shared by the server catalogue loader and the client components. */
export type Show = {
  title: string;
  img: string;
  score?: number | null;
  year?: number | null;
  tag?: string;
  url?: string;
};

export type Char = {
  id?: number;
  name: string;
  img: string;
  fav: number;
  url?: string;
  /** Title of the series the character is best known from (filled for featured characters). */
  series?: string;
};

export type Person = { name: string; img: string; url?: string };

export type Cover = { title: string; img: string };

export type Matchup = { a: Char; b: Char; cover?: Cover };

export type Catalog = {
  shows: Show[];
  characters: Char[];
  people: Person[];
  matchups: Matchup[];
};

export const EMPTY_CATALOG: Catalog = { shows: [], characters: [], people: [], matchups: [] };
