import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import AdminSidebar from "../components/AdminSidebar";

function EditDoctor() {

  const { id } = useParams();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    specialty: "",
    experience: "",
    fee: "",
    about: "",
    image: ""
  });

  // Fetch doctor data
  useEffect(() => {
    fetch("http://localhost:5000/api/doctors")
      .then(res => res.json())
      .then(data => {
        const doc = data.find(d => d._id === id);
        if (doc) setForm(doc);
      });
  }, [id]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleUpdate = async () => {

    const token = localStorage.getItem("token");

    try {
      const res = await fetch(`http://localhost:5000/api/doctors/update/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify(form)
      });

      const data = await res.json();

      alert(data.message);

      navigate("/admin/doctors");

    } catch (err) {
      alert("Update failed");
    }
  };

  return (
    <div style={{ display: "flex" }}>

      <AdminSidebar />

      <div style={{ padding: "30px", width: "100%" }}>

        <h2>Edit Doctor</h2>

        <input name="name" value={form.name} onChange={handleChange} /><br/><br/>
        <input name="specialty" value={form.specialty} onChange={handleChange} /><br/><br/>
        <input name="experience" value={form.experience} onChange={handleChange} /><br/><br/>
        <input name="fee" value={form.fee} onChange={handleChange} /><br/><br/>
        <input name="image" value={form.image} onChange={handleChange} /><br/><br/>

        <textarea name="about" value={form.about} onChange={handleChange} /><br/><br/>

        <button onClick={handleUpdate}>
          Update Doctor
        </button>

      </div>

    </div>
  );
}

export default EditDoctor;