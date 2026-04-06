import { useEffect, useState } from "react";
import AdminSidebar from "../components/AdminSidebar";

function AdminDoctors() {

  const [doctors, setDoctors] = useState([]);

  const fetchDoctors = () => {
    fetch("http://localhost:5000/api/doctors")
      .then(res => res.json())
      .then(data => setDoctors(data));
  };

  useEffect(() => {
    fetchDoctors();
  }, []);

  const handleDelete = async (id) => {

    const token = localStorage.getItem("token");

    if (!window.confirm("Delete this doctor?")) return;

    try {
      const res = await fetch(`http://localhost:5000/api/doctors/delete/${id}`, {
        method: "DELETE",
        headers: {
          "Authorization": `Bearer ${token}`
        }
      });

      const data = await res.json();

      alert(data.message);

      fetchDoctors(); // refresh list

    } catch (err) {
      alert("Delete failed");
    }
  };

  return (
    <div style={{ display: "flex" }}>

      <AdminSidebar />

      <div style={{ padding: "30px", width: "100%" }}>

        <h2>All Doctors</h2>

        <table border="1" cellPadding="10" style={{ width: "100%" }}>
          <thead>
            <tr>
              <th>Name</th>
              <th>Specialty</th>
              <th>Fee</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>
            {doctors.map(doc => (
              <tr key={doc._id}>
                <td>{doc.name}</td>
                <td>{doc.specialty}</td>
                <td>₹{doc.fee}</td>

                <td>
                  <button
                    onClick={() => handleDelete(doc._id)}
                    style={{ background: "red", color: "white" }}
                  >
                    Delete
                  </button>
                  <button 
                  onClick={()=> window.location.href='/admin/edit-doctor/${doc._id}'}>
                    Edit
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

export default AdminDoctors;