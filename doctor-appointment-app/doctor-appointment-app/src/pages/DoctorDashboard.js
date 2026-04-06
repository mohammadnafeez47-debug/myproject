import { useEffect, useState } from "react";

function DoctorDashboard() {
  const [appointments, setAppointments] = useState([]);

  const fetchAppointments = async () => {
    try {
      const response = await fetch(
        "http://localhost:5000/api/appointments"
      );
      const data = await response.json();
      setAppointments(data);
    } catch (error) {
      console.error(error);
    }
  };

  const markCompleted = async (id) => {
    try {
      await fetch(
        `http://localhost:5000/api/appointments/update/${id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({ status: "Completed" })
        }
      );

      fetchAppointments();
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    fetchAppointments();
  }, []);

  return (
    <div style={{ padding: "30px" }}>
      <h2>Doctor Dashboard</h2>

      {appointments
        .filter((appt) => appt.status === "Approved")
        .map((appt) => (
          <div
            key={appt._id}
            style={{
              border: "1px solid #ddd",
              padding: "15px",
              marginBottom: "15px",
              borderRadius: "8px"
            }}
          >
            <p><strong>Patient:</strong> {appt.patientName}</p>
            <p><strong>Date:</strong> {appt.date}</p>
            <p><strong>Problem:</strong> {appt.problem}</p>

            <p>
              <strong>Status:</strong>{" "}
              <span style={{ color: "blue" }}>
                {appt.status}
              </span>
            </p>

            <button
              onClick={() => markCompleted(appt._id)}
              style={{
                backgroundColor: "green",
                color: "#fff",
                padding: "6px 12px",
                border: "none",
                borderRadius: "5px",
                cursor: "pointer"
              }}
            >
              Mark as Completed
            </button>
          </div>
        ))}
    </div>
  );
}

export default DoctorDashboard;