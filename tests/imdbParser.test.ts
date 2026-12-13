import { describe, expect, test } from "bun:test";
import { parseIMDBCSV, getWrappedData, getRatingYears } from "../src/imdbParser";

const HEADER =
  "Const,Your Rating,Date Rated,Title,URL,Title Type,IMDb Rating,Runtime (mins),Year,Genres,Num Votes,Release Date,Directors";

const csv = (...rows: string[]) => [HEADER, ...rows].join("\n");

type Rating = ReturnType<typeof parseIMDBCSV>[number];

function rating(overrides: Partial<Rating> = {}): Rating {
  return {
    const: "tt0000001",
    YourRating: 8,
    DateRated: "2024-01-15",
    Title: "Alpha",
    URL: "https://www.imdb.com/title/tt0000001/",
    TitleType: "movie",
    IMDbRating: 7.5,
    Runtime: 100,
    Year: 2001,
    Genres: "Drama",
    NumVotes: 1000,
    ReleaseDate: "2001-01-01",
    Directors: "Dir One",
    YourRatingDate: "2024-01-15",
    ...overrides,
  };
}

describe("parseIMDBCSV", () => {
  test("parses a standard IMDb export, including tt IDs and quoted commas", () => {
    const ratings = parseIMDBCSV(
      csv(
        'tt0000001,8,2024-01-15,Alpha,https://www.imdb.com/title/tt0000001/,movie,7.5,100,2001,"Drama,Comedy",12345,2001-05-01,"Dir One,Dir Two"',
        'tt0000002,9,2024-01-16,"Bravo, Part Two",https://www.imdb.com/title/tt0000002/,movie,8,120,2020,Comedy,23456,2020-06-01,Dir Three',
      ),
    );

    expect(ratings).toHaveLength(2);
    expect(ratings[0]).toMatchObject({
      const: "tt0000001",
      YourRating: 8,
      DateRated: "2024-01-15",
      Title: "Alpha",
      TitleType: "movie",
      IMDbRating: 7.5,
      Runtime: 100,
      Year: 2001,
      Genres: "Drama,Comedy",
      NumVotes: 12345,
      Directors: "Dir One,Dir Two",
    });
    // The quoted comma in the title must not shift the following columns.
    expect(ratings[1]).toMatchObject({
      const: "tt0000002",
      Title: "Bravo, Part Two",
      Year: 2020,
      Genres: "Comedy",
      Directors: "Dir Three",
    });
  });

  test("ignores a UTF-8 BOM before the header", () => {
    const ratings = parseIMDBCSV(
      "\uFEFF" +
        csv(
          "tt0000001,8,2024-01-15,Alpha,https://www.imdb.com/title/tt0000001/,movie,7.5,100,2001,Drama,12345,2001-05-01,Dir One",
        ),
    );

    expect(ratings).toHaveLength(1);
    expect(ratings[0].const).toBe("tt0000001");
    expect(ratings[0].Title).toBe("Alpha");
  });

  test('keeps a numeric-looking title such as "1917" as a string', () => {
    const ratings = parseIMDBCSV(
      csv(
        "tt0000003,10,2024-02-01,1917,https://www.imdb.com/title/tt0000003/,movie,8.2,119,2019,Drama,99999,2019-12-25,Dir Four",
      ),
    );

    expect(ratings).toHaveLength(1);
    expect(typeof ratings[0].Title).toBe("string");
    expect(ratings[0].Title).toBe("1917");
    expect(ratings[0].Year).toBe(2019);
  });

  test("accepts rows with missing optional metadata without crashing Wrapped", () => {
    const minimalRow = [
      "tt0000004",
      "7",
      "2024-03-10",
      "Minimal",
      "https://www.imdb.com/title/tt0000004/",
      "", // Title Type
      "", // IMDb Rating
      "", // Runtime (mins)
      "", // Year
      "", // Genres
      "", // Num Votes
      "", // Release Date
      "", // Directors
    ].join(",");

    const ratings = parseIMDBCSV(csv(minimalRow));

    expect(ratings).toHaveLength(1);
    expect(ratings[0]).toMatchObject({
      const: "tt0000004",
      YourRating: 7,
      DateRated: "2024-03-10",
      Title: "Minimal",
      TitleType: "",
      IMDbRating: 0,
      Runtime: 0,
      Year: 0,
      Genres: "",
      Directors: "",
    });

    const wrapped = getWrappedData(ratings, 2024);
    expect(wrapped?.totalTitles).toBe(1);
    expect(wrapped?.totalRuntime).toBe(0);
    expect(wrapped?.decadeDistribution).toEqual({});
    expect(wrapped?.topGenres).toEqual([]);
    expect(wrapped?.topDirectors).toEqual([]);
    expect(wrapped?.mediaDiet).toEqual([{ type: "Unknown", count: 1 }]);
  });

  test("skips rows with invalid dates or invalid scores", () => {
    const row = (id: string, score: string, date: string, title: string) =>
      [
        id,
        score,
        date,
        title,
        `https://www.imdb.com/title/${id}/`,
        "movie",
        "7",
        "100",
        "2000",
        "Drama",
        "1000",
        "2000-01-01",
        "Dir One",
      ].join(",");

    const ratings = parseIMDBCSV(
      csv(
        row("tt0000010", "8", "2024-01-15", "Alpha"),
        row("tt0000011", "9", "2024-02-30", "Bravo"), // nonexistent day
        row("tt0000012", "9", "not-a-date", "Charlie"),
        row("tt0000013", "", "2024-01-15", "Delta"), // missing score
        row("tt0000014", "0", "2024-01-15", "Echo"), // below IMDb's 1-10 scale
        row("tt0000015", "11", "2024-01-15", "Foxtrot"), // above the scale
      ),
    );

    expect(ratings.map((r) => r.const)).toEqual(["tt0000010"]);
    expect(getWrappedData(ratings, 2024)?.totalTitles).toBe(1);
    expect(getWrappedData(ratings, 2024)?.averageRating).toBe(8);
  });
});

describe("getRatingYears", () => {
  test("returns unique years in descending order, ignoring invalid dates", () => {
    const ratings = [
      rating({ const: "tt1000001", DateRated: "2023-05-01" }),
      rating({ const: "tt1000002", DateRated: "2025-01-01" }),
      rating({ const: "tt1000003", DateRated: "2024-12-31" }),
      rating({ const: "tt1000004", DateRated: "2025-06-01" }),
      rating({ const: "tt1000005", DateRated: "2024-02-30" }),
      rating({ const: "tt1000006", DateRated: "" }),
    ];

    expect(getRatingYears(ratings)).toEqual([2025, 2024, 2023]);
  });

  test("returns an empty array when there are no valid rated dates", () => {
    expect(getRatingYears([])).toEqual([]);
    expect(getRatingYears([rating({ DateRated: "not-a-date" })])).toEqual([]);
  });
});

describe("getWrappedData", () => {
  test("computes the aggregate numbers for the requested year only", () => {
    const ratings = [
      rating({
        const: "tt2000001",
        Title: "Alpha",
        YourRating: 10,
        IMDbRating: 8,
        DateRated: "2024-01-01",
        Runtime: 100,
        Year: 2001,
        Genres: "Drama,Comedy",
        Directors: "Dir One,Dir Two",
        TitleType: "movie",
      }),
      rating({
        const: "tt2000002",
        Title: "Bravo",
        YourRating: 8,
        IMDbRating: 9,
        DateRated: "2024-01-01",
        Runtime: 120,
        Year: 2011,
        Genres: "Drama",
        Directors: "Dir One",
        TitleType: "movie",
      }),
      rating({
        const: "tt2000003",
        Title: "Charlie",
        YourRating: 6,
        IMDbRating: 6.5,
        DateRated: "2024-12-31",
        Runtime: 80,
        Year: 2021,
        Genres: "Drama",
        Directors: "Dir Three",
        TitleType: "tvSeries",
      }),
      rating({
        const: "tt2000004",
        Title: "Other Year",
        YourRating: 2,
        DateRated: "2023-12-31",
        Runtime: 999,
        Year: 1990,
        Genres: "Horror",
        Directors: "Dir Other",
        TitleType: "movie",
      }),
    ];

    const data = getWrappedData(ratings, 2024);

    expect(data?.year).toBe(2024);
    expect(data?.totalTitles).toBe(3);
    expect(data?.averageRating).toBe(8);
    expect(data?.totalRuntime).toBe(300);
    expect(data?.monthlyStats.January).toBe(2);
    expect(data?.monthlyStats.December).toBe(1);
    expect(data?.ratingsDistribution).toEqual({ 6: 1, 8: 1, 10: 1 });
    expect(data?.decadeDistribution).toEqual({
      "2000s": 1,
      "2010s": 1,
      "2020s": 1,
    });
    expect(data?.topGenres).toEqual([
      { genre: "Drama", count: 3 },
      { genre: "Comedy", count: 1 },
    ]);
    expect(data?.topDirectors?.[0]).toEqual({ name: "Dir One", count: 2 });
    expect(data?.mediaDiet).toEqual([
      { type: "movie", count: 2 },
      { type: "tvSeries", count: 1 },
    ]);
    expect(data?.topRatedMovies?.[0]?.Title).toBe("Alpha");
    expect(data?.lowestRatedMovies?.[0]?.Title).toBe("Charlie");
    expect(data?.oldestTitle?.Title).toBe("Alpha");
    expect(data?.newestTitle?.Title).toBe("Charlie");
    expect(data?.bingeStreak).toEqual({ date: "2024-01-01", count: 2 });
    expect(data?.activeDay).toEqual({ day: "Monday", count: 2 });
  });

  test("keeps Jan 1 and Dec 31 in the rated year, with English month and weekday names", () => {
    const jan1 = rating({ const: "tt2100001", Title: "Jan", DateRated: "2024-01-01" });
    const dec31 = rating({ const: "tt2100002", Title: "Dec", DateRated: "2024-12-31" });
    const prevDec31 = rating({ const: "tt2100003", DateRated: "2023-12-31" });
    const nextJan1 = rating({ const: "tt2100004", DateRated: "2025-01-01" });
    const all = [jan1, dec31, prevDec31, nextJan1];

    const data2024 = getWrappedData(all, 2024);
    expect(data2024?.totalTitles).toBe(2);
    expect(data2024?.monthlyStats.January).toBe(1);
    expect(data2024?.monthlyStats.December).toBe(1);

    expect(getWrappedData(all, 2023)?.totalTitles).toBe(1);
    expect(getWrappedData(all, 2023)?.monthlyStats.December).toBe(1);
    expect(getWrappedData(all, 2025)?.totalTitles).toBe(1);
    expect(getWrappedData(all, 2025)?.monthlyStats.January).toBe(1);

    expect(getWrappedData([jan1], 2024)?.activeDay).toEqual({
      day: "Monday",
      count: 1,
    });
    expect(getWrappedData([dec31], 2024)?.activeDay).toEqual({
      day: "Tuesday",
      count: 1,
    });
  });

  test("ignores invalid scores in averages, distributions, and top/low lists", () => {
    const ratings = [
      rating({ const: "tt2200001", Title: "Valid Eight", YourRating: 8 }),
      rating({ const: "tt2200002", Title: "Valid Ten", YourRating: 10 }),
      rating({ const: "tt2200003", Title: "No Score", YourRating: Number.NaN }),
      rating({ const: "tt2200004", Title: "Zero", YourRating: 0 }),
      rating({ const: "tt2200005", Title: "Eleven", YourRating: 11 }),
      rating({ const: "tt2200006", Title: "Half Score", YourRating: 7.5 }),
    ];

    const data = getWrappedData(ratings, 2024);

    expect(data?.averageRating).toBe(9);
    expect(data?.ratingsDistribution).toEqual({ 8: 1, 10: 1 });
    expect(data?.topRatedMovies?.map((r) => r.Title)).toEqual([
      "Valid Ten",
      "Valid Eight",
    ]);
    expect(data?.lowestRatedMovies?.map((r) => r.Title)).toEqual([
      "Valid Eight",
      "Valid Ten",
    ]);
  });

  test("returns positive contrarians first and negative ones second, without duplicates", () => {
    // [const, your rating, IMDb rating] — diffs are +5..+0.5 and -1..-6,
    // plus a zero-diff and a missing-IMDb-score movie that must be left out.
    const specs: Array<[string, number, number]> = [
      ["tt2300001", 10, 5], // +5
      ["tt2300002", 9, 5], // +4
      ["tt2300003", 8, 5], // +3
      ["tt2300004", 7, 5], // +2
      ["tt2300005", 6, 5], // +1
      ["tt2300006", 6, 5.5], // +0.5, beyond the top five
      ["tt2300007", 9, 10], // -1
      ["tt2300008", 8, 10], // -2
      ["tt2300009", 7, 10], // -3
      ["tt2300010", 6, 10], // -4
      ["tt2300011", 5, 10], // -5
      ["tt2300012", 4, 10], // -6
      ["tt2300013", 7, 7], // 0
      ["tt2300014", 9, 0], // no IMDb score
    ];
    const ratings = specs.map(([id, yourRating, imdbRating]) =>
      rating({ const: id, YourRating: yourRating, IMDbRating: imdbRating }),
    );

    const data = getWrappedData(ratings, 2024);
    const contrarians = data?.contrarianMovies ?? [];

    expect(contrarians).toHaveLength(10);
    expect(new Set(contrarians.map((entry) => entry.movie.const)).size).toBe(10);
    expect(contrarians.map((entry) => entry.diff)).toEqual([
      5, 4, 3, 2, 1, -6, -5, -4, -3, -2,
    ]);
    expect(contrarians.slice(0, 5).every((entry) => entry.diff > 0)).toBe(true);
    expect(contrarians.slice(5).every((entry) => entry.diff < 0)).toBe(true);
  });

  test("does not duplicate contrarians when fewer than ten movies have diffs", () => {
    const ratings = [
      rating({ const: "tt2400001", YourRating: 9, IMDbRating: 7 }), // +2
      rating({ const: "tt2400002", YourRating: 5, IMDbRating: 8 }), // -3
      rating({ const: "tt2400003", YourRating: 6, IMDbRating: 6 }), // 0
    ];

    const data = getWrappedData(ratings, 2024);

    expect(data?.contrarianMovies.map((entry) => entry.diff)).toEqual([2, -3]);
  });

  test("never puts a positive diff in the negative section, or vice versa", () => {
    const allPositive = [
      rating({ const: "tt2500001", YourRating: 10, IMDbRating: 5 }),
      rating({ const: "tt2500002", YourRating: 9, IMDbRating: 6 }),
      rating({ const: "tt2500003", YourRating: 8, IMDbRating: 7 }),
    ];
    const allNegative = [
      rating({ const: "tt2500004", YourRating: 4, IMDbRating: 9 }),
      rating({ const: "tt2500005", YourRating: 5, IMDbRating: 9 }),
      rating({ const: "tt2500006", YourRating: 6, IMDbRating: 9 }),
    ];

    const positiveData = getWrappedData(allPositive, 2024);
    expect(positiveData?.contrarianMovies).toHaveLength(3);
    expect(
      positiveData?.contrarianMovies.every((entry) => entry.diff > 0),
    ).toBe(true);

    const negativeData = getWrappedData(allNegative, 2024);
    expect(negativeData?.contrarianMovies).toHaveLength(3);
    expect(
      negativeData?.contrarianMovies.every((entry) => entry.diff < 0),
    ).toBe(true);
  });

  test("returns null for a year with no valid ratings", () => {
    const ratings = [rating({ DateRated: "2024-01-15" })];

    expect(getWrappedData(ratings, 1999)).toBeNull();
    expect(getWrappedData([], 2024)).toBeNull();
    expect(getWrappedData([rating({ DateRated: "not-a-date" })], 2024)).toBeNull();
  });
});
