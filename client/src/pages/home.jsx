import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import "./home.css";

const API = "http://localhost:5000";

function Home() {
  const [rooms, setRooms] = useState([]);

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
    } catch (error) {
      console.error("Home rooms error:", error);
    }
  }

  const availableRooms = rooms.filter(
    (room) => room.status === "Available"
  );

  const displayRooms =
    availableRooms.length > 0
      ? availableRooms.slice(0, 3)
      : rooms.slice(0, 3);

  return (
    <div className="home-page">

      {/* ================= NAVBAR ================= */}

      <nav className="home-nav">

        <Link to="/" className="brand">

          <div className="brand-icon">
            H
          </div>

          <div>
            <strong>HostelHub</strong>
            <span>SMART LIVING</span>
          </div>

        </Link>


        <div className="nav-links">

          <Link to="/">
            Home
          </Link>

          <Link to="/rooms">
            Rooms
          </Link>

          <Link to="/student">
            Students
          </Link>

          <Link to="/admin">
            Admin
          </Link>

          <Link to="/contact">
            Contact
          </Link>

        </div>


        <Link
          to="/rooms"
          className="nav-button"
        >
          Book a Room
          <span>↗</span>
        </Link>

      </nav>


      {/* ================= HERO ================= */}

      <section className="hero-section">

        <div className="hero-content">

          <div className="hero-badge">

            <span className="badge-dot"></span>

            SMART HOSTEL MANAGEMENT

          </div>


          <h1>

            A Better Way
            <br />

            <span>
              To Live & Manage.
            </span>

          </h1>


          <p className="hero-description">

            Discover comfortable accommodation and manage
            your hostel experience through one simple,
            modern digital platform.

          </p>


          <div className="hero-buttons">

            <Link
              to="/rooms"
              className="primary-button"
            >
              Explore Rooms
              <span>↗</span>
            </Link>


            <Link
              to="/contact"
              className="secondary-button"
            >
              Contact Management
            </Link>

          </div>


          <div className="hero-trust">

            <div className="trust-item">

              <strong>24/7</strong>

              <span>
                Management
              </span>

            </div>


            <div className="trust-line"></div>


            <div className="trust-item">

              <strong>100%</strong>

              <span>
                Digital
              </span>

            </div>


            <div className="trust-line"></div>


            <div className="trust-item">

              <strong>Easy</strong>

              <span>
                Booking
              </span>

            </div>

          </div>

        </div>


        {/* ================= HERO VISUAL ================= */}

        <div className="hero-visual">

          <div className="hero-glow"></div>


          <div className="hero-dashboard">

            <div className="dashboard-top">

              <div>

                <span className="dashboard-label">
                  HOSTEL OVERVIEW
                </span>

                <h3>
                  Welcome Home
                </h3>

              </div>


              <div className="online-status">

                <span></span>

                Live

              </div>

            </div>


            <div className="dashboard-main-card">

              <div className="dashboard-card-icon">
                H
              </div>

              <div>

                <span>
                  Smart Management
                </span>

                <strong>
                  Everything in one place.
                </strong>

              </div>

            </div>


            <div className="dashboard-stats">

              <div className="dashboard-stat">

                <span>
                  ROOMS
                </span>

                <strong>
                  {rooms.length || "08"}
                </strong>

                <small>
                  Available & occupied
                </small>

              </div>


              <div className="dashboard-stat">

                <span>
                  BOOKING
                </span>

                <strong>
                  24/7
                </strong>

                <small>
                  Online access
                </small>

              </div>

            </div>


            <div className="dashboard-bottom">

              <span>
                Management System
              </span>


              <div className="mini-bars">

                <i></i>
                <i></i>
                <i></i>
                <i></i>
                <i></i>

              </div>

            </div>

          </div>


          {/* FLOATING CARD */}

          <div className="floating-card floating-one">

            <span className="floating-icon">
              ✓
            </span>

            <div>

              <strong>
                Easy Booking
              </strong>

              <small>
                Quick & simple
              </small>

            </div>

          </div>


          {/* FLOATING CARD */}

          <div className="floating-card floating-two">

            <span className="floating-icon">
              ⌂
            </span>

            <div>

              <strong>
                Comfort First
              </strong>

              <small>
                Built for students
              </small>

            </div>

          </div>

        </div>

      </section>


      {/* ================= FEATURES ================= */}

      <section className="home-section">

        <div className="section-heading">

          <span className="section-label">
            WHY HOSTELHUB
          </span>


          <h2>

            Everything You Need.
            <br />

            <span>
              Nothing You Don't.
            </span>

          </h2>


          <p>

            A clean and powerful system designed to make
            everyday hostel management effortless.

          </p>

        </div>


        <div className="feature-grid">


          <div className="feature-card feature-large">

            <div className="feature-number">
              01
            </div>

            <div className="feature-icon">
              ◉
            </div>

            <h3>
              Student Management
            </h3>

            <p>
              Keep student information organized,
              accessible and easy to manage from one place.
            </p>

            <Link to="/student">
              Manage Students
              <span>↗</span>
            </Link>

          </div>


          <div className="feature-card">

            <div className="feature-number">
              02
            </div>

            <div className="feature-icon">
              □
            </div>

            <h3>
              Smart Rooms
            </h3>

            <p>
              View room availability and occupancy
              with a clear, simple interface.
            </p>

            <Link to="/rooms">
              Explore Rooms
              <span>↗</span>
            </Link>

          </div>


          <div className="feature-card">

            <div className="feature-number">
              03
            </div>

            <div className="feature-icon">
              ◫
            </div>

            <h3>
              Admin Dashboard
            </h3>

            <p>
              Monitor hostel activity, occupancy,
              students and enquiries instantly.
            </p>

            <Link to="/admin">
              Open Dashboard
              <span>↗</span>
            </Link>

          </div>


          <div className="feature-card">

            <div className="feature-number">
              04
            </div>

            <div className="feature-icon">
              +
            </div>

            <h3>
              Simple & Organized
            </h3>

            <p>
              Everything stays structured so management
              remains fast and stress-free.
            </p>

            <Link to="/contact">
              Contact Us
              <span>↗</span>
            </Link>

          </div>

        </div>

      </section>


      {/* ================= ACCOMMODATION ================= */}

      <section className="rooms-preview">

        <div className="rooms-preview-content">

          <span className="section-label">
            ACCOMMODATION
          </span>


          <h2>

            Find a Space
            <br />

            <span>
              That Feels Like Home.
            </span>

          </h2>


          <p>

            Choose the room that fits your needs.
            From private spaces to shared accommodation,
            we make booking simple.

          </p>


          <Link
            to="/rooms"
            className="primary-button"
          >
            View Available Rooms
            <span>↗</span>
          </Link>

        </div>


        <div className="room-types">

          {displayRooms.length > 0 ? (

            displayRooms.map((room, index) => (

              <div
                className={
                  index === 1
                    ? "room-type-card featured-room"
                    : "room-type-card"
                }
                key={room.id}
              >

                <div className="room-card-top">

                  <span>
                    {String(index + 1).padStart(2, "0")}
                  </span>

                  <b>
                    {room.status === "Available"
                      ? "AVAILABLE"
                      : "OCCUPIED"}
                  </b>

                </div>


                <div
                  className={
                    room.capacity === 1
                      ? "bed-visual single-bed"
                      : room.capacity === 2
                      ? "bed-visual double-bed"
                      : "bed-visual triple-bed"
                  }
                >

                  {Array.from(
                    {
                      length: Math.min(room.capacity || 1, 3)
                    },
                    (_, bedIndex) => (
                      <span key={bedIndex}></span>
                    )
                  )}

                </div>


                <h3>
                  {room.type} Room
                </h3>


                <p>
                  Comfortable hostel accommodation
                  for {room.capacity}{" "}
                  {room.capacity === 1
                    ? "student"
                    : "students"}.
                </p>


                <div className="room-card-bottom">

                  <span>
                    {room.status}
                  </span>

                  <Link to="/rooms">
                    View →
                  </Link>

                </div>

              </div>

            ))

          ) : (

            <>

              <div className="room-type-card">

                <div className="room-card-top">

                  <span>
                    01
                  </span>

                  <b>
                    PRIVATE
                  </b>

                </div>


                <div className="bed-visual single-bed">
                  <span></span>
                </div>


                <h3>
                  Single Room
                </h3>


                <p>
                  Private and peaceful accommodation
                  for one student.
                </p>


                <div className="room-card-bottom">

                  <span>
                    1 Student
                  </span>

                  <Link to="/rooms">
                    View →
                  </Link>

                </div>

              </div>


              <div className="room-type-card featured-room">

                <div className="room-card-top">

                  <span>
                    02
                  </span>

                  <b>
                    POPULAR
                  </b>

                </div>


                <div className="bed-visual double-bed">

                  <span></span>
                  <span></span>

                </div>


                <h3>
                  Double Room
                </h3>


                <p>
                  Comfortable shared accommodation
                  for two students.
                </p>


                <div className="room-card-bottom">

                  <span>
                    2 Students
                  </span>

                  <Link to="/rooms">
                    View →
                  </Link>

                </div>

              </div>


              <div className="room-type-card">

                <div className="room-card-top">

                  <span>
                    03
                  </span>

                  <b>
                    SHARED
                  </b>

                </div>


                <div className="bed-visual triple-bed">

                  <span></span>
                  <span></span>
                  <span></span>

                </div>


                <h3>
                  Triple Room
                </h3>


                <p>
                  Spacious shared accommodation
                  for three students.
                </p>


                <div className="room-card-bottom">

                  <span>
                    3 Students
                  </span>

                  <Link to="/rooms">
                    View →
                  </Link>

                </div>

              </div>

            </>

          )}

        </div>

      </section>


      {/* ================= PROCESS ================= */}

      <section className="process-section">

        <div className="section-heading">

          <span className="section-label">
            SIMPLE PROCESS
          </span>


          <h2>

            From Search to Stay
            <br />

            <span>
              In Just a Few Steps.
            </span>

          </h2>

        </div>


        <div className="process-grid">


          <div className="process-item">

            <span>
              01
            </span>

            <div>

              <h3>
                Explore Rooms
              </h3>

              <p>
                Check available room types and
                find the right accommodation.
              </p>

            </div>

          </div>


          <div className="process-item">

            <span>
              02
            </span>

            <div>

              <h3>
                Book Your Room
              </h3>

              <p>
                Submit your details and reserve
                your preferred available room.
              </p>

            </div>

          </div>


          <div className="process-item">

            <span>
              03
            </span>

            <div>

              <h3>
                Start Living
              </h3>

              <p>
                Enjoy a comfortable and organized
                hostel experience.
              </p>

            </div>

          </div>

        </div>

      </section>


      {/* ================= CTA ================= */}

      <section className="home-cta">

        <div className="cta-content">

          <span className="section-label">
            READY WHEN YOU ARE
          </span>


          <h2>

            Your Better Hostel
            <br />

            Experience Starts Here.

          </h2>


          <p>

            Explore available rooms or talk to our
            management team today.

          </p>

        </div>


        <div className="cta-actions">

          <Link
            to="/rooms"
            className="primary-button"
          >
            Explore Rooms
            <span>↗</span>
          </Link>


          <Link
            to="/contact"
            className="cta-text-link"
          >
            Contact Management →
          </Link>

        </div>

      </section>


      {/* ================= FOOTER ================= */}

      <footer className="home-footer">


        <div className="footer-brand">

          <div className="brand-icon">
            H
          </div>


          <div>

            <strong>
              HostelHub
            </strong>

            <span>
              SMART HOSTEL MANAGEMENT
            </span>

          </div>

        </div>


        <div className="footer-links">

          <Link to="/rooms">
            Rooms
          </Link>

          <Link to="/student">
            Students
          </Link>

          <Link to="/admin">
            Admin
          </Link>

          <Link to="/contact">
            Contact
          </Link>

        </div>


        <p>
          © 2026 HostelHub. All rights reserved.
        </p>

      </footer>

    </div>
  );
}

export default Home;