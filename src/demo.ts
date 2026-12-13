// Synthetic IMDb ratings export used by the landing page demo.
// 36 well-known titles: 24 rated in the current calendar year, 12 in the
// preceding one, with dates derived from the real current year at load time.

const CURRENT_YEAR = new Date().getFullYear();
const PREVIOUS_YEAR = CURRENT_YEAR - 1;

// [tt id, your rating, month-day, title, type, IMDb score, mins, release year, genres, votes, release date, directors]
type Entry = [
    string, number, string, string, string, number, number, number, string, number, string, string,
];

const CURRENT: Entry[] = [
    ['tt0068646', 10, '01-06', 'The Godfather', 'Movie', 9.2, 175, 1972, 'Crime,Drama', 2100000, '1972-03-24', 'Francis Ford Coppola'],
    ['tt0054215', 8, '01-19', 'Psycho', 'Movie', 8.5, 109, 1960, 'Horror,Thriller', 750000, '1960-09-08', 'Alfred Hitchcock'],
    ['tt0078748', 8, '02-09', 'Alien', 'Movie', 8.5, 117, 1979, 'Horror,Sci-Fi', 900000, '1979-05-25', 'Ridley Scott'],
    ['tt0081503', 7, '03-14', 'The Shining', 'Movie', 8.4, 146, 1980, 'Drama,Horror', 1050000, '1980-05-23', 'Stanley Kubrick'],
    ['tt0107290', 6, '03-29', 'Jurassic Park', 'Movie', 8.2, 127, 1993, 'Adventure,Sci-Fi', 1300000, '1993-06-11', 'Steven Spielberg'],
    ['tt0088763', 9, '04-12', 'Back to the Future', 'Movie', 8.5, 116, 1985, 'Adventure,Comedy,Sci-Fi', 1500000, '1985-07-03', 'Robert Zemeckis'],
    ['tt0114369', 8, '05-03', 'Se7en', 'Movie', 8.6, 127, 1995, 'Crime,Drama,Mystery', 2100000, '1995-09-22', 'David Fincher'],
    ['tt0133093', 9, '05-17', 'The Matrix', 'Movie', 8.7, 136, 1999, 'Action,Sci-Fi', 2200000, '1999-03-31', 'Lana Wachowski, Lilly Wachowski'],
    ['tt0062622', 4, '06-07', '2001: A Space Odyssey', 'Movie', 8.3, 149, 1968, 'Adventure,Sci-Fi', 700000, '1968-05-15', 'Stanley Kubrick'],
    ['tt0083658', 7, '06-21', 'Blade Runner', 'Movie', 8.1, 117, 1982, 'Action,Drama,Sci-Fi', 950000, '1982-06-25', 'Ridley Scott'],
    ['tt1375666', 9, '07-05', 'Inception', 'Movie', 8.8, 148, 2010, 'Action,Adventure,Sci-Fi', 2600000, '2010-07-16', 'Christopher Nolan'],
    ['tt0816692', 8, '07-19', 'Interstellar', 'Movie', 8.7, 169, 2014, 'Adventure,Drama,Sci-Fi', 2100000, '2014-11-07', 'Christopher Nolan'],
    ['tt0468569', 9, '08-02', 'The Dark Knight', 'Movie', 9.0, 152, 2008, 'Action,Crime,Drama', 2800000, '2008-07-18', 'Christopher Nolan'],
    ['tt2582802', 9, '08-16', 'Whiplash', 'Movie', 8.5, 106, 2014, 'Drama,Music', 1000000, '2014-10-10', 'Damien Chazelle'],
    ['tt2543164', 8, '09-06', 'Arrival', 'Movie', 7.9, 116, 2016, 'Drama,Sci-Fi', 750000, '2016-11-11', 'Denis Villeneuve'],
    ['tt4555426', 9, '09-20', 'Get Out', 'Movie', 7.8, 104, 2017, 'Horror,Mystery,Thriller', 700000, '2017-02-24', 'Jordan Peele'],
    ['tt4633694', 8, '10-04', 'Spider-Man: Into the Spider-Verse', 'Movie', 8.4, 117, 2018, 'Animation,Action,Adventure', 680000, '2018-12-14', 'Bob Persichetti, Peter Ramsey, Rodney Rothman'],
    ['tt6751660', 10, '10-11', 'Parasite', 'Movie', 8.5, 132, 2019, 'Drama,Thriller', 850000, '2019-05-30', 'Bong Joon Ho'],
    ['tt1160419', 8, '10-18', 'Dune', 'Movie', 8.0, 155, 2021, 'Action,Adventure,Sci-Fi', 850000, '2021-10-22', 'Denis Villeneuve'],
    ['tt6710474', 4, '10-25', 'Everything Everywhere All at Once', 'Movie', 7.8, 139, 2022, 'Action,Comedy,Sci-Fi', 650000, '2022-03-25', 'Daniel Kwan, Daniel Scheinert'],
    ['tt5673752', 8, '10-28', 'Piper', 'Short', 7.8, 6, 2016, 'Animation,Family', 60000, '2016-06-17', 'Alan Barillaro'],
    ['tt15398776', 8, '11-08', 'Oppenheimer', 'Movie', 8.3, 180, 2023, 'Biography,Drama,History', 900000, '2023-07-21', 'Christopher Nolan'],
    ['tt15239678', 9, '11-22', 'Dune: Part Two', 'Movie', 8.5, 166, 2024, 'Action,Adventure,Sci-Fi', 600000, '2024-03-01', 'Denis Villeneuve'],
    ['tt0110912', 4, '12-13', 'Pulp Fiction', 'Movie', 8.9, 154, 1994, 'Crime,Drama', 2200000, '1994-10-14', 'Quentin Tarantino'],
];

const PREVIOUS: Entry[] = [
    ['tt0102926', 9, '01-12', 'The Silence of the Lambs', 'Movie', 8.6, 118, 1991, 'Crime,Drama,Thriller', 1700000, '1991-02-14', 'Jonathan Demme'],
    ['tt0245429', 9, '02-23', 'Spirited Away', 'Movie', 8.6, 125, 2001, 'Animation,Adventure,Family', 900000, '2001-07-20', 'Hayao Miyazaki'],
    ['tt1392190', 9, '03-09', 'Mad Max: Fury Road', 'Movie', 8.3, 106, 2015, 'Action,Adventure,Sci-Fi', 1000000, '2015-05-15', 'George Miller'],
    ['tt8946378', 8, '04-19', 'Knives Out', 'Movie', 7.9, 130, 2019, 'Comedy,Crime,Drama', 800000, '2019-11-27', 'Rian Johnson'],
    ['tt3783958', 7, '05-24', 'La La Land', 'Movie', 8.0, 128, 2016, 'Comedy,Drama,Music', 750000, '2016-12-09', 'Damien Chazelle'],
    ['tt1285016', 4, '06-14', 'The Social Network', 'Movie', 7.8, 120, 2010, 'Biography,Drama', 750000, '2010-10-01', 'David Fincher'],
    ['tt2380307', 8, '07-26', 'Coco', 'Movie', 8.4, 105, 2017, 'Animation,Adventure,Comedy', 600000, '2017-11-22', 'Lee Unkrich, Adrian Molina'],
    ['tt1856101', 8, '08-15', 'Blade Runner 2049', 'Movie', 8.0, 164, 2017, 'Action,Drama,Sci-Fi', 700000, '2017-10-06', 'Denis Villeneuve'],
    ['tt1798709', 9, '09-13', 'Her', 'Movie', 8.0, 126, 2013, 'Drama,Romance,Sci-Fi', 750000, '2013-12-18', 'Spike Jonze'],
    ['tt1745961', 7, '10-20', 'Top Gun: Maverick', 'Movie', 8.2, 130, 2022, 'Action,Drama', 850000, '2022-05-27', 'Joseph Kosinski'],
    ['tt1877830', 7, '11-16', 'The Batman', 'Movie', 7.8, 176, 2022, 'Action,Crime,Drama', 750000, '2022-03-04', 'Matt Reeves'],
    ['tt2278388', 9, '12-11', 'The Grand Budapest Hotel', 'Movie', 8.1, 99, 2014, 'Adventure,Comedy,Crime', 700000, '2014-03-28', 'Wes Anderson'],
];

const row = ([tt, rating, monthDay, title, type, score, mins, releaseYear, genres, votes, releaseDate, directors]: Entry, year: number): string =>
    [
        tt,
        rating,
        `${year}-${monthDay}`,
        title,
        `https://www.imdb.com/title/${tt}/`,
        type,
        score,
        mins,
        releaseYear,
        `"${genres}"`,
        votes,
        releaseDate,
        `"${directors}"`,
    ].join(',');

export const demoCSV = [
    'Const,Your Rating,Date Rated,Title,URL,Title Type,IMDb Rating,Runtime (mins),Year,Genres,Num Votes,Release Date,Directors',
    ...CURRENT.map((entry) => row(entry, CURRENT_YEAR)),
    ...PREVIOUS.map((entry) => row(entry, PREVIOUS_YEAR)),
].join('\n');
