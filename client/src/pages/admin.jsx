import { useEffect, useState } from "react";
import "./admin.css";

const API = "http://localhost:5000";

function Admin() {
  const [students, setStudents] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [enquiries, setEnquiries] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboard();
  }, []);
async function deleteEnquiry(id) {
  const confirmDelete = window.confirm(
    "Are you sure you want to delete this enquiry?"
  );

  if (!confirmDelete) return;

  try {
    const response = await fetch(
      `${API}/enquiries/${id}`,
      {
        method: "DELETE"
      }
    );

    if (!response.ok) {
      throw new Error("Failed to delete enquiry");
    }

    await loadDashboard();

  } catch (error) {
    console.error(error);
    alert("Unable to delete enquiry");
  }
}
  // ================= LOAD DASHBOARD =================

  async function loadDashboard() {
    try {
      const [
        studentsResponse,
        roomsResponse,
        enquiriesResponse
      ] = await Promise.all([
        fetch(`${API}/students`),
        fetch(`${API}/rooms`),
        fetch(`${API}/enquiries`)
      ]);

      const studentsData = await studentsResponse.json();
      const roomsData = await roomsResponse.json();
      const enquiriesData = await enquiriesResponse.json();

      setStudents(studentsData);
      setRooms(roomsData);
      setEnquiries(enquiriesData);

    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  }

  // ================= DELETE STUDENT =================

  async function deleteStudent(id) {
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

      await loadDashboard();

    } catch (error) {
      console.error(error);
      alert("Unable to delete student");
    }
  }

  // ================= EDIT STUDENT =================

  async function editStudent(student) {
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

    if (
      !name.trim() ||
      !mobile.trim() ||
      !room.trim()
    ) {
      alert("Please fill all fields");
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

      await loadDashboard();

    } catch (error) {
      console.error(error);
      alert("Unable to update student");
    }
  }

  // ================= ROOM STATUS =================

  async function toggleRoomStatus(room) {
    const newStatus =
      room.status === "Occupied"
        ? "Available"
        : "Occupied";

    try {
      const response = await fetch(
        `${API}/rooms/${room.id}/status`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            status: newStatus
          })
        }
      );

      if (!response.ok) {
        throw new Error("Failed to update room");
      }

      await loadDashboard();

    } catch (error) {
      console.error(error);
      alert("Unable to update room status");
    }
  }

  // ================= STATISTICS =================

  const totalStudents = students.length;

  const totalRooms = rooms.length;

  const availableRooms = rooms.filter(
    (room) => room.status === "Available"
  ).length;

  const occupiedRooms = rooms.filter(
    (room) => room.status === "Occupied"
  ).length;

  const totalEnquiries = enquiries.length;

  const occupancy =
    totalRooms > 0
      ? Math.round(
          (occupiedRooms / totalRooms) * 100
        )
      : 0;

  // ================= LOADING =================

  if (loading) {
    return (
      <div className="admin-page">

        <div className="admin-loading">

          <div>👨‍💼</div>

          <h2>
            Loading Dashboard...
          </h2>

          <p>
            Please wait...
          </p>

        </div>

      </div>
    );
  }

  return (
    <div className="admin-page">

      {/* ================= HEADER ================= */}

      <div className="admin-header">

        <div>

          <span className="admin-label">
            HOSTEL MANAGEMENT
          </span>

          <h1>
            👨‍💼 Admin Dashboard
          </h1>

          <p>
            Monitor students, rooms and hostel
            activity from one place.
          </p>

        </div>

        <div className="admin-header-actions">

          <button
            className="admin-refresh"
            onClick={loadDashboard}
          >
            🔄 Refresh
          </button>

          <div className="admin-live">

            <span>●</span>

            System Online

          </div>

        </div>

      </div>


      {/* ================= STAT CARDS ================= */}

      <div className="admin-stats">

        <div className="admin-card blue">

          <div className="admin-card-icon">
            👨‍🎓
          </div>

          <div>

            <span>
              Total Students
            </span>

            <strong>
              {totalStudents}
            </strong>

          </div>

        </div>


        <div className="admin-card purple">

          <div className="admin-card-icon">
            🏨
          </div>

          <div>

            <span>
              Total Rooms
            </span>

            <strong>
              {totalRooms}
            </strong>

          </div>

        </div>


        <div className="admin-card green">

          <div className="admin-card-icon">
            🟢
          </div>

          <div>

            <span>
              Available Rooms
            </span>

            <strong>
              {availableRooms}
            </strong>

          </div>

        </div>


        <div className="admin-card red">

          <div className="admin-card-icon">
            🔴
          </div>

          <div>

            <span>
              Occupied Rooms
            </span>

            <strong>
              {occupiedRooms}
            </strong>

          </div>

        </div>

      </div>


      {/* ================= MAIN GRID ================= */}

      <div className="admin-main-grid">

        {/* OCCUPANCY */}

        <div className="admin-section occupancy-section">

          <div className="section-heading">

            <div>

              <h2>
                📊 Room Occupancy
              </h2>

              <p>
                Current hostel room status
              </p>

            </div>

            <strong>
              {occupancy}%
            </strong>

          </div>


          <div className="progress-track">

            <div
              className="progress-fill"
              style={{
                width: `${occupancy}%`
              }}
            />

          </div>


          <div className="occupancy-details">

            <div>

              <span className="dot green-dot"></span>

              Available

              <strong>
                {availableRooms}
              </strong>

            </div>


            <div>

              <span className="dot red-dot"></span>

              Occupied

              <strong>
                {occupiedRooms}
              </strong>

            </div>

          </div>

        </div>


        {/* QUICK SUMMARY */}

        <div className="admin-section summary-section">

          <h2>
            ⚡ Quick Summary
          </h2>

          <div className="summary-item">

            <span>
              👨‍🎓 Registered Students
            </span>

            <strong>
              {totalStudents}
            </strong>

          </div>


          <div className="summary-item">

            <span>
              🏨 Total Rooms
            </span>

            <strong>
              {totalRooms}
            </strong>

          </div>


          <div className="summary-item">

            <span>
              🟢 Free Rooms
            </span>

            <strong>
              {availableRooms}
            </strong>

          </div>


          <div className="summary-item">

            <span>
              🔴 Booked Rooms
            </span>

            <strong>
              {occupiedRooms}
            </strong>

          </div>


          <div className="summary-item">

            <span>
              📩 Enquiries
            </span>

            <strong>
              {totalEnquiries}
            </strong>

          </div>

        </div>

      </div>


      {/* ================= RECENT STUDENTS ================= */}

      <div className="admin-section recent-section">

        <div className="section-heading">

          <div>

            <h2>
              👥 Recent Students
            </h2>

            <p>
              Latest registered hostel students
            </p>

          </div>

        </div>


        {students.length === 0 ? (

          <div className="empty-admin">

            <div>
              👨‍🎓
            </div>

            <h3>
              No Students Yet
            </h3>

            <p>
              Students will appear here after registration.
            </p>

          </div>

        ) : (

          <div className="student-table-wrapper">

            <table className="admin-table">

              <thead>

                <tr>

                  <th>
                    ID
                  </th>

                  <th>
                    Name
                  </th>

                  <th>
                    Mobile
                  </th>

                  <th>
                    Room
                  </th>

                  <th>
                    Action
                  </th>

                </tr>

              </thead>


              <tbody>

                {students
                  .slice(0, 5)
                  .map((student) => (

                  <tr key={student.id}>

                    <td>

                      <span className="student-id">
                        #{student.id}
                      </span>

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

                      <span className="room-tag">
                        Room {student.room}
                      </span>

                    </td>


                    <td>

                      <button
                        className="admin-edit"
                        onClick={() =>
                          editStudent(student)
                        }
                      >
                        ✏️ Edit
                      </button>


                      <button
                        className="admin-delete"
                        onClick={() =>
                          deleteStudent(student.id)
                        }
                      >
                        🗑️ Delete
                      </button>

                    </td>

                  </tr>

                ))}

              </tbody>

            </table>

          </div>

        )}

      </div>


      {/* ================= ROOM OVERVIEW ================= */}

      <div className="admin-section">

        <div className="section-heading">

          <div>

            <h2>
              🏠 Room Overview
            </h2>

            <p>
              Live status of all hostel rooms
            </p>

          </div>

        </div>


        <div className="admin-room-grid">

          {rooms.map((room) => (

            <div
              key={room.id}
              className={
                room.status === "Occupied"
                  ? "admin-room occupied-room"
                  : "admin-room available-room"
              }
            >

              <div className="admin-room-top">

                <strong>
                  Room {room.number}
                </strong>

                <span>
                  {room.status}
                </span>

              </div>


              <h3>
                {room.type} Room
              </h3>


              <p>
                👥 Capacity: {room.capacity}
              </p>


              <button
                className={
                  room.status === "Occupied"
                    ? "room-status-btn available-btn"
                    : "room-status-btn occupied-btn"
                }
                onClick={() =>
                  toggleRoomStatus(room)
                }
              >

                {room.status === "Occupied"
                  ? "🟢 Mark Available"
                  : "🔴 Mark Occupied"}

              </button>

            </div>

          ))}

        </div>

      </div>


      {/* ================= ENQUIRIES ================= */}

      <div className="admin-section enquiry-admin-section">

        <div className="section-heading">

          <div>

            <h2>
              📩 Recent Enquiries
            </h2>

            <p>
              Messages received from the Contact page
            </p>

          </div>

          <strong>
            {totalEnquiries}
          </strong>

        </div>


        {enquiries.length === 0 ? (

          <div className="empty-admin">

            <div>
              📩
            </div>

            <h3>
              No Enquiries Yet
            </h3>

            <p>
              Contact form enquiries will appear here.
            </p>

          </div>

        ) : (

          <div className="enquiry-list">

            {enquiries.slice(0, 10).map((enquiry) => (

              <div
                className="enquiry-item"
                key={enquiry.id}
              >
<button
  className="admin-delete enquiry-delete"
  onClick={() => deleteEnquiry(enquiry.id)}
>
  🗑️ Delete
</button>
                <div className="enquiry-top">

                  <div>

                    <h3>
                      👤 {enquiry.name}
                    </h3>

                    <span>
                      📱 {enquiry.mobile}
                    </span>

                  </div>

                  <small>
                    {enquiry.created_at}
                  </small>

                </div>


                <p>
                  {enquiry.message}
                </p>

              </div>

            ))}

          </div>

        )}

      </div>

    </div>
  );
}

export default Admin;