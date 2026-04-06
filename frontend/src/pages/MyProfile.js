import { useState } from "react";

function MyProfile() {
  const [email, setEmail] = useState("");
  const [appointments, setAppointments] = useState([]);
  const [searched, setSearched] = useState(false);

  const fetchAppointments = async () => {
    if (!email) {
      alert("Enter your email");
      return;
    }

    try {
      const response = await fetch(
        `http://localhost:5000/api/appointments/patient/${email}`
      );

      const data = await response.json();
      setAppointments(data);
      setSearched(true);

    } catch (error) {
      alert("Error fetching appointments");
    }
  };

  return (
    <div className="main-container">

      <h2>My Appointments</h2>

      <div style={{ marginBottom: "20px" }}>
        <input
          type="email"
          placeholder="Enter your registered email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <button onClick={fetchAppointments} style={{ marginLeft: "10px" }}>
          Check Status
        </button>
      </div>

      {searched && appointments.length === 0 && (
        <p>No appointments found.</p>
      )}

      {appointments.map((appt, index) => (
        <div
          key={index}
          style={{
            border: "1px solid #ddd",
            padding: "15px",
            marginBottom: "15px",
            borderRadius: "8px",
          }}
        >
          <p><strong>Doctor:</strong> {appt.doctorName}</p>
          <p><strong>Problem:</strong> {appt.problem}</p>
          <p><strong>Date:</strong> {appt.date}</p>
          <p>
            <strong>Status:</strong>{" "}
            <span
              style={{
                color:
                  appt.status === "Pending"
                    ? "orange"
                    : appt.status === "Approved"
                    ? "blue"
                    : "green",
              }}
            >
              {appt.status}
            </span>
          </p>
        </div>
      ))}

    </div>
  );
}

export default MyProfile;