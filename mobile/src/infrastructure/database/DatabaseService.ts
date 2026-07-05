import * as SQLite from 'expo-sqlite';

export class DatabaseService {
  private static instance: DatabaseService;
  private db: SQLite.SQLiteDatabase | null = null;

  static getInstance(): DatabaseService {
    if (!DatabaseService.instance) {
      DatabaseService.instance = new DatabaseService();
    }
    return DatabaseService.instance;
  }

  async initialize(): Promise<void> {
    if (this.db) return;
    this.db = await SQLite.openDatabaseAsync('myapplepro.db');
    await this.createTables();
  }

  getDb(): SQLite.SQLiteDatabase {
    if (!this.db) throw new Error('Database not initialized');
    return this.db;
  }

  private async createTables(): Promise<void> {
    const db = this.getDb();
    await db.execAsync(`
      PRAGMA journal_mode = WAL;

      CREATE TABLE IF NOT EXISTS profiles (
        id TEXT PRIMARY KEY,
        role TEXT NOT NULL UNIQUE,
        device_id TEXT,
        password_hash TEXT,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS devices (
        id TEXT PRIMARY KEY,
        profile_id TEXT NOT NULL,
        device_name TEXT,
        device_model TEXT,
        os_version TEXT,
        ip_address TEXT,
        latitude REAL,
        longitude REAL,
        last_seen TEXT NOT NULL,
        created_at TEXT NOT NULL,
        FOREIGN KEY (profile_id) REFERENCES profiles(id)
      );

      CREATE TABLE IF NOT EXISTS keystroke_logs (
        id TEXT PRIMARY KEY,
        profile_id TEXT NOT NULL,
        device_id TEXT,
        content TEXT NOT NULL,
        context_app TEXT,
        logged_at TEXT NOT NULL,
        log_date TEXT NOT NULL,
        log_hour INTEGER NOT NULL,
        synced INTEGER DEFAULT 0,
        FOREIGN KEY (profile_id) REFERENCES profiles(id)
      );

      CREATE INDEX IF NOT EXISTS idx_logs_date ON keystroke_logs(log_date);
      CREATE INDEX IF NOT EXISTS idx_logs_profile ON keystroke_logs(profile_id);
      CREATE INDEX IF NOT EXISTS idx_logs_hour ON keystroke_logs(log_hour);
      CREATE INDEX IF NOT EXISTS idx_logs_device ON keystroke_logs(device_id);

      CREATE TABLE IF NOT EXISTS audio_recordings (
        id TEXT PRIMARY KEY,
        device_id TEXT NOT NULL,
        file_path TEXT NOT NULL,
        duration_ms INTEGER NOT NULL,
        recorded_at TEXT NOT NULL,
        FOREIGN KEY (device_id) REFERENCES devices(id)
      );

      CREATE INDEX IF NOT EXISTS idx_audio_device ON audio_recordings(device_id);

      CREATE TABLE IF NOT EXISTS device_screenshots (
        id TEXT PRIMARY KEY,
        device_id TEXT NOT NULL,
        file_path TEXT NOT NULL,
        captured_at TEXT NOT NULL,
        FOREIGN KEY (device_id) REFERENCES devices(id)
      );

      CREATE INDEX IF NOT EXISTS idx_screenshots_device ON device_screenshots(device_id);
    `);
    await this.runMigrations();
  }

  private async runMigrations(): Promise<void> {
    const db = this.getDb();
    const columns = await db.getAllAsync<{ name: string }>('PRAGMA table_info(devices)');
    const hasAddress = columns.some((c) => c.name === 'address');
    if (!hasAddress) {
      await db.execAsync('ALTER TABLE devices ADD COLUMN address TEXT');
    }
  }
}
