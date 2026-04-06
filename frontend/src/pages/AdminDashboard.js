import { useEffect, useState } from "react";
import AdminSidebar from "../components/AdminSidebar";

import doctorIcon from "../assets/frontend/doctor_icon.svg";
import appointmentIcon from "../assets/frontend/appointment_icon.svg";
import peopleIcon from "../assets/frontend/people_icon.svg";

function AdminDashboard() {

  const [appointments, setAppointments] = useState([]);

  useEffect(() => {
    fetch("http://localhost:5000/appointments")
      .then(res => res.json())
      .then(data => setAppointments(data))
      .catch(err => console.log(err));
  }, []);

  const totalAppointments = appointments.length;
  const totalPatients = new Set(appointments.map(a => a.email)).size;

  return (
    <div style={{ display: "flex" }}>

      <AdminSidebar />

      <div style={{ padding: "40px", width: "100%" }}>

        <h2>Admin Dashboard</h2>

        <div className="admin-cards">

          <div className="admin-card">
            <img src={doctorIcon} alt="" />
            <h3>Doctors</h3>
            <p>6</p>
          </div>

          <div className="admin-card">
            <img src={appointmentIcon} alt="" />
            <h3>Appointments</h3>
            <p>{totalAppointments}</p>
          </div>

          <div className="admin-card">
            <img src={peopleIcon} alt="" />
            <h3>Patients</h3>
            <p>{totalPatients}</p>
          </div>

        </div>

      </div>

    </div>
  );
}

export default AdminDashboard;