const Database = require("better-sqlite3");

const db = new Database("hostel.db");

// ==================================================
// STUDENTS TABLE
// ==================================================

db.prepare(`
  CREATE TABLE IF NOT EXISTS students (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    mobile TEXT NOT NULL,
    room TEXT NOT NULL
  )
`).run();


// ==================================================
// ROOMS TABLE
// ==================================================

db.prepare(`
  CREATE TABLE IF NOT EXISTS rooms (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    number TEXT NOT NULL UNIQUE,
    type TEXT NOT NULL,
    capacity INTEGER NOT NULL,
    status TEXT NOT NULL DEFAULT 'Available'
  )
`).run();

// BOOKINGS TABLE
db.prepare(`
  CREATE TABLE IF NOT EXISTS bookings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    mobile TEXT NOT NULL,
    room TEXT NOT NULL,
    checkin TEXT NOT NULL,
    status TEXT DEFAULT 'Pending'
  )
`).run();
// ==================================================
// DEFAULT ROOMS
// ==================================================

const roomCount = db
  .prepare("SELECT COUNT(*) AS count FROM rooms")
  .get();

if (roomCount.count === 0) {

  const insertRoom = db.prepare(`
    INSERT INTO rooms
    (number, type, capacity, status)
    VALUES (?, ?, ?, ?)
  `);

  const addRooms = db.transaction(() => {

    insertRoom.run("101", "Single", 1, "Available");
    insertRoom.run("102", "Double", 2, "Occupied");
    insertRoom.run("103", "Triple", 3, "Available");
    insertRoom.run("104", "Single", 1, "Available");
    insertRoom.run("105", "Double", 2, "Available");
    insertRoom.run("106", "Triple", 3, "Occupied");
    insertRoom.run("107", "Single", 1, "Available");
    insertRoom.run("108", "Double", 2, "Available");

  });

  addRooms();
}


// ==================================================
// EXPORT DATABASE
// ==================================================

module.exports = db;
const enquiryTable = `
  CREATE TABLE IF NOT EXISTS enquiries (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    mobile TEXT NOT NULL,
    message TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`;

db.exec(enquiryTable);