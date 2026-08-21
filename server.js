const express = require("express");
const cors = require("cors");
const db = require("./database");

const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());


// ==================================================
// SERVER TEST
// ==================================================

app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "RK Boys Hostel Management Server is Running"
  });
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
    console.error("GET STUDENTS ERROR:", error);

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
      .prepare(`
        INSERT INTO students
        (name, mobile, room)
        VALUES (?, ?, ?)
      `)
      .run(
        name.trim(),
        mobile.trim(),
        room.trim()
      );

    res.status(201).json({
      message: "Student added successfully",
      id: result.lastInsertRowid
    });

  } catch (error) {
    console.error("ADD STUDENT ERROR:", error);

    res.status(500).json({
      message: "Failed to add student"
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
      .prepare(`
        UPDATE students
        SET name = ?, mobile = ?, room = ?
        WHERE id = ?
      `)
      .run(
        name.trim(),
        mobile.trim(),
        room.trim(),
        id
      );

    if (result.changes === 0) {
      return res.status(404).json({
        message: "Student not found"
      });
    }

    res.json({
      message: "Student updated successfully"
    });

  } catch (error) {
    console.error("UPDATE STUDENT ERROR:", error);

    res.status(500).json({
      message: "Failed to update student"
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
    console.error("DELETE STUDENT ERROR:", error);

    res.status(500).json({
      message: "Failed to delete student"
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
      .prepare(`
        SELECT *
        FROM rooms
        ORDER BY CAST(number AS INTEGER) ASC
      `)
      .all();

    res.json(rooms);

  } catch (error) {
    console.error("GET ROOMS ERROR:", error);

    res.status(500).json({
      message: "Failed to fetch rooms"
    });
  }
});


// ==================================================
// BOOK ROOM - OLD SYSTEM
// ==================================================

app.post("/book-room", (req, res) => {
  try {
    const {
      roomId,
      name,
      mobile
    } = req.body;

    if (!roomId || !name || !mobile) {
      return res.status(400).json({
        message: "Room, student name and mobile are required"
      });
    }

    const cleanName = name.trim();
    const cleanMobile = mobile.trim();

    if (cleanName.length < 2) {
      return res.status(400).json({
        message: "Please enter a valid student name"
      });
    }

    if (!/^[0-9]{10}$/.test(cleanMobile)) {
      return res.status(400).json({
        message: "Please enter a valid 10 digit mobile number"
      });
    }

    const room = db
      .prepare(`
        SELECT *
        FROM rooms
        WHERE id = ?
      `)
      .get(roomId);

    if (!room) {
      return res.status(404).json({
        message: "Room not found"
      });
    }

    if (room.status === "Occupied") {
      return res.status(400).json({
        message: "Room is already occupied"
      });
    }

    const bookRoom = db.transaction(() => {

      const studentResult = db
        .prepare(`
          INSERT INTO students
          (name, mobile, room)
          VALUES (?, ?, ?)
        `)
        .run(
          cleanName,
          cleanMobile,
          room.number
        );

      db
        .prepare(`
          UPDATE rooms
          SET status = 'Occupied'
          WHERE id = ?
        `)
        .run(roomId);

      return studentResult.lastInsertRowid;
    });

    const studentId = bookRoom();

    res.status(201).json({
      success: true,
      message: "Room booked successfully",
      studentId,
      room: {
        ...room,
        status: "Occupied"
      },
      student: {
        name: cleanName,
        mobile: cleanMobile
      }
    });

  } catch (error) {
    console.error("BOOK ROOM ERROR:", error);

    res.status(500).json({
      success: false,
      message: "Room booking failed"
    });
  }
});


// ==================================================
// CHECKOUT / VACATE ROOM
// ==================================================

app.put("/rooms/:id/checkout", (req, res) => {
  try {
    const { id } = req.params;

    const room = db
      .prepare(`
        SELECT *
        FROM rooms
        WHERE id = ?
      `)
      .get(id);

    if (!room) {
      return res.status(404).json({
        message: "Room not found"
      });
    }

    const student = db
      .prepare(`
        SELECT *
        FROM students
        WHERE room = ?
        LIMIT 1
      `)
      .get(room.number);

    const checkoutRoom = db.transaction(() => {

      if (student) {
        db
          .prepare(`
            DELETE FROM students
            WHERE id = ?
          `)
          .run(student.id);
      }

      db
        .prepare(`
          UPDATE rooms
          SET status = 'Available'
          WHERE id = ?
        `)
        .run(id);
    });

    checkoutRoom();

    res.json({
      success: true,
      message: `Room ${room.number} is now available`,
      room: {
        ...room,
        status: "Available"
      },
      student: student || null
    });

  } catch (error) {
    console.error("CHECKOUT ROOM ERROR:", error);

    res.status(500).json({
      success: false,
      message: "Checkout failed"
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

    const room = db
      .prepare(`
        SELECT *
        FROM rooms
        WHERE id = ?
      `)
      .get(id);

    if (!room) {
      return res.status(404).json({
        message: "Room not found"
      });
    }

    // MAKE ROOM AVAILABLE
    if (status === "Available") {

      const releaseRoom = db.transaction(() => {

        db
          .prepare(`
            DELETE FROM students
            WHERE room = ?
          `)
          .run(room.number);

        db
          .prepare(`
            UPDATE rooms
            SET status = 'Available'
            WHERE id = ?
          `)
          .run(id);
      });

      releaseRoom();

      return res.json({
        success: true,
        message: `Room ${room.number} is now available`
      });
    }

    // MAKE ROOM OCCUPIED
    db
      .prepare(`
        UPDATE rooms
        SET status = 'Occupied'
        WHERE id = ?
      `)
      .run(id);

    res.json({
      success: true,
      message: `Room ${room.number} marked Occupied`
    });

  } catch (error) {
    console.error("ROOM STATUS ERROR:", error);

    res.status(500).json({
      message: "Failed to update room status"
    });
  }
});


// ==================================================
// ENQUIRY APIs
// ==================================================

// ADD ENQUIRY
app.post("/enquiries", (req, res) => {
  try {
    const {
      name,
      mobile,
      message
    } = req.body;

    if (!name || !mobile || !message) {
      return res.status(400).json({
        message: "All fields are required"
      });
    }

    const result = db
      .prepare(`
        INSERT INTO enquiries
        (name, mobile, message)
        VALUES (?, ?, ?)
      `)
      .run(
        name.trim(),
        mobile.trim(),
        message.trim()
      );

    res.status(201).json({
      success: true,
      message: "Enquiry submitted successfully",
      id: result.lastInsertRowid
    });

  } catch (error) {
    console.error("ADD ENQUIRY ERROR:", error);

    res.status(500).json({
      message: "Failed to save enquiry"
    });
  }
});


// GET ENQUIRIES
app.get("/enquiries", (req, res) => {
  try {
    const enquiries = db
      .prepare(`
        SELECT *
        FROM enquiries
        ORDER BY id DESC
      `)
      .all();

    res.json(enquiries);

  } catch (error) {
    console.error("GET ENQUIRIES ERROR:", error);

    res.status(500).json({
      message: "Failed to load enquiries"
    });
  }
});


// DELETE ENQUIRY
app.delete("/enquiries/:id", (req, res) => {
  try {
    const { id } = req.params;

    const result = db
      .prepare(`
        DELETE FROM enquiries
        WHERE id = ?
      `)
      .run(id);

    if (result.changes === 0) {
      return res.status(404).json({
        message: "Enquiry not found"
      });
    }

    res.json({
      success: true,
      message: "Enquiry deleted successfully"
    });

  } catch (error) {
    console.error("DELETE ENQUIRY ERROR:", error);

    res.status(500).json({
      message: "Failed to delete enquiry"
    });
  }
});


// ==================================================
// BOOKINGS APIs
// ==================================================

// GET ALL BOOKINGS
app.get("/bookings", (req, res) => {
  try {
    const bookings = db
      .prepare(`
        SELECT *
        FROM bookings
        ORDER BY id DESC
      `)
      .all();

    res.json(bookings);

  } catch (error) {
    console.error("GET BOOKINGS ERROR:", error);

    res.status(500).json({
      error: "Failed to fetch bookings"
    });
  }
});


// CREATE BOOKING
app.post("/bookings", (req, res) => {
  try {
    const {
      name,
      mobile,
      room,
      checkin
    } = req.body;

    if (!name || !mobile || !room || !checkin) {
      return res.status(400).json({
        error: "All fields are required"
      });
    }

    const result = db
      .prepare(`
        INSERT INTO bookings
        (name, mobile, room, checkin)
        VALUES (?, ?, ?, ?)
      `)
      .run(
        name.trim(),
        mobile.trim(),
        room.trim(),
        checkin
      );

    res.status(201).json({
      message: "Booking created successfully",
      bookingId: result.lastInsertRowid
    });

  } catch (error) {
    console.error("CREATE BOOKING ERROR:", error);

    res.status(500).json({
      error: "Failed to create booking"
    });
  }
});


// UPDATE BOOKING STATUS
app.put("/bookings/:id/status", (req, res) => {
  try {
    const { status } = req.body;
    const { id } = req.params;

    if (
      status !== "Pending" &&
      status !== "Confirmed" &&
      status !== "Cancelled"
    ) {
      return res.status(400).json({
        error: "Invalid booking status"
      });
    }

    const booking = db
      .prepare(`
        SELECT *
        FROM bookings
        WHERE id = ?
      `)
      .get(id);

    if (!booking) {
      return res.status(404).json({
        error: "Booking not found"
      });
    }

    db
      .prepare(`
        UPDATE bookings
        SET status = ?
        WHERE id = ?
      `)
      .run(status, id);

    // CONFIRM BOOKING → OCCUPIED
    if (status === "Confirmed") {
      db
        .prepare(`
          UPDATE rooms
          SET status = 'Occupied'
          WHERE number = ?
        `)
        .run(booking.room);
    }

    // CANCEL BOOKING → AVAILABLE
    if (status === "Cancelled") {
      db
        .prepare(`
          UPDATE rooms
          SET status = 'Available'
          WHERE number = ?
        `)
        .run(booking.room);
    }

    res.json({
      success: true,
      message: "Booking status updated successfully"
    });

  } catch (error) {
    console.error("UPDATE BOOKING ERROR:", error);

    res.status(500).json({
      error: "Failed to update booking status"
    });
  }
});


// DELETE BOOKING
app.delete("/bookings/:id", (req, res) => {
  try {
    const { id } = req.params;

    const result = db
      .prepare(`
        DELETE FROM bookings
        WHERE id = ?
      `)
      .run(id);

    if (result.changes === 0) {
      return res.status(404).json({
        error: "Booking not found"
      });
    }

    res.json({
      success: true,
      message: "Booking deleted successfully"
    });

  } catch (error) {
    console.error("DELETE BOOKING ERROR:", error);

    res.status(500).json({
      error: "Failed to delete booking"
    });
  }
});


// ==================================================
// SERVER START
// ==================================================

app.listen(PORT, () => {

  console.log(`
========================================
 RK BOYS HOSTEL MANAGEMENT SERVER
========================================
 Server: http://localhost:${PORT}
 Status: ONLINE
========================================
  `);

});