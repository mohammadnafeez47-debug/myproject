import { useEffect, useState } from "react";
import AdminSidebar from "../components/AdminSidebar";

function AdminAppointments() {

  const [appointments, setAppointments] = useState([]);

  const fetchAppointments = () => {
    fetch("http://localhost:5000/api/appointments")
      .then(res => res.json())
      .then(data => setAppointments(data))
      .catch(err => console.log(err));
  };

  useEffect(() => {
    fetchAppointments();
  }, []);

  const updateStatus = async (id, status) => {
    try {

      await fetch(`http://localhost:5000/api/appointments/update/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ status })
      });

      fetchAppointments();

    } catch (error) {
      console.log(error);
    }
  };

  return (
    <div style={{ display: "flex" }}>

      <AdminSidebar />

      <div style={{ padding: "40px", width: "100%" }}>

        <h2>Manage Appointments</h2>

        <table className="admin-table">

          <thead>
            <tr>
              <th>Patient</th>
              <th>Doctor</th>
              <th>Problem</th>
              <th>Date</th>
              <th>Time</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>

            {appointments.map((a) => (

              <tr key={a._id}>

                <td>{a.patientName}</td>
                <td>{a.doctorName}</td>
                <td>{a.problem}</td>
                <td>{a.date}</td>
                <td>{a.time}</td>
                <td>{a.status}</td>

                <td>

                  <button
                    className="approve-btn"
                    onClick={() => updateStatus(a._id, "Approved")}
                  >
                    Approve
                  </button>

                  <button
                    className="cancel-btn"
                    onClick={() => updateStatus(a._id, "Cancelled")}
                  >
                    Cancel
                  </button>

                  <button
                    className="complete-btn"
                    onClick={() => updateStatus(a._id, "Completed")}
                  >
                    Complete
                  </button>

                </td>

              </tr>

            ))}

          </tbody>

        </table>

      </div>

    </div>
  );
}

export default AdminAppointments;