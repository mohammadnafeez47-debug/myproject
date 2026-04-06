import { Link } from "react-router-dom";

import dashboardIcon from "../assets/frontend/home_icon.svg";
import appointmentIcon from "../assets/frontend/appointment_icon.svg";
import addIcon from "../assets/frontend/add_icon.svg";
import doctorIcon from "../assets/frontend/people_icon.svg";

function AdminSidebar() {
  return (
    <div className="admin-sidebar">

      <h2 className="admin-title">Admin Panel</h2>

      <Link to="/admin/dashboard" className="admin-link">
        <img src={dashboardIcon} alt="" />
        Dashboard
      </Link>

      <Link to="/admin/appointments" className="admin-link">
        <img src={appointmentIcon} alt="" />
        Appointments
      </Link>

      <Link to="/admin/add-doctor" className="admin-link">
        <img src={addIcon} alt="" />
        Add Doctor
      </Link>

      <Link to="/admin/doctors" className="admin-link">
        <img src={doctorIcon} alt="" />
        Doctors List
      </Link>

    </div>
  );
}

export default AdminSidebar;