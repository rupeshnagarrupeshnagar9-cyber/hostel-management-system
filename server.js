const express = require("express");
const cors = require("cors");
const db = require("./database");

const app = express();

app.use(cors());
app.use(express.json());


// ==================================================
// SERVER TEST
// ==================================================

app.get("/", (req, res) => {
  res.send("Hostel Management Server is Running");
});


// ==================================================
// STUDENT APIs
// ==================================================

// GET ALL STUDENTS
app.get("/students", (req, res) => {
  try {
    const students = db
      .prepare("SELECT * FROM students ORDER BY id DESC")
      .all();

    res.json(students);
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Failed to fetch students"
    });
  }
});


// ADD STUDENT
app.post("/students", (req, res) => {
  try {
    const { name, mobile, room } = req.body;

    if (!name || !mobile || !room) {
      return res.status(400).json({
        message: "All fields are required"
      });
    }

    const result = db
      .prepare(
        "INSERT INTO students (name, mobile, room) VALUES (?, ?, ?)"
      )
      .run(name, mobile, room);

    res.json({
      message: "Student added successfully",
      id: result.lastInsertRowid
    });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Failed to add student"
    });
  }
});


// DELETE STUDENT
app.delete("/students/:id", (req, res) => {
  try {
    const { id } = req.params;

    const result = db
      .prepare("DELETE FROM students WHERE id = ?")
      .run(id);

    if (result.changes === 0) {
      return res.status(404).json({
        message: "Student not found"
      });
    }

    res.json({
      message: "Student deleted successfully"
    });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Failed to delete student"
    });
  }
});


// UPDATE STUDENT
app.put("/students/:id", (req, res) => {
  try {
    const { id } = req.params;
    const { name, mobile, room } = req.body;

    if (!name || !mobile || !room) {
      return res.status(400).json({
        message: "All fields are required"
      });
    }

    const result = db
      .prepare(
        `UPDATE students
         SET name = ?, mobile = ?, room = ?
         WHERE id = ?`
      )
      .run(name, mobile, room, id);

    if (result.changes === 0) {
      return res.status(404).json({
        message: "Student not found"
      });
    }

    res.json({
      message: "Student updated successfully"
    });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Failed to update student"
    });
  }
});


// ==================================================
// ROOM APIs
// ==================================================

// GET ALL ROOMS
app.get("/rooms", (req, res) => {
  try {
    const rooms = db
      .prepare("SELECT * FROM rooms ORDER BY number ASC")
      .all();

    res.json(rooms);

  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Failed to fetch rooms"
    });
  }
});


// ==================================================
// BOOK ROOM
// STUDENT + ROOM STATUS TOGETHER
// ==================================================

app.post("/rooms/:id/book", (req, res) => {
  try {
    const { id } = req.params;
    const { name, mobile } = req.body;

    // CHECK INPUT
    if (!name || !mobile) {
      return res.status(400).json({
        message: "Student name and mobile are required"
      });
    }

    // FIND ROOM
    const room = db
      .prepare("SELECT * FROM rooms WHERE id = ?")
      .get(id);

    if (!room) {
      return res.status(404).json({
        message: "Room not found"
      });
    }

    // CHECK ROOM STATUS
    if (room.status === "Occupied") {
      return res.status(400).json({
        message: "Room is already occupied"
      });
    }

    // TRANSACTION
    const bookRoom = db.transaction(() => {

      // ADD STUDENT
      const studentResult = db
        .prepare(
          `INSERT INTO students
           (name, mobile, room)
           VALUES (?, ?, ?)`
        )
        .run(
          name.trim(),
          mobile.trim(),
          room.number
        );

      // CHANGE ROOM STATUS
      db
        .prepare(
          "UPDATE rooms SET status = 'Occupied' WHERE id = ?"
        )
        .run(id);

      return studentResult.lastInsertRowid;
    });

    const studentId = bookRoom();

    res.json({
      message: "Room booked successfully",
      studentId,
      room: {
        ...room,
        status: "Occupied"
      }
    });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Failed to book room"
    });
  }
});


// ==================================================
// UPDATE ROOM STATUS
// ==================================================

app.put("/rooms/:id/status", (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!status) {
      return res.status(400).json({
        message: "Status is required"
      });
    }

    if (
      status !== "Available" &&
      status !== "Occupied"
    ) {
      return res.status(400).json({
        message: "Invalid room status"
      });
    }

    const result = db
      .prepare(
        "UPDATE rooms SET status = ? WHERE id = ?"
      )
      .run(status, id);

    if (result.changes === 0) {
      return res.status(404).json({
        message: "Room not found"
      });
    }

    res.json({
      message: "Room status updated successfully"
    });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Failed to update room status"
    });
  }
});
// ==================================================
// ROOM BOOKING API
// ==================================================

app.post("/book-room", (req, res) => {
  try {
    const { roomId, name, mobile } = req.body;

    if (!roomId || !name || !mobile) {
      return res.status(400).json({
        message: "Room, student name and mobile are required"
      });
    }

    // CHECK ROOM
    const room = db
      .prepare("SELECT * FROM rooms WHERE id = ?")
      .get(roomId);

    if (!room) {
      return res.status(404).json({
        message: "Room not found"
      });
    }

    // CHECK OCCUPIED
    if (room.status === "Occupied") {
      return res.status(400).json({
        message: "Room is already occupied"
      });
    }

    // TRANSACTION
    const bookRoom = db.transaction(() => {

      // ADD STUDENT
      db.prepare(
        `INSERT INTO students (name, mobile, room)
         VALUES (?, ?, ?)`
      ).run(
        name,
        mobile,
        room.number
      );

      // UPDATE ROOM
      db.prepare(
        `UPDATE rooms
         SET status = ?
         WHERE id = ?`
      ).run(
        "Occupied",
        roomId
      );
    });

    bookRoom();

    res.json({
      message: "Room booked successfully",
      room: room.number,
      student: name
    });

  } catch (error) {

    console.error(error);

    res.status(500).json({
      message: "Room booking failed"
    });

  }
});

// ==================================================
// SERVER START
// ==================================================

const PORT = 5000;
// ================= ENQUIRY APIs =================

app.post("/enquiries", (req, res) => {
  // DELETE ENQUIRY
app.delete("/enquiries/:id", (req, res) => {
  try {
    const { id } = req.params;

    const result = db
      .prepare("DELETE FROM enquiries WHERE id = ?")
      .run(id);

    if (result.changes === 0) {
      return res.status(404).json({
        message: "Enquiry not found"
      });
    }

    res.json({
      message: "Enquiry deleted successfully"
    });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Failed to delete enquiry"
    });
  }
});
  try {
    const { name, mobile, message } = req.body;

    if (!name || !mobile || !message) {
      return res.status(400).json({
        message: "All fields are required"
      });
    }

    const stmt = db.prepare(`
      INSERT INTO enquiries (name, mobile, message)
      VALUES (?, ?, ?)
    `);

    const result = stmt.run(
      name.trim(),
      mobile.trim(),
      message.trim()
    );

    res.status(201).json({
      message: "Enquiry submitted successfully",
      id: result.lastInsertRowid
    });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Failed to save enquiry"
    });
  }
});


app.get("/enquiries", (req, res) => {
  try {
    const enquiries = db.prepare(`
      SELECT *
      FROM enquiries
      ORDER BY id DESC
    `).all();

    res.json(enquiries);

  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Failed to load enquiries"
    });
  }
});
app.listen(PORT, () => {
  console.log(
    `Server running on http://localhost:${PORT}`
  );
});