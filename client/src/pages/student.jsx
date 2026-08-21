import { useEffect, useState } from "react";
import "./student.css";

const API = "http://localhost:5000";

function Student() {
  const [student, setStudent] = useState({
    name: "",
    mobile: "",
    room: ""
  });

  const [students, setStudents] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [search, setSearch] = useState("");
  const [editIndex, setEditIndex] = useState(null);
  const [loading, setLoading] = useState(true);

  // ==========================================
  // LOAD STUDENTS + ROOMS
  // ==========================================

  useEffect(() => {
    async function loadData() {
      try {
        const [studentsResponse, roomsResponse] =
          await Promise.all([
            fetch(`${API}/students`),
            fetch(`${API}/rooms`)
          ]);

        if (!studentsResponse.ok || !roomsResponse.ok) {
          throw new Error("Failed to load data");
        }

        const studentsData = await studentsResponse.json();
        const roomsData = await roomsResponse.json();

        setStudents(studentsData);
        setRooms(roomsData);
        setLoading(false);

      } catch (error) {
        console.error(error);
        setLoading(false);
        alert("Server connection failed");
      }
    }

    loadData();
  }, []);

  // ==========================================
  // INPUT CHANGE
  // ==========================================

  function handleChange(e) {
  let value = e.target.value;

  if (e.target.name === "mobile") {
    value = value.replace(/\D/g, "").slice(0, 10);
  }

  setStudent({
    ...student,
    [e.target.name]: value
  });
}

  // ==========================================
  // UPDATE ROOM STATUS
  // ==========================================

  async function updateRoomStatus(roomNumber, status) {
    const room = rooms.find(
      (item) => item.number === roomNumber
    );

    if (!room) return;

    const response = await fetch(
      `${API}/rooms/${room.id}/status`,
      {
        method: "PUT",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ status })
      }
    );

    if (!response.ok) {
      throw new Error("Room status update failed");
    }

    setRooms((previousRooms) =>
      previousRooms.map((item) =>
        item.id === room.id
          ? { ...item, status }
          : item
      )
    );
  }

  // ==========================================
  // ADD / UPDATE STUDENT
  // ==========================================

  async function addStudent(e) {
    e.preventDefault();

    if (!student.name || !student.mobile || !student.room) if (!/^[0-9]{10}$/.test(student.mobile)) {
  alert("Please enter a valid 10 digit mobile number");
  return;
} {
      alert("Please fill all fields");
      return;
    }

    try {
      // ======================================
      // UPDATE STUDENT
      // ======================================

      if (editIndex !== null) {
        const oldStudent = students[editIndex];

        const response = await fetch(
          `${API}/students/${oldStudent.id}`,
          {
            method: "PUT",
            headers: {
              "Content-Type": "application/json"
            },
            body: JSON.stringify(student)
          }
        );

        const data = await response.json();

        if (!response.ok) {
          alert(data.message || "Update failed");
          return;
        }

        // If room changed
        if (oldStudent.room !== student.room) {
          await updateRoomStatus(
            oldStudent.room,
            "Available"
          );

          await updateRoomStatus(
            student.room,
            "Occupied"
          );
        }

        const updatedStudents = [...students];

        updatedStudents[editIndex] = {
          ...oldStudent,
          ...student
        };

        setStudents(updatedStudents);

        setStudent({
          name: "",
          mobile: "",
          room: ""
        });

        setEditIndex(null);

        alert("Student updated successfully");

        return;
      }

      // ======================================
      // ADD NEW STUDENT
      // ======================================

      const selectedRoom = rooms.find(
        (room) => room.number === student.room
      );

      if (!selectedRoom) {
        alert("Please select a valid room");
        return;
      }

      if (selectedRoom.status === "Occupied") {
        alert("This room is already occupied");
        return;
      }

      const response = await fetch(
        `${API}/students`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify(student)
        }
      );

      const data = await response.json();

      if (!response.ok) {
        alert(data.message || "Failed to add student");
        return;
      }

      // Mark room occupied
      await updateRoomStatus(
        student.room,
        "Occupied"
      );

      setStudents([
        ...students,
        {
          id: data.id,
          ...student
        }
      ]);

      setStudent({
        name: "",
        mobile: "",
        room: ""
      });

      alert("Student added successfully");

    } catch (error) {
      console.error(error);
      alert("Server connection failed");
    }
  }

  // ==========================================
  // DELETE STUDENT
  // ==========================================

  async function deleteStudent(index) {
    const selectedStudent = students[index];

    try {
      const response = await fetch(
        `${API}/students/${selectedStudent.id}`,
        {
          method: "DELETE"
        }
      );

      const data = await response.json();

      if (!response.ok) {
        alert(data.message || "Delete failed");
        return;
      }

      // Free student's room
      await updateRoomStatus(
        selectedStudent.room,
        "Available"
      );

      const updatedStudents = students.filter(
        (_, i) => i !== index
      );

      setStudents(updatedStudents);

      alert("Student deleted successfully");

    } catch (error) {
      console.error(error);
      alert("Server connection failed");
    }
  }

  // ==========================================
  // EDIT STUDENT
  // ==========================================

  function editStudent(index) {
    const selectedStudent = students[index];

    setStudent({
      name: selectedStudent.name,
      mobile: selectedStudent.mobile,
      room: selectedStudent.room
    });

    setEditIndex(index);
  }

  // ==========================================
  // CANCEL EDIT
  // ==========================================

  function cancelEdit() {
    setStudent({
      name: "",
      mobile: "",
      room: ""
    });

    setEditIndex(null);
  }

  // ==========================================
  // SEARCH
  // ==========================================

  const filteredStudents = students.filter(
    (item) =>
      item.name
        .toLowerCase()
        .includes(search.toLowerCase()) ||
      item.mobile.includes(search) ||
      item.room.includes(search)
  );

  // ==========================================
  // LOADING
  // ==========================================

  if (loading) {
    return (
      <div className="student-container">
        <h1>👨‍🎓 Student Management</h1>
        <p>Loading student data...</p>
      </div>
    );
  }

  // ==========================================
  // PAGE
  // ==========================================

  return (
    <div className="student-container">

      <h1>👨‍🎓 Student Management</h1>

      {/* ================= FORM ================= */}

      <form
        className="student-form"
        onSubmit={addStudent}
      >

        <input
          name="name"
          value={student.name}
          onChange={handleChange}
          placeholder="Student Name"
        />

        <input
  type="tel"
  name="mobile"
  value={student.mobile}
  onChange={handleChange}
  placeholder="Mobile Number"
  maxLength="10"
/>

        <select
          name="room"
          value={student.room}
          onChange={handleChange}
        >
          <option value="">
            Select Room
          </option>

          {rooms.map((room) => (
            <option
              key={room.id}
              value={room.number}
              disabled={
                room.status === "Occupied" &&
                !(
                  editIndex !== null &&
                  students[editIndex]?.room === room.number
                )
              }
            >
              Room {room.number} - {room.type} -{" "}
              {room.status}
            </option>
          ))}
        </select>

        <button type="submit">
          {editIndex !== null
            ? "Update Student"
            : "Add Student"}
        </button>

        {editIndex !== null && (
          <button
            type="button"
            onClick={cancelEdit}
          >
            Cancel
          </button>
        )}

      </form>

      {/* ================= SEARCH ================= */}

      <h2>Student List</h2>

      <input
        type="text"
        placeholder="Search Student..."
        value={search}
        onChange={(e) =>
          setSearch(e.target.value)
        }
      />

      {/* ================= TABLE ================= */}

      <table>

        <thead>
          <tr>
            <th>Name</th>
            <th>Mobile</th>
            <th>Room</th>
            <th>Fee Status</th>
            <th>Action</th>
          </tr>
        </thead>

        <tbody>

          {filteredStudents.length === 0 ? (

            <tr>
              <td colSpan="5">
                No students found
              </td>
            </tr>

          ) : (

            filteredStudents.map((item) => {

              const originalIndex =
                students.findIndex(
                  (studentItem) =>
                    studentItem.id === item.id
                );

              return (
                <tr key={item.id}>

                  <td>{item.name}</td>

                  <td>{item.mobile}</td>

                  <td>
                    Room {item.room}
                  </td>

                  <td>
                    <span>
                      Pending
                    </span>
                  </td>

                  <td>

                    <button
                      onClick={() =>
                        editStudent(originalIndex)
                      }
                    >
                      Edit
                    </button>

                    <button
                      onClick={() =>
                        deleteStudent(originalIndex)
                      }
                    >
                      Delete
                    </button>

                  </td>

                </tr>
              );
            })
          )}

        </tbody>

      </table>

    </div>
  );
}

export default Student;