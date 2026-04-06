import Database from 'better-sqlite3';
import path from 'path';

const dbPath = "C:\\Users\\DELL\\AppData\\Roaming\\Sonline LLC\\accomplish-dev.db";
const db = new Database(dbPath);

console.log("Checking skills table...");
const skills = db.prepare('SELECT id, name, command, is_enabled, file_path FROM skills').all();
console.log(JSON.stringify(skills, null, 2));

db.close();
