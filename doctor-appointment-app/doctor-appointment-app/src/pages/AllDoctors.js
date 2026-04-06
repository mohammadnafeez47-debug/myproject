import { useState, useEffect } from "react";
import { Link } from "react-router-dom";

import drRichard from "../assets/doctors/dr_richard.jpg";
import drEmily from "../assets/doctors/dr_emily.jpg";
import drSarah from "../assets/doctors/dr_sarah.jpg";
import drChristopher from "../assets/doctors/dr_christopher.jpg";
import drJennifer from "../assets/doctors/dr_jennifer.jpg";

function AllDoctors() {

  const [selectedSpecialty, setSelectedSpecialty] = useState("All");
  const [dbDoctors, setDbDoctors] = useState([]);

  // 🔥 STATIC DOCTORS
  const staticDoctors = [
    { id: "1", name: "Dr. Richard James", specialty: "General Physician", image: drRichard },
    { id: "2", name: "Dr. Emily Larson", specialty: "Gynecologist", image: drEmily },
    { id: "3", name: "Dr. Sarah Patel", specialty: "Dermatologist", image: drSarah },
    { id: "4", name: "Dr. Christopher Lee", specialty: "Pediatrician", image: drChristopher },
    { id: "5", name: "Dr. Jennifer Garcia", specialty: "Neurologist", image: drJennifer },
  ];

  // 🔥 FETCH DB DOCTORS
  useEffect(() => {
    fetch("http://localhost:5000/api/doctors")
      .then(res => res.json())
      .then(data => setDbDoctors(data))
      .catch(err => console.log(err));
  }, []);

  // 🔥 MERGE BOTH
  const allDoctors = [
    ...staticDoctors,
    ...dbDoctors.map(doc => ({
      id: doc._id,
      name: doc.name,
      specialty: doc.specialty,
      image: doc.image || "/default-doctor.png"
    }))
  ];

  // 🔥 SPECIALTIES
  const specialties = [
    "All",
    ...new Set(allDoctors.map(doc => doc.specialty))
  ];

  // 🔥 FILTER
  const filteredDoctors =
    selectedSpecialty === "All"
      ? allDoctors
      : allDoctors.filter((doc) => doc.specialty === selectedSpecialty);

  return (
    <div className="all-doctors-container">

      {/* SIDEBAR */}
      <div className="sidebar">
        <h3>Browse by Specialist</h3>

        {specialties.map((spec) => (
          <button
            key={spec}
            className={`specialty-btn ${selectedSpecialty === spec ? "active" : ""}`}
            onClick={() => setSelectedSpecialty(spec)}
          >
            {spec}
          </button>
        ))}
      </div>

      {/* DOCTORS */}
      <div className="doctors-grid">
        {filteredDoctors.map((doc) => (
          <div className="doctor-card" key={doc.id}>

            <img src={doc.image} alt={doc.name} />

            <p className="available">● Available</p>

            <h4>{doc.name}</h4>

            <p className="specialty">{doc.specialty}</p>

            <Link to={`/doctor/${doc.id}`}>
              <button className="book-btn">Book Appointment</button>
            </Link>

          </div>
        ))}
      </div>

    </div>
  );
}

export default AllDoctors;