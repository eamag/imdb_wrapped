import Papa from 'papaparse';
import type { IMDBRating, WrappedData } from './types';

export const parseIMDBCSV = (csvString: string): IMDBRating[] => {
    const { data, errors } = Papa.parse(csvString, {
        header: true,
        skipEmptyLines: 'greedy',
        dynamicTyping: true,
        transformHeader: (header) => header.trim(),
    });

    if (errors.length > 0) {
        console.warn('PapaParse warnings/errors:', errors.filter(e => e.code !== 'TooFewFields'));
    }

    return (data as any[])
        .filter(row => row.Const || row.const)
        .map((row) => ({
            const: row.Const ?? row.const,
            YourRating: row['Your Rating'] ?? row.YourRating,
            DateRated: row['Date Rated'] ?? row.DateRated,
            Title: row.Title ?? row.title,
            URL: row.URL ?? row.url,
            TitleType: row['Title Type'] ?? row.TitleType,
            IMDbRating: row['IMDb Rating'] ?? row.IMDbRating,
            Runtime: row['Runtime (mins)'] ?? row.Runtime,
            Year: row.Year ?? row.year,
            Genres: row.Genres ?? row.genres,
            NumVotes: row['Num Votes'] ?? row.NumVotes,
            ReleaseDate: row['Release Date'] ?? row.ReleaseDate,
            Directors: row.Directors ?? row.directors,
            YourRatingDate: row['Date Rated'] ?? row.DateRated,
        }));
};

export const getWrappedData = (ratings: IMDBRating[], year: number): WrappedData | null => {
    const filtered = ratings.filter((r) => {
        if (!r.DateRated) return false;
        const date = new Date(r.DateRated);
        if (isNaN(date.getTime())) return false;

        return date.getFullYear() === year;
    });

    if (filtered.length === 0) return null;

    const totalTitles = filtered.length;
    const averageRating = filtered.reduce((acc, curr) => acc + (curr.YourRating || 0), 0) / totalTitles;

    const monthlyStats: Record<string, number> = {
        'January': 0, 'February': 0, 'March': 0, 'April': 0, 'May': 0, 'June': 0,
        'July': 0, 'August': 0, 'September': 0, 'October': 0, 'November': 0, 'December': 0
    };
    const ratingsDistribution: Record<number, number> = {};
    const titleTypeDistribution: Record<string, number> = {};
    const dayDistribution: Record<string, number> = {};
    const dateDistribution: Record<string, number> = {};
    const decadeDistribution: Record<string, number> = {};
    const directorCount: Record<string, number> = {};
    let totalRuntime = 0;
    const genreCount: Record<string, number> = {};

    let oldestTitle = filtered[0];
    let newestTitle = filtered[0];

    filtered.forEach((r) => {
        const date = new Date(r.DateRated);

        const month = date.toLocaleString('default', { month: 'long' });
        monthlyStats[month] = (monthlyStats[month] || 0) + 1;

        const day = date.toLocaleString('default', { weekday: 'long' });
        dayDistribution[day] = (dayDistribution[day] || 0) + 1;

        const dateStr = date.toISOString().split('T')[0];
        dateDistribution[dateStr] = (dateDistribution[dateStr] || 0) + 1;

        ratingsDistribution[r.YourRating] = (ratingsDistribution[r.YourRating] || 0) + 1;
        const type = r.TitleType || 'Unknown';
        titleTypeDistribution[type] = (titleTypeDistribution[type] || 0) + 1;

        if (r.Runtime) totalRuntime += r.Runtime;

        if (r.Genres) {
            r.Genres.split(',').forEach((g) => {
                const trimmed = g.trim();
                genreCount[trimmed] = (genreCount[trimmed] || 0) + 1;
            });
        }

        if (r.Directors) {
            r.Directors.split(',').forEach((d) => {
                const trimmed = d.trim();
                directorCount[trimmed] = (directorCount[trimmed] || 0) + 1;
            });
        }

        if (r.Year) {
            const decade = Math.floor(r.Year / 10) * 10;
            const decadeStr = `${decade}s`;
            decadeDistribution[decadeStr] = (decadeDistribution[decadeStr] || 0) + 1;
        }

        if (r.Year && r.Year < (oldestTitle.Year || 9999)) oldestTitle = r;
        if (r.Year && r.Year > (newestTitle.Year || 0)) newestTitle = r;
    });

    const topGenres = Object.entries(genreCount)
        .map(([genre, count]) => ({ genre, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 5);

    const topDirectors = Object.entries(directorCount)
        .map(([name, count]) => ({ name, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 5);

    const topRatedMovies = [...filtered]
        .sort((a, b) => (b.YourRating || 0) - (a.YourRating || 0) || (b.IMDbRating || 0) - (a.IMDbRating || 0))
        .slice(0, 5);

    const lowestRatedMovies = [...filtered]
        .sort((a, b) => (a.YourRating || 0) - (b.YourRating || 0) || (a.IMDbRating || 0) - (b.IMDbRating || 0))
        .slice(0, 5);

    const sortedByDiff = [...filtered]
        .filter(m => m.YourRating && m.IMDbRating)
        .map(m => ({ movie: m, diff: m.YourRating - m.IMDbRating }))
        .sort((a, b) => b.diff - a.diff);

    const topContrarians = sortedByDiff.slice(0, 5);
    const bottomContrarians = sortedByDiff.slice(-5).reverse();
    const contrarianMovies = [...topContrarians, ...bottomContrarians];

    const mediaDiet = Object.entries(titleTypeDistribution)
        .map(([type, count]) => ({ type, count }))
        .sort((a, b) => b.count - a.count);

    const activeDayEntry = Object.entries(dayDistribution)
        .sort((a, b) => b[1] - a[1])[0];
    const activeDay = { day: activeDayEntry[0], count: activeDayEntry[1] };

    const bingeEntry = Object.entries(dateDistribution)
        .sort((a, b) => b[1] - a[1])[0];
    const bingeStreak = { date: bingeEntry[0], count: bingeEntry[1] };

    let ratingPersona = "The Fair Judge";
    if (averageRating > 8.5) ratingPersona = "The Optimist";
    else if (averageRating > 7.5) ratingPersona = "Cinema Lover";
    else if (averageRating < 5) ratingPersona = "The Tough Critic";
    else if (averageRating < 6.5) ratingPersona = "Hard to Please";

    return {
        year,
        totalTitles,
        averageRating,
        monthlyStats,
        topGenres,
        topDirectors,
        topRatedMovies,
        lowestRatedMovies,
        contrarianMovies,
        decadeDistribution,
        ratingsDistribution,
        totalRuntime,
        mediaDiet,
        activeDay,
        ratingPersona,
        oldestTitle,
        newestTitle,
        bingeStreak,
    };
};
