import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import Home from "./pages/home";
import Student from "./pages/student";
import Rooms from "./pages/rooms";
import Admin from "./pages/admin";
import Contact from "./pages/contact";
import Login from "./pages/login";

function ProtectedAdmin() {
  const isLoggedIn = localStorage.getItem("adminLoggedIn");

  if (isLoggedIn !== "true") {
    return <Navigate to="/login" replace />;
  }

  return <Admin />;
}

function App() {
  return (
    <BrowserRouter>
      <Routes>

        <Route path="/" element={<Home />} />

        <Route path="/student" element={<Student />} />

        <Route path="/rooms" element={<Rooms />} />

        <Route path="/contact" element={<Contact />} />

        <Route path="/login" element={<Login />} />

        <Route
          path="/admin"
          element={<ProtectedAdmin />}
        />

      </Routes>
    </BrowserRouter>
  );
}

export default App;