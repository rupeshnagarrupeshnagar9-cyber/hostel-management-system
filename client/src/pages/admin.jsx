import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./admin.css";

const API = "http://localhost:5000";

function Admin() {
  const navigate = useNavigate();

  const [students, setStudents] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [enquiries, setEnquiries] = useState([]);

  const logout = () => {
    localStorage.removeItem("adminLoggedIn");
    navigate("/login");
  };

  const fetchData = async () => {
    try {
      const [
        studentsRes,
        roomsRes,
        bookingsRes,
        enquiriesRes
      ] = await Promise.all([
        fetch(`${API}/students`),
        fetch(`${API}/rooms`),
        fetch(`${API}/bookings`),
        fetch(`${API}/enquiries`)
      ]);

      setStudents(await studentsRes.json());
      setRooms(await roomsRes.json());
      setBookings(await bookingsRes.json());
      setEnquiries(await enquiriesRes.json());

    } catch (error) {
      console.error("Failed to fetch admin data:", error);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // ==================================================
  // STUDENT ACTIONS
  // ==================================================

  const editStudent = async (student) => {
    const name = window.prompt(
      "Enter student name:",
      student.name
    );

    if (name === null) return;

    const mobile = window.prompt(
      "Enter mobile number:",
      student.mobile
    );

    if (mobile === null) return;

    const room = window.prompt(
      "Enter room number:",
      student.room
    );

    if (room === null) return;

    if (!name.trim() || !mobile.trim() || !room.trim()) {
      alert("All fields are required.");
      return;
    }

    try {
      const response = await fetch(
        `${API}/students/${student.id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            name: name.trim(),
            mobile: mobile.trim(),
            room: room.trim()
          })
        }
      );

      if (!response.ok) {
        throw new Error("Failed to update student");
      }

      alert("Student updated successfully.");

      fetchData();

    } catch (error) {
      console.error("Edit student error:", error);
      alert("Failed to update student.");
    }
  };


  const deleteStudent = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this student?"
    );

    if (!confirmDelete) return;

    try {
      const response = await fetch(
        `${API}/students/${id}`,
        {
          method: "DELETE"
        }
      );

      if (!response.ok) {
        throw new Error("Failed to delete student");
      }

      fetchData();

    } catch (error) {
      console.error("Delete student error:", error);
      alert("Failed to delete student.");
    }
  };

{/* ==================================================
    ROOMS
================================================== */}

<div className="admin-section">

  <div className="section-header">

    <div>
      <h2>🏠 Room Management</h2>

      <p>
        Monitor and manage hostel room status.
      </p>
    </div>

    <button
      onClick={fetchData}
      className="refresh-btn"
    >
      🔄 Refresh
    </button>

  </div>


  {rooms.length === 0 ? (

    <div className="empty-bookings">

      <h3>No rooms found</h3>

      <p>
        Hostel rooms will appear here.
      </p>

    </div>

  ) : (

    <div className="bookings-table-wrapper">

      <table className="bookings-table">

        <thead>

          <tr>
            <th>ID</th>
            <th>Room</th>
            <th>Type</th>
            <th>Capacity</th>
            <th>Status</th>
            <th>Action</th>
          </tr>

        </thead>


        <tbody>

          {rooms.map((room) => (

            <tr key={room.id}>

              <td>
                #{room.id}
              </td>

              <td>
                <strong>
                  Room {room.number}
                </strong>
              </td>

              <td>
                {room.type}
              </td>

              <td>
                {room.capacity}
              </td>

              <td>

                <span
                  className={`booking-status ${
                    room.status === "Available"
                      ? "confirmed"
                      : "cancelled"
                  }`}
                >
                  {room.status}
                </span>

              </td>

              <td>

                <button
                  className={
                    room.status === "Available"
                      ? "cancel-btn"
                      : "confirm-btn"
                  }
                  onClick={async () => {

                    const newStatus =
                      room.status === "Available"
                        ? "Occupied"
                        : "Available";

                    try {

                      const response = await fetch(
                        `${API}/rooms/${room.id}/status`,
                        {
                          method: "PUT",
                          headers: {
                            "Content-Type":
                              "application/json"
                          },
                          body: JSON.stringify({
                            status: newStatus
                          })
                        }
                      );

                      if (!response.ok) {
                        throw new Error(
                          "Failed to update room"
                        );
                      }

                      fetchData();

                    } catch (error) {

                      console.error(
                        "Room status error:",
                        error
                      );

                      alert(
                        "Failed to update room status."
                      );
                    }

                  }}
                >

                  {room.status === "Available"
                    ? "🔴 Mark Occupied"
                    : "🟢 Mark Available"}

                </button>

              </td>

            </tr>

          ))}

        </tbody>

      </table>

    </div>

  )}

</div>
  // ==================================================
  // BOOKING ACTIONS
  // ==================================================

  const confirmBooking = async (id) => {
    try {
      await fetch(`${API}/bookings/${id}/status`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          status: "Confirmed"
        })
      });

      fetchData();

    } catch (error) {
      console.error("Confirm booking error:", error);
    }
  };


  const cancelBooking = async (id) => {
    try {
      await fetch(`${API}/bookings/${id}/status`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          status: "Cancelled"
        })
      });

      fetchData();

    } catch (error) {
      console.error("Cancel booking error:", error);
    }
  };


  const deleteBooking = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this booking?"
    );

    if (!confirmDelete) return;

    try {
      await fetch(`${API}/bookings/${id}`, {
        method: "DELETE"
      });

      fetchData();

    } catch (error) {
      console.error("Delete booking error:", error);
    }
  };


  // ==================================================
  // ENQUIRY ACTION
  // ==================================================

  const deleteEnquiry = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this enquiry?"
    );

    if (!confirmDelete) return;

    try {
      await fetch(`${API}/enquiries/${id}`, {
        method: "DELETE"
      });

      fetchData();

    } catch (error) {
      console.error("Delete enquiry error:", error);
    }
  };


  // ==================================================
  // STATISTICS
  // ==================================================

  const totalStudents = students.length;
  const totalRooms = rooms.length;

  const availableRooms = rooms.filter(
    (room) => room.status === "Available"
  ).length;

  const occupiedRooms = rooms.filter(
    (room) => room.status === "Occupied"
  ).length;

  const occupancy =
    totalRooms > 0
      ? Math.round(
          (occupiedRooms / totalRooms) * 100
        )
      : 0;

  const pendingBookings = bookings.filter(
    (booking) => booking.status === "Pending"
  ).length;

  const confirmedBookings = bookings.filter(
    (booking) => booking.status === "Confirmed"
  ).length;


  return (
    <div className="admin-page">

      {/* ==================================================
          HEADER
      ================================================== */}

      <div className="admin-header">

        <div>
          <h1>👨‍💼 Admin Dashboard</h1>

          <p>
            Manage your hostel system from one place.
          </p>
        </div>


        <div className="admin-header-actions">

          <div className="system-status">
            🟢 System Online
          </div>

          <button
            className="logout-btn"
            onClick={logout}
          >
            🚪 Logout
          </button>

        </div>

      </div>


      {/* ==================================================
          STATS
      ================================================== */}

      <div className="admin-stats">

        <div className="stat-card">
          <h3>Students</h3>
          <strong>{totalStudents}</strong>
        </div>

        <div className="stat-card">
          <h3>Total Rooms</h3>
          <strong>{totalRooms}</strong>
        </div>

        <div className="stat-card">
          <h3>Available</h3>
          <strong>{availableRooms}</strong>
        </div>

        <div className="stat-card">
          <h3>Occupied</h3>
          <strong>{occupiedRooms}</strong>
        </div>

        <div className="stat-card">
          <h3>Occupancy</h3>
          <strong>{occupancy}%</strong>
        </div>

        <div className="stat-card">
          <h3>Bookings</h3>
          <strong>{bookings.length}</strong>
        </div>

        <div className="stat-card">
          <h3>Enquiries</h3>
          <strong>{enquiries.length}</strong>
        </div>

      </div>


      {/* ==================================================
          BOOKING SUMMARY
      ================================================== */}

      <div className="booking-summary">

        <div>
          <span>Pending Bookings</span>
          <strong>{pendingBookings}</strong>
        </div>

        <div>
          <span>Confirmed Bookings</span>
          <strong>{confirmedBookings}</strong>
        </div>

      </div>


      {/* ==================================================
          STUDENTS
      ================================================== */}

      <div className="admin-section">

        <div className="section-header">

          <div>
            <h2>👨‍🎓 Students</h2>

            <p>
              Manage registered hostel students.
            </p>
          </div>

          <button
            onClick={fetchData}
            className="refresh-btn"
          >
            🔄 Refresh
          </button>

        </div>


        {students.length === 0 ? (

          <div className="empty-bookings">

            <h3>No students found</h3>

            <p>
              Registered students will appear here.
            </p>

          </div>

        ) : (

          <div className="bookings-table-wrapper">

            <table className="bookings-table">

              <thead>

                <tr>
                  <th>ID</th>
                  <th>Name</th>
                  <th>Mobile</th>
                  <th>Room</th>
                  <th>Actions</th>
                </tr>

              </thead>


              <tbody>

                {students.map((student) => (

                  <tr key={student.id}>

                    <td>
                      #{student.id}
                    </td>

                    <td>
                      <strong>
                        {student.name}
                      </strong>
                    </td>

                    <td>
                      {student.mobile}
                    </td>

                    <td>
                      Room {student.room}
                    </td>

                    <td>

                      <div className="booking-actions">

                        <button
                          className="confirm-btn"
                          onClick={() =>
                            editStudent(student)
                          }
                        >
                          ✏️ Edit
                        </button>

                        <button
                          className="delete-btn"
                          onClick={() =>
                            deleteStudent(
                              student.id
                            )
                          }
                        >
                          🗑 Delete
                        </button>

                      </div>

                    </td>

                  </tr>

                ))}

              </tbody>

            </table>

          </div>

        )}

      </div>


      {/* ==================================================
          BOOKINGS
      ================================================== */}

      <div className="admin-section">

        <div className="section-header">

          <div>
            <h2>📋 Room Bookings</h2>

            <p>
              Manage customer room booking requests.
            </p>
          </div>

          <button
            onClick={fetchData}
            className="refresh-btn"
          >
            🔄 Refresh
          </button>

        </div>


        {bookings.length === 0 ? (

          <div className="empty-bookings">

            <h3>No bookings yet</h3>

            <p>
              New room bookings will appear here.
            </p>

          </div>

        ) : (

          <div className="bookings-table-wrapper">

            <table className="bookings-table">

              <thead>

                <tr>
                  <th>ID</th>
                  <th>Name</th>
                  <th>Mobile</th>
                  <th>Room</th>
                  <th>Check-in</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>

              </thead>


              <tbody>

                {bookings.map((booking) => (

                  <tr key={booking.id}>

                    <td>
                      #{booking.id}
                    </td>

                    <td>
                      {booking.name}
                    </td>

                    <td>
                      {booking.mobile}
                    </td>

                    <td>
                      <strong>
                        Room {booking.room}
                      </strong>
                    </td>

                    <td>
                      {booking.checkin}
                    </td>

                    <td>

                      <span
                        className={`booking-status ${
                          booking.status
                            ? booking.status.toLowerCase()
                            : "pending"
                        }`}
                      >
                        {booking.status || "Pending"}
                      </span>

                    </td>

                    <td>

                      <div className="booking-actions">

                        {booking.status === "Pending" && (
                          <>
                            <button
                              className="confirm-btn"
                              onClick={() =>
                                confirmBooking(
                                  booking.id
                                )
                              }
                            >
                              ✓ Confirm
                            </button>

                            <button
                              className="cancel-btn"
                              onClick={() =>
                                cancelBooking(
                                  booking.id
                                )
                              }
                            >
                              ✕ Cancel
                            </button>
                          </>
                        )}

                        <button
                          className="delete-btn"
                          onClick={() =>
                            deleteBooking(
                              booking.id
                            )
                          }
                        >
                          🗑 Delete
                        </button>

                      </div>

                    </td>

                  </tr>

                ))}

              </tbody>

            </table>

          </div>

        )}

      </div>


      {/* ==================================================
          CUSTOMER ENQUIRIES
      ================================================== */}

      <div className="admin-section">

        <div className="section-header">

          <div>
            <h2>📩 Customer Enquiries</h2>

            <p>
              Messages received from hostel visitors.
            </p>
          </div>

          <button
            onClick={fetchData}
            className="refresh-btn"
          >
            🔄 Refresh
          </button>

        </div>


        {enquiries.length === 0 ? (

          <div className="empty-bookings">

            <h3>No enquiries yet</h3>

            <p>
              Customer messages will appear here.
            </p>

          </div>

        ) : (

          <div className="enquiries-grid">

            {enquiries.map((enquiry) => (

              <div
                className="enquiry-card"
                key={enquiry.id}
              >

                <div className="enquiry-top">

                  <div>

                    <h3>
                      {enquiry.name}
                    </h3>

                    <p>
                      📱 {enquiry.mobile}
                    </p>

                  </div>

                  <span className="enquiry-id">
                    #{enquiry.id}
                  </span>

                </div>


                <div className="enquiry-message">

                  <p>
                    {enquiry.message}
                  </p>

                </div>


                <div className="enquiry-footer">

                  <span>
                    📩 Customer Enquiry
                  </span>

                  <button
                    className="delete-btn"
                    onClick={() =>
                      deleteEnquiry(
                        enquiry.id
                      )
                    }
                  >
                    🗑 Delete
                  </button>

                </div>

              </div>

            ))}

          </div>

        )}

      </div>

    </div>
  );
}

export default Admin;