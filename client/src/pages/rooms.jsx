import { useEffect, useState } from "react";
import "./rooms.css";

const API = "http://localhost:5000";

function Rooms() {
  const [rooms, setRooms] = useState([]);
  const [selectedRoom, setSelectedRoom] = useState(null);

  const [studentName, setStudentName] = useState("");
  const [mobile, setMobile] = useState("");

  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");

  // ==========================================
  // LOAD ROOMS
  // ==========================================

  useEffect(() => {
    loadRooms();
  }, []);

  async function loadRooms() {
    try {
      const response = await fetch(`${API}/rooms`);

      if (!response.ok) {
        throw new Error("Failed to load rooms");
      }

      const data = await response.json();

      setRooms(data);
      setLoading(false);
    } catch (error) {
      console.error(error);
      setLoading(false);
      alert("Unable to load rooms");
    }
  }

  // ==========================================
  // SELECT ROOM
  // ==========================================

  function selectRoom(room) {
    setSelectedRoom(room);
    setStudentName("");
    setMobile("");
  }

  // ==========================================
  // BOOK ROOM
  // ==========================================

  async function bookRoom() {
    if (!selectedRoom) {
      alert("Please select a room");
      return;
    }

    if (selectedRoom.status === "Occupied") {
      alert("This room is already occupied");
      return;
    }

    if (!studentName.trim()) {
      alert("Please enter student name");
      return;
    }

    if (!mobile.trim()) {
      alert("Please enter mobile number");
      return;
    }

    if (mobile.length !== 10) {
      alert("Please enter a valid 10 digit mobile number");
      return;
    }

    try {
      const response = await fetch(`${API}/book-room`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          roomId: selectedRoom.id,
          name: studentName,
          mobile: mobile
        })
      });

      const data = await response.json();

      if (!response.ok) {
        alert(data.message || "Booking failed");
        return;
      }

      const updatedRoom = {
        ...selectedRoom,
        status: "Occupied"
      };

      setRooms((previousRooms) =>
        previousRooms.map((room) =>
          room.id === selectedRoom.id
            ? updatedRoom
            : room
        )
      );

      setSelectedRoom(updatedRoom);

      alert(
        `Room ${selectedRoom.number} booked successfully for ${studentName}`
      );

      setStudentName("");
      setMobile("");

    } catch (error) {
      console.error(error);
      alert("Server connection failed");
    }
  }

  // ==========================================
  // CHANGE ROOM STATUS
  // ==========================================

  async function changeRoomStatus(room, newStatus) {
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

      const data = await response.json();

      if (!response.ok) {
        alert(data.message || "Status update failed");
        return;
      }

      const updatedRoom = {
        ...room,
        status: newStatus
      };

      setRooms((previousRooms) =>
        previousRooms.map((item) =>
          item.id === room.id
            ? updatedRoom
            : item
        )
      );

      if (selectedRoom?.id === room.id) {
        setSelectedRoom(updatedRoom);
      }

    } catch (error) {
      console.error(error);
      alert("Server connection failed");
    }
  }

  // ==========================================
  // STATISTICS
  // ==========================================

  const totalRooms = rooms.length;

  const availableRooms = rooms.filter(
    (room) => room.status === "Available"
  ).length;

  const occupiedRooms = rooms.filter(
    (room) => room.status === "Occupied"
  ).length;

  // ==========================================
  // FILTER ROOMS
  // ==========================================

  const filteredRooms = rooms.filter((room) => {

    const matchesSearch =
      room.number
        .toString()
        .toLowerCase()
        .includes(search.toLowerCase()) ||
      room.type
        .toLowerCase()
        .includes(search.toLowerCase());

    const matchesFilter =
      filter === "All" ||
      room.status === filter;

    return matchesSearch && matchesFilter;
  });

  // ==========================================
  // LOADING
  // ==========================================

  if (loading) {
    return (
      <div className="rooms-page loading-page">
        <div className="loading-box">
          <div className="loading-icon">🏨</div>

          <h2>Loading Rooms...</h2>

          <p>
            Please wait while we load room information.
          </p>
        </div>
      </div>
    );
  }

  // ==========================================
  // PAGE
  // ==========================================

  return (
    <div className="rooms-page">

      {/* HEADER */}

      <section className="rooms-header">

        <div>

          <span className="rooms-label">
            HOSTEL MANAGEMENT
          </span>

          <h1>
            🏨 Room Management
          </h1>

          <p>
            Manage room availability, occupancy and
            bookings from one place.
          </p>

        </div>

        <div className="room-header-badge">
          <span>●</span>
          Live Room Status
        </div>

      </section>


      {/* STAT CARDS */}

      <section className="room-stats">

        <div className="room-stat-card">

          <div className="stat-icon">
            🏨
          </div>

          <div>
            <span>Total Rooms</span>
            <strong>{totalRooms}</strong>
          </div>

        </div>


        <div className="room-stat-card available-card">

          <div className="stat-icon">
            🟢
          </div>

          <div>
            <span>Available</span>
            <strong>{availableRooms}</strong>
          </div>

        </div>


        <div className="room-stat-card occupied-card">

          <div className="stat-icon">
            🔴
          </div>

          <div>
            <span>Occupied</span>
            <strong>{occupiedRooms}</strong>
          </div>

        </div>

      </section>


      {/* SEARCH + FILTER */}

      <section className="rooms-controls">

        <div className="room-search">

          <span>🔎</span>

          <input
            type="text"
            placeholder="Search room or room type..."
            value={search}
            onChange={(e) =>
              setSearch(e.target.value)
            }
          />

        </div>


        <div className="room-filters">

          <button
            className={
              filter === "All"
                ? "filter-button active"
                : "filter-button"
            }
            onClick={() => setFilter("All")}
          >
            All
          </button>

          <button
            className={
              filter === "Available"
                ? "filter-button active"
                : "filter-button"
            }
            onClick={() => setFilter("Available")}
          >
            Available
          </button>

          <button
            className={
              filter === "Occupied"
                ? "filter-button active"
                : "filter-button"
            }
            onClick={() => setFilter("Occupied")}
          >
            Occupied
          </button>

        </div>

      </section>


      {/* ROOM GRID */}

      <section className="room-grid">

        {filteredRooms.length === 0 ? (

          <div className="no-rooms">

            <div>🔎</div>

            <h2>
              No Rooms Found
            </h2>

            <p>
              Try changing your search or filter.
            </p>

          </div>

        ) : (

          filteredRooms.map((room) => (

            <div
              className={
                room.status === "Occupied"
                  ? "room-card occupied"
                  : "room-card"
              }
              key={room.id}
            >

              <div className="room-card-top">

                <div className="room-number">
                  Room {room.number}
                </div>

                <span
                  className={
                    room.status === "Occupied"
                      ? "status-badge occupied-status"
                      : "status-badge available-status"
                  }
                >
                  {room.status}
                </span>

              </div>


              <div className="room-visual">
                🛏️
              </div>


              <div className="room-info">

                <h2>
                  {room.type} Room
                </h2>

                <p>
                  Comfortable hostel accommodation
                </p>

                <div className="room-details">

                  <span>
                    👥 Capacity: {room.capacity}
                  </span>

                  <span>
                    🏠 Room {room.number}
                  </span>

                </div>

              </div>


              <div className="room-actions">

                <button
                  className="select-room-button"
                  onClick={() =>
                    selectRoom(room)
                  }
                >
                  View / Book
                </button>

                {room.status === "Occupied" && (

                  <button
                    className="available-button"
                    onClick={() =>
                      changeRoomStatus(
                        room,
                        "Available"
                      )
                    }
                  >
                    Mark Available
                  </button>

                )}

              </div>

            </div>

          ))

        )}

      </section>


      {/* BOOKING PANEL */}

      {selectedRoom && (

        <section className="booking-panel">

          <div className="booking-header">

            <div>

              <span>
                ROOM BOOKING
              </span>

              <h2>
                Room {selectedRoom.number}
              </h2>

            </div>

            <button
              className="close-booking"
              onClick={() =>
                setSelectedRoom(null)
              }
            >
              ✕
            </button>

          </div>


          <div className="booking-content">

            <div className="booking-room-info">

              <div className="large-room-icon">
                🛏️
              </div>

              <div>

                <h3>
                  {selectedRoom.type} Room
                </h3>

                <p>
                  Capacity: {selectedRoom.capacity}{" "}
                  {selectedRoom.capacity === 1
                    ? "Person"
                    : "People"}
                </p>

                <span
                  className={
                    selectedRoom.status === "Occupied"
                      ? "booking-status occupied-status"
                      : "booking-status available-status"
                  }
                >
                  ● {selectedRoom.status}
                </span>

              </div>

            </div>


            {selectedRoom.status === "Available" ? (

              <div className="booking-form">

                <label>
                  Student Name
                </label>

                <input
                  type="text"
                  placeholder="Enter student name"
                  value={studentName}
                  onChange={(e) =>
                    setStudentName(e.target.value)
                  }
                />


                <label>
                  Mobile Number
                </label>

                <input
                  type="tel"
                  placeholder="Enter 10 digit mobile number"
                  value={mobile}
                  maxLength="10"
                  onChange={(e) =>
                    setMobile(
                      e.target.value.replace(/\D/g, "")
                    )
                  }
                />


                <button
                  onClick={bookRoom}
                  className="confirm-booking"
                >
                  Confirm Booking →
                </button>

              </div>

            ) : (

              <div className="occupied-message">

                <span>
                  🔴
                </span>

                <div>

                  <h3>
                    Room Currently Occupied
                  </h3>

                  <p>
                    This room is not available for a
                    new booking.
                  </p>

                </div>

              </div>

            )}

          </div>

        </section>

      )}

    </div>
  );
}

export default Rooms;