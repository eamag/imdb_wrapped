import Papa from 'papaparse';
import type { IMDBRating, WrappedData } from './types';

const MONTHS = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
];

const WEEKDAYS = [
    'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday',
];

const normalizeHeader = (header: string): string =>
    header.replace(/\uFEFF/g, '').trim().toLowerCase().replace(/[\s_]+/g, '');

const formatLocalDate = (date: Date): string =>
    `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;

// Parses the calendar date from an ISO-like string as local time,
// so "2024-01-02" never shifts across a time zone boundary.
const parseLocalDate = (value: unknown): Date | null => {
    if (typeof value !== 'string') return null;
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value.trim());
    if (!match) return null;
    const year = Number(match[1]);
    const month = Number(match[2]);
    const day = Number(match[3]);
    if (month < 1 || month > 12 || day < 1 || day > 31) return null;
    const date = new Date(year, month - 1, day);
    if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) {
        return null;
    }
    return date;
};

const parseInteger = (value: string): number => {
    const parsed = Number(value.replace(/,/g, ''));
    return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : 0;
};

const parseDecimal = (value: string): number => {
    const parsed = Number(value.replace(/[\s,]/g, ''));
    return Number.isFinite(parsed) ? parsed : 0;
};

const isValidUserRating = (value: unknown): value is number =>
    typeof value === 'number' && Number.isInteger(value) && value >= 1 && value <= 10;

const hasImdbScore = (value: unknown): value is number =>
    typeof value === 'number' && Number.isFinite(value) && value >= 1 && value <= 10;

export const parseIMDBCSV = (text: string): IMDBRating[] => {
    const { data } = Papa.parse<Record<string, string>>(text.replace(/^\uFEFF/, ''), {
        header: true,
        skipEmptyLines: 'greedy',
        transformHeader: normalizeHeader,
    });

    const ratings: IMDBRating[] = [];

    for (const row of data) {
        if (!row || typeof row !== 'object') continue;

        const field = (...keys: string[]): string => {
            for (const key of keys) {
                const value = row[key];
                if (typeof value === 'string' && value.trim() !== '') return value.trim();
                if (typeof value === 'number' && Number.isFinite(value)) return String(value);
            }
            return '';
        };

        const id = field('const', 'titleid', 'imdbid');
        if (!/^tt\d+$/.test(id)) continue;

        const yourRating = Number(field('yourrating', 'yourratingvalue', 'rating'));
        if (!isValidUserRating(yourRating)) continue;

        const date = parseLocalDate(field('daterated', 'yourratingdate', 'rateddate'));
        if (!date) continue;

        const dateRated = formatLocalDate(date);

        const imdbScore = parseDecimal(field('imdbrating', 'imdbaveragerating'));

        ratings.push({
            const: id,
            YourRating: yourRating,
            DateRated: dateRated,
            Title: field('title', 'primarytitle', 'originaltitle') || id,
            OriginalTitle: field('originaltitle'),
            URL: field('url'),
            TitleType: field('titletype', 'type'),
            IMDbRating: hasImdbScore(imdbScore) ? imdbScore : 0,
            Runtime: parseInteger(field('runtime(mins)', 'runtime')),
            Year: parseInteger(field('year', 'releaseyear')),
            Genres: field('genres', 'genre'),
            NumVotes: parseInteger(field('numvotes', 'votes')),
            ReleaseDate: field('releasedate'),
            Directors: field('directors', 'director'),
            YourRatingDate: dateRated,
        });
    }

    return ratings;
};

export const getRatingYears = (ratings: IMDBRating[]): number[] => {
    const years = new Set<number>();
    for (const rating of ratings) {
        const date = parseLocalDate(rating.DateRated);
        if (date) years.add(date.getFullYear());
    }
    return [...years].sort((a, b) => b - a);
};

export const getWrappedData = (ratings: IMDBRating[], year: number): WrappedData | null => {
    const filtered = ratings.filter((rating) => {
        const date = parseLocalDate(rating.DateRated);
        return date !== null && date.getFullYear() === year && isValidUserRating(rating.YourRating);
    });

    if (filtered.length === 0) return null;

    const ratedTitles = [...filtered];
    const totalTitles = filtered.length;
    const averageRating = ratedTitles.length > 0
        ? ratedTitles.reduce((acc, curr) => acc + curr.YourRating, 0) / ratedTitles.length
        : 0;

    const monthlyStats: Record<string, number> = {};
    for (const month of MONTHS) monthlyStats[month] = 0;

    const ratingsDistribution: Record<number, number> = {};
    const titleTypeDistribution: Record<string, number> = Object.create(null);
    const dayDistribution: Record<string, number> = {};
    const dateDistribution: Record<string, number> = {};
    const decadeDistribution: Record<string, number> = {};
    const directorCount: Record<string, number> = Object.create(null);
    let totalRuntime = 0;
    const genreCount: Record<string, number> = Object.create(null);

    let oldestTitle = filtered[0];
    let newestTitle = filtered[0];

    filtered.forEach((rating) => {
        const date = parseLocalDate(rating.DateRated);
        if (!date) return;

        const month = MONTHS[date.getMonth()];
        monthlyStats[month] = (monthlyStats[month] || 0) + 1;

        const weekday = WEEKDAYS[date.getDay()];
        dayDistribution[weekday] = (dayDistribution[weekday] || 0) + 1;

        const dateStr = formatLocalDate(date);
        dateDistribution[dateStr] = (dateDistribution[dateStr] || 0) + 1;

        if (isValidUserRating(rating.YourRating)) {
            ratingsDistribution[rating.YourRating] = (ratingsDistribution[rating.YourRating] || 0) + 1;
        }

        const type = rating.TitleType || 'Unknown';
        titleTypeDistribution[type] = (titleTypeDistribution[type] || 0) + 1;

        if (typeof rating.Runtime === 'number' && rating.Runtime > 0) totalRuntime += rating.Runtime;

        if (typeof rating.Genres === 'string' && rating.Genres.trim() !== '') {
            rating.Genres.split(',').forEach((genre) => {
                const trimmed = genre.trim();
                if (trimmed !== '') genreCount[trimmed] = (genreCount[trimmed] || 0) + 1;
            });
        }

        if (typeof rating.Directors === 'string' && rating.Directors.trim() !== '') {
            rating.Directors.split(',').forEach((director) => {
                const trimmed = director.trim();
                if (trimmed !== '') directorCount[trimmed] = (directorCount[trimmed] || 0) + 1;
            });
        }

        if (typeof rating.Year === 'number' && rating.Year > 0) {
            const decade = Math.floor(rating.Year / 10) * 10;
            const decadeStr = `${decade}s`;
            decadeDistribution[decadeStr] = (decadeDistribution[decadeStr] || 0) + 1;

            if (!(oldestTitle.Year > 0) || rating.Year < oldestTitle.Year) oldestTitle = rating;
            if (!(newestTitle.Year > 0) || rating.Year > newestTitle.Year) newestTitle = rating;
        }
    });

    const topGenres = Object.entries(genreCount)
        .map(([genre, count]) => ({ genre, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 5);

    const topDirectors = Object.entries(directorCount)
        .map(([name, count]) => ({ name, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 5);

    const topRatedMovies = ratedTitles
        .sort((a, b) => b.YourRating - a.YourRating || (b.IMDbRating || 0) - (a.IMDbRating || 0))
        .slice(0, 5);

    const lowestRatedMovies = ratedTitles
        .sort((a, b) => a.YourRating - b.YourRating || (a.IMDbRating || 0) - (b.IMDbRating || 0))
        .slice(0, 5);

    const differences = filtered
        .filter((rating) => isValidUserRating(rating.YourRating) && hasImdbScore(rating.IMDbRating))
        .map((rating) => ({ movie: rating, diff: rating.YourRating - rating.IMDbRating }));

    const positiveDiffs = differences
        .filter((entry) => entry.diff > 0)
        .sort((a, b) => b.diff - a.diff)
        .slice(0, 5);

    const negativeDiffs = differences
        .filter((entry) => entry.diff < 0)
        .sort((a, b) => a.diff - b.diff)
        .slice(0, 5);

    const contrarianMovies = [...positiveDiffs, ...negativeDiffs];

    const mediaDiet = Object.entries(titleTypeDistribution)
        .map(([type, count]) => ({ type, count }))
        .sort((a, b) => b.count - a.count);

    const activeDayEntry = Object.entries(dayDistribution).sort((a, b) => b[1] - a[1])[0];
    const activeDay = { day: activeDayEntry[0], count: activeDayEntry[1] };

    const bingeEntry = Object.entries(dateDistribution).sort((a, b) => b[1] - a[1])[0];
    const bingeStreak = { date: bingeEntry[0], count: bingeEntry[1] };

    let ratingPersona = 'The Fair Judge';
    if (averageRating > 8.5) ratingPersona = 'The Optimist';
    else if (averageRating > 7.5) ratingPersona = 'Cinema Lover';
    else if (averageRating < 5) ratingPersona = 'The Tough Critic';
    else if (averageRating < 6.5) ratingPersona = 'Hard to Please';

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
