import { useParams, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";

import drRichard from "../assets/doctors/dr_richard.jpg";
import drEmily from "../assets/doctors/dr_emily.jpg";
import drSarah from "../assets/doctors/dr_sarah.jpg";
import drChristopher from "../assets/doctors/dr_christopher.jpg";
import drJennifer from "../assets/doctors/dr_jennifer.jpg";

function DoctorProfile() {

  const { id } = useParams();
  const navigate = useNavigate();

  const [dbDoctors, setDbDoctors] = useState([]);
  const [doctor, setDoctor] = useState(null);

  // 🔥 STATIC DOCTORS (UNCHANGED)
  const staticDoctors = [
    {
      id: "1",
      name: "Dr. Richard James",
      specialty: "General Physician",
      experience: "10+ Years Experience",
      about: "Dr. Richard is a highly experienced general physician providing primary healthcare.",
      image: drRichard,
      fee: 400,
      slots: ["10:00 AM", "11:30 AM", "2:00 PM"],
    },
    {
      id: "2",
      name: "Dr. Emily Larson",
      specialty: "Gynecologist",
      experience: "8+ Years Experience",
      about: "Dr. Emily specializes in women's health and pregnancy care.",
      image: drEmily,
      fee: 500,
      slots: ["9:30 AM", "12:00 PM", "4:00 PM"],
    },
    {
      id: "3",
      name: "Dr. Sarah Patel",
      specialty: "Dermatologist",
      experience: "7+ Years Experience",
      about: "Dr. Sarah treats skin conditions with modern dermatology techniques.",
      image: drSarah,
      fee: 450,
      slots: ["10:00 AM", "1:00 PM", "3:30 PM"],
    },
    {
      id: "4",
      name: "Dr. Christopher Lee",
      specialty: "Pediatrician",
      experience: "9+ Years Experience",
      about: "Dr. Christopher focuses on child healthcare and development.",
      image: drChristopher,
      fee: 350,
      slots: ["9:00 AM", "11:00 AM", "2:30 PM"],
    },
    {
      id: "5",
      name: "Dr. Jennifer Garcia",
      specialty: "Neurologist",
      experience: "11+ Years Experience",
      about: "Dr. Jennifer treats neurological disorders with advanced care.",
      image: drJennifer,
      fee: 600,
      slots: ["10:30 AM", "1:30 PM", "5:00 PM"],
    },
  ];

  // 🔥 FETCH DB DOCTORS
  useEffect(() => {
    fetch("http://localhost:5000/api/doctors")
      .then(res => res.json())
      .then(data => setDbDoctors(data));
  }, []);

  // 🔥 FIND DOCTOR (STATIC + DB)
  useEffect(() => {

    // check static first
    let found = staticDoctors.find(doc => doc.id === id);

    // if not found → check DB
    if (!found) {
      const dbDoc = dbDoctors.find(doc => doc._id === id);

      if (dbDoc) {
        found = {
          id: dbDoc._id,
          name: dbDoc.name,
          specialty: dbDoc.specialty,
          experience: dbDoc.experience || "Experience not specified",
          about: dbDoc.about || "No description available",
          image: `http://localhost:5000${dbDoc.image}`,
          fee: dbDoc.fee,
          slots: ["10:00 AM", "1:00 PM", "4:00 PM"] // default slots
        };
      }
    }

    setDoctor(found);

  }, [id, dbDoctors]);

  // 🔥 FORM STATES
  const [patientName, setPatientName] = useState("");
  const [problem, setProblem] = useState("");
  const [date, setDate] = useState("");
  const [selectedSlot, setSelectedSlot] = useState("");
  const [email, setEmail] = useState("");

  if (!doctor) return <h2>Doctor Not Found</h2>;

  // 🔥 BOOK APPOINTMENT
  const handleBooking = async () => {

    const token = localStorage.getItem("token");

    if (!token) {
      alert("Please login first");
      navigate("/login");
      return;
    }

    if (!patientName || !problem || !date || !selectedSlot || !email) {
      alert("Please fill all details");
      return;
    }

    try {
      const response = await fetch("http://localhost:5000/api/appointments/book", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({
          patientName,
          doctorName: doctor.name,
          problem,
          date,
          time: selectedSlot,
          email
        })
      });

      const data = await response.json();

      if (!response.ok) {
        alert(data.message);
        return;
      }

      alert("Appointment Booked Successfully 🎉");

      setPatientName("");
      setProblem("");
      setDate("");
      setSelectedSlot("");
      setEmail("");

    } catch (error) {
      alert("Booking Failed");
    }
  };

  return (
    <div className="main-container">

      <button onClick={() => navigate(-1)}>⬅ Back</button>

      <div className="profile-container">

        <div className="profile-left">
          <img src={doctor.image} alt={doctor.name} />
        </div>

        <div className="profile-right">
          <h2>{doctor.name}</h2>
          <p className="profile-speciality">{doctor.specialty}</p>
          <p>{doctor.experience}</p>
          <p className="profile-fee">Consultation Fee: ₹{doctor.fee}</p>

          <h3>About</h3>
          <p>{doctor.about}</p>
        </div>

      </div>

      {/* Booking */}
      <div className="booking-box">
        <h3>Book Appointment</h3>

        <input
          type="text"
          placeholder="Patient Name"
          value={patientName}
          onChange={(e) => setPatientName(e.target.value)}
        />

        <input
          type="email"
          placeholder="Your Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <input
          type="text"
          placeholder="Problem"
          value={problem}
          onChange={(e) => setProblem(e.target.value)}
        />

        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
        />

        <h4>Select Time Slot</h4>

        <div className="slot-container">
          {doctor.slots.map((slot) => (
            <button
              key={slot}
              className={`slot-btn ${selectedSlot === slot ? "active-slot" : ""}`}
              onClick={() => setSelectedSlot(slot)}
            >
              {slot}
            </button>
          ))}
        </div>

        <button className="profile-btn" onClick={handleBooking}>
          Confirm Appointment
        </button>

      </div>

    </div>
  );
}

export default DoctorProfile;