import { useState } from "react";
import AdminSidebar from "../components/AdminSidebar";

function AddDoctor() {

  const [name, setName] = useState("");
  const [specialty, setSpecialty] = useState("");
  const [experience, setExperience] = useState("");
  const [fee, setFee] = useState("");
  const [about, setAbout] = useState("");
  const [image, setImage] = useState("");

  const handleAddDoctor = async () => {

    const token = localStorage.getItem("token");

    if (!name || !specialty || !experience || !fee || !about || !image) {
      alert("Please fill all fields");
      return;
    }

    try {
      const res = await fetch("http://localhost:5000/api/doctors/add", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({
          name,
          specialty,
          experience,
          fee,
          about,
          image
        })
      });

      const data = await res.json();

      alert(data.message);

      // reset
      setName("");
      setSpecialty("");
      setExperience("");
      setFee("");
      setAbout("");
      setImage("");

    } catch (err) {
      alert("Error adding doctor");
    }
  };

  return (
    <div style={{ display: "flex" }}>

      <AdminSidebar />

      <div style={{ padding: "30px", width: "100%" }}>
        <h2>Add Doctor</h2>

        <input placeholder="Name" value={name} onChange={(e)=>setName(e.target.value)} /><br/><br/>
        <input placeholder="Specialty" value={specialty} onChange={(e)=>setSpecialty(e.target.value)} /><br/><br/>
        <input placeholder="Experience" value={experience} onChange={(e)=>setExperience(e.target.value)} /><br/><br/>
        <input placeholder="Fee" value={fee} onChange={(e)=>setFee(e.target.value)} /><br/><br/>
        <input placeholder="Image URL" value={image} onChange={(e)=>setImage(e.target.value)} /><br/><br/>

        <textarea placeholder="About" value={about} onChange={(e)=>setAbout(e.target.value)} /><br/><br/>

        <button onClick={handleAddDoctor}>Add Doctor</button>
      </div>

    </div>
  );
}

export default AddDoctor;