import { useEffect, useState } from "react";
import "./rooms.css";

const API = "http://localhost:5000";

function Rooms() {
  const [rooms, setRooms] = useState([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");

  const [showBooking, setShowBooking] = useState(false);

  const [booking, setBooking] = useState({
    name: "",
    mobile: "",
    room: "",
    checkin: ""
  });

  const fetchRooms = async () => {
    try {
      const response = await fetch(`${API}/rooms`);
      const data = await response.json();
      setRooms(data);
    } catch (error) {
      console.error("Failed to fetch rooms:", error);
    }
  };

  useEffect(() => {
    fetchRooms();
  }, []);

  const updateRoomStatus = async (id, currentStatus) => {
    const newStatus =
      currentStatus === "Available" ? "Occupied" : "Available";

    try {
      await fetch(`${API}/rooms/${id}/status`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          status: newStatus
        })
      });

      fetchRooms();
    } catch (error) {
      console.error("Failed to update room:", error);
    }
  };

  const openBooking = (roomNumber) => {
    setBooking({
      name: "",
      mobile: "",
      room: roomNumber,
      checkin: ""
    });

    setShowBooking(true);
  };

  const handleBookingChange = (e) => {
    setBooking({
      ...booking,
      [e.target.name]: e.target.value
    });
  };

  const submitBooking = async (e) => {
    e.preventDefault();

    try {
      const response = await fetch(`${API}/bookings`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(booking)
      });

      const data = await response.json();

      if (!response.ok) {
        alert(data.error || "Booking failed");
        return;
      }

      alert("✅ Booking submitted successfully!");

      setShowBooking(false);

      setBooking({
        name: "",
        mobile: "",
        room: "",
        checkin: ""
      });

    } catch (error) {
      console.error("Booking error:", error);
      alert("❌ Server connection failed");
    }
  };

  const filteredRooms = rooms.filter((room) => {
    const matchesSearch =
      room.number.toString().includes(search) ||
      room.type.toLowerCase().includes(search.toLowerCase());

    const matchesFilter =
      filter === "All" || room.status === filter;

    return matchesSearch && matchesFilter;
  });

  return (
    <div className="rooms-page">

      <div className="rooms-header">
        <div>
          <h1>🏠 Hostel Rooms</h1>
          <p>Find your perfect room and book your stay.</p>
        </div>
      </div>

      <div className="room-controls">

        <input
          type="text"
          placeholder="Search room..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <button
          className={filter === "All" ? "active-filter" : ""}
          onClick={() => setFilter("All")}
        >
          All
        </button>

        <button
          className={filter === "Available" ? "active-filter" : ""}
          onClick={() => setFilter("Available")}
        >
          Available
        </button>

        <button
          className={filter === "Occupied" ? "active-filter" : ""}
          onClick={() => setFilter("Occupied")}
        >
          Occupied
        </button>

      </div>

      <div className="rooms-grid">

        {filteredRooms.map((room) => (

          <div className="room-card" key={room.id}>

            <div className="room-top">
              <h2>Room {room.number}</h2>

              <span
                className={
                  room.status === "Available"
                    ? "status available"
                    : "status occupied"
                }
              >
                {room.status}
              </span>
            </div>

            <div className="room-info">
              <p>
                <strong>Type:</strong> {room.type}
              </p>

              <p>
                <strong>Capacity:</strong> {room.capacity}
              </p>
            </div>

            <div className="room-actions">

              {room.status === "Available" && (
                <button
                  className="book-btn"
                  onClick={() => openBooking(room.number)}
                >
                  🛏️ Book Now
                </button>
              )}

              <button
                className="status-btn"
                onClick={() =>
                  updateRoomStatus(room.id, room.status)
                }
              >
                {room.status === "Available"
                  ? "Mark Occupied"
                  : "Mark Available"}
              </button>

            </div>

          </div>

        ))}

      </div>

      {filteredRooms.length === 0 && (
        <div className="no-rooms">
          No rooms found.
        </div>
      )}

      {/* BOOKING MODAL */}

      {showBooking && (
        <div className="booking-overlay">

          <div className="booking-modal">

            <button
              className="close-booking"
              onClick={() => setShowBooking(false)}
            >
              ✕
            </button>

            <h2>🛏️ Book Room {booking.room}</h2>

            <p>Fill your details to request this room.</p>

            <form onSubmit={submitBooking}>

              <input
                type="text"
                name="name"
                placeholder="Full Name"
                value={booking.name}
                onChange={handleBookingChange}
                required
              />

              <input
                type="tel"
                name="mobile"
                placeholder="Mobile Number"
                value={booking.mobile}
                onChange={handleBookingChange}
                required
              />

              <input
                type="text"
                name="room"
                value={booking.room}
                readOnly
              />

              <label>Check-in Date</label>

              <input
                type="date"
                name="checkin"
                value={booking.checkin}
                onChange={handleBookingChange}
                required
              />

              <button
                type="submit"
                className="submit-booking"
              >
                Confirm Booking
              </button>

            </form>

          </div>

        </div>
      )}

    </div>
  );
}

export default Rooms;