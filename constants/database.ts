/**
 * SQLite Database - Lưu trữ phim và favorites
 */

import { TMDBMovie } from '@/constants/api';
import * as SQLite from 'expo-sqlite';

const DB_NAME = 'cinevault.db';

let db: SQLite.SQLiteDatabase | null = null;

export async function getDB(): Promise<SQLite.SQLiteDatabase> {
  if (!db) {
    db = await SQLite.openDatabaseAsync(DB_NAME);
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS movies (
        id INTEGER PRIMARY KEY,
        title TEXT NOT NULL,
        original_title TEXT,
        overview TEXT,
        poster_path TEXT,
        backdrop_path TEXT,
        release_date TEXT,
        vote_average REAL DEFAULT 0,
        vote_count INTEGER DEFAULT 0,
        popularity REAL DEFAULT 0,
        adult INTEGER DEFAULT 0,
        genre_ids TEXT,
        original_language TEXT,
        video INTEGER DEFAULT 0
      );

      CREATE TABLE IF NOT EXISTS favorites (
        movie_id INTEGER PRIMARY KEY,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS sync_info (
        key TEXT PRIMARY KEY,
        value TEXT
      );
    `);
  }
  return db;
}

// --- Movies ---

export async function insertMovies(movies: TMDBMovie[]) {
  const database = await getDB();
  await database.execAsync('DELETE FROM movies');
  for (const m of movies) {
    await database.runAsync(
      `INSERT OR REPLACE INTO movies (id, title, original_title, overview, poster_path, backdrop_path, release_date, vote_average, vote_count, popularity, adult, genre_ids, original_language, video)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      m.id, m.title, m.original_title, m.overview, m.poster_path, m.backdrop_path,
      m.release_date, m.vote_average, m.vote_count, m.popularity,
      m.adult ? 1 : 0, JSON.stringify(m.genre_ids ?? []), m.original_language, m.video ? 1 : 0
    );
  }
}

export async function getAllMovies(): Promise<TMDBMovie[]> {
  const database = await getDB();
  const rows: any[] = await database.getAllAsync('SELECT * FROM movies');
  return rows.map(row => ({
    ...row,
    adult: row.adult === 1,
    video: row.video === 1,
    genre_ids: JSON.parse(row.genre_ids || '[]'),
  }));
}

// --- Favorites ---

export async function getFavoriteIds(): Promise<Set<number>> {
  const database = await getDB();
  const rows: any[] = await database.getAllAsync('SELECT movie_id FROM favorites');
  return new Set(rows.map(r => r.movie_id));
}

export async function addFavorite(movieId: number) {
  const database = await getDB();
  await database.runAsync('INSERT OR IGNORE INTO favorites (movie_id) VALUES (?)', movieId);
}

export async function removeFavorite(movieId: number) {
  const database = await getDB();
  await database.runAsync('DELETE FROM favorites WHERE movie_id = ?', movieId);
}

// --- Sync info ---

export async function setSyncTime(timestamp: number) {
  const database = await getDB();
  await database.runAsync(
    'INSERT OR REPLACE INTO sync_info (key, value) VALUES (?, ?)',
    'last_sync', timestamp.toString()
  );
}

export async function getSyncTime(): Promise<number | null> {
  const database = await getDB();
  const row: any = await database.getFirstAsync('SELECT value FROM sync_info WHERE key = ?', 'last_sync');
  return row ? parseInt(row.value, 10) : null;
}
