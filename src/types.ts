export interface IMDBRating {
    const: string;
    YourRating: number;
    DateRated: string;
    Title: string;
    URL: string;
    TitleType: string;
    IMDbRating: number;
    Runtime: number;
    Year: number;
    Genres: string;
    NumVotes: number;
    ReleaseDate: string;
    Directors: string;
    YourRatingDate: string;
}

export interface MovieMetadata {
    id: string;
    title: string;
    posterPath: string | null;
    backdropPath: string | null;
    overview: string;
    voteAverage: number;
    releaseYear: number;
}

export interface WrappedData {
    year: number;
    totalTitles: number;
    averageRating: number;
    monthlyStats: Record<string, number>;
    topGenres: { genre: string; count: number }[];
    topDirectors: { name: string; count: number }[];
    topRatedMovies: IMDBRating[];
    lowestRatedMovies: IMDBRating[];
    contrarianMovies: { movie: IMDBRating; diff: number }[];
    decadeDistribution: Record<string, number>;
    ratingsDistribution: Record<number, number>;
    totalRuntime: number;
    mediaDiet: { type: string; count: number }[];
    activeDay: { day: string; count: number };
    ratingPersona: string;
    oldestTitle: IMDBRating;
    newestTitle: IMDBRating;
    bingeStreak: { date: string; count: number };
    topActors?: { name: string; count: number }[];
}
