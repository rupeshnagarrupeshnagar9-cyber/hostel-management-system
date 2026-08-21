import { useState } from "react";
import { Link } from "react-router-dom";
import "./contact.css";

function Contact() {
  const [form, setForm] = useState({
    name: "",
    mobile: "",
    message: ""
  });

  const [submitted, setSubmitted] = useState(false);

  function handleChange(e) {
    let value = e.target.value;

    if (e.target.name === "mobile") {
      value = value.replace(/\D/g, "").slice(0, 10);
    }

    setForm({
      ...form,
      [e.target.name]: value
    });
  }

  async function handleSubmit(e) {
    e.preventDefault();

    if (!form.name || !form.mobile || !form.message) {
      alert("Please fill all fields");
      return;
    }

    if (!/^[0-9]{10}$/.test(form.mobile)) {
      alert("Please enter a valid 10 digit mobile number");
      return;
    }

    try {
      const response = await fetch(
        "http://localhost:5000/enquiries",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify(form)
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Failed to submit enquiry"
        );
      }

      setSubmitted(true);

      setForm({
        name: "",
        mobile: "",
        message: ""
      });

    } catch (error) {
      console.error(error);
      alert("Unable to submit enquiry. Please try again.");
    }
  }

  return (
    <div className="contact-page">

      {/* ================= HEADER ================= */}

      <section className="contact-header">

        <div>

          <span className="contact-label">
            HOSTEL MANAGEMENT
          </span>

          <h1>📞 Contact Hostel</h1>

          <p>
            Have a question about rooms, booking or hostel
            facilities? Contact our management team.
          </p>

        </div>

        <div className="contact-live">
          <span>●</span> Management Support
        </div>

      </section>


      {/* ================= CONTACT GRID ================= */}

      <section className="contact-grid">

        {/* INFORMATION */}

        <div className="contact-card">

          <div className="contact-card-icon">
            🏨
          </div>

          <h2>Hostel Information</h2>

          <p className="contact-description">
            Welcome to our hostel management portal.
            For room availability, student accommodation,
            booking and general enquiries, contact the
            hostel administration.
          </p>

          <div className="contact-info">

            <div className="contact-info-item">

              <span>📱</span>

              <div>
                <strong>Phone</strong>
                <p>+91 XXXXX XXXXX</p>
              </div>

            </div>


            <div className="contact-info-item">

              <span>📧</span>

              <div>
                <strong>Email</strong>
                <p>hostel@example.com</p>
              </div>

            </div>


            <div className="contact-info-item">

              <span>📍</span>

              <div>
                <strong>Address</strong>

                <p>
                  Hostel Main Branch
                  <br />
                  Rajasthan, India
                </p>

              </div>

            </div>


            <div className="contact-info-item">

              <span>🕐</span>

              <div>
                <strong>Office Hours</strong>

                <p>
                  Monday - Saturday
                  <br />
                  9:00 AM - 7:00 PM
                </p>

              </div>

            </div>

          </div>

        </div>


        {/* FORM */}

        <div className="contact-card enquiry-card">

          <div className="contact-card-icon">
            ✉️
          </div>

          <h2>Send Enquiry</h2>

          <p className="contact-description">
            Fill the form and our hostel team can
            contact you.
          </p>

          <form onSubmit={handleSubmit}>

            <div className="form-group">

              <label>Your Name</label>

              <input
                type="text"
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="Enter your name"
              />

            </div>


            <div className="form-group">

              <label>Mobile Number</label>

              <input
                type="tel"
                name="mobile"
                value={form.mobile}
                onChange={handleChange}
                placeholder="Enter 10 digit mobile number"
                maxLength="10"
              />

            </div>


            <div className="form-group">

              <label>Your Message</label>

              <textarea
                name="message"
                value={form.message}
                onChange={handleChange}
                placeholder="Write your enquiry..."
                rows="6"
              />

            </div>


            <button
              type="submit"
              className="contact-submit"
            >
              Send Enquiry →
            </button>

          </form>


          {submitted && (
            <div className="success-message">
              ✅ Enquiry submitted successfully!
            </div>
          )}

        </div>

      </section>


      {/* ================= QUICK ACTIONS ================= */}

      <section className="quick-actions">

        <Link
          to="/rooms"
          className="quick-card"
        >
          <span>🏨</span>
          <h3>Rooms</h3>
          <p>Check room availability</p>
        </Link>


        <Link
          to="/student"
          className="quick-card"
        >
          <span>👨‍🎓</span>
          <h3>Students</h3>
          <p>Manage hostel students</p>
        </Link>


        <Link
          to="/admin"
          className="quick-card"
        >
          <span>👨‍💼</span>
          <h3>Admin</h3>
          <p>Open management dashboard</p>
        </Link>

      </section>

    </div>
  );
}

export default Contact;