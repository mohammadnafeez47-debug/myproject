import { Link } from "react-router-dom";
import headerImg from "../assets/frontend/header_img.png";

// Doctor images
import drRichard from "../assets/doctors/dr_richard.jpg";
import drEmily from "../assets/doctors/dr_emily.jpg";
import drSarah from "../assets/doctors/dr_sarah.jpg";
import drChristopher from "../assets/doctors/dr_christopher.jpg";
import drJennifer from "../assets/doctors/dr_jennifer.jpg";

// Speciality icons
import generalIcon from "../assets/frontend/General_physician.svg";
import gyneIcon from "../assets/frontend/Gynecologist.svg";
import dermIcon from "../assets/frontend/Dermatologist.svg";
import pedIcon from "../assets/frontend/Pediatricians.svg";
import neuroIcon from "../assets/frontend/Neurologist.svg";

function Home() {

  const doctors = [
    {
      id: "1",
      name: "Dr. Richard James",
      speciality: "General Physician",
      image: drRichard,
    },
    {
      id: "2",
      name: "Dr. Emily Larson",
      speciality: "Gynecologist",
      image: drEmily,
    },
    {
      id: "3",
      name: "Dr. Sarah Patel",
      speciality: "Dermatologist",
      image: drSarah,
    },
    {
      id: "4",
      name: "Dr. Christopher Lee",
      speciality: "Pediatrician",
      image: drChristopher,
    },
    {
      id: "5",
      name: "Dr. Jennifer Garcia",
      speciality: "Neurologist",
      image: drJennifer,
    },
  ];

  return (
    <div className="main-container">

      {/* HERO SECTION */}
      <div className="hero-box">
        <div className="hero-content">
          <div className="hero-left">
            <h1>
              Book Appointment <br />
              With Trusted Doctors
            </h1>

            <p>
              Simply browse through our extensive list of trusted doctors,
              schedule your appointment hassle-free.
            </p>

            <Link to="/AllDoctors">
              <button className="hero-btn">
                Book Appointment →
              </button>
            </Link>
          </div>

          <div className="hero-right">
            <img src={headerImg} alt="Doctors" />
          </div>
        </div>
      </div>

      {/* SPECIALITY SECTION */}
      <div className="section">
        <h2>Find by Speciality</h2>
        <p>
          Simply browse through our extensive list of trusted doctors.
        </p>

        <div className="speciality-grid">

          <div className="speciality-card">
            <img src={generalIcon} alt="General" />
            <p>General Physician</p>
          </div>

          <div className="speciality-card">
            <img src={gyneIcon} alt="Gynecologist" />
            <p>Gynecologist</p>
          </div>

          <div className="speciality-card">
            <img src={dermIcon} alt="Dermatologist" />
            <p>Dermatologist</p>
          </div>

          <div className="speciality-card">
            <img src={pedIcon} alt="Pediatrician" />
            <p>Pediatrician</p>
          </div>

          <div className="speciality-card">
            <img src={neuroIcon} alt="Neurologist" />
            <p>Neurologist</p>
          </div>

        </div>
      </div>

      {/* TOP DOCTORS SECTION */}
      <div className="top-doctors">
        <h2>Top Doctors to Book</h2>
        <p>
          Simply browse through our extensive list of trusted doctors.
        </p>

        <div className="doctor-grid">
          {doctors.map((doc) => (
            <div className="doctor-card" key={doc.id}>

              <div className="doctor-image">
                <img src={doc.image} alt={doc.name} />
                <span className="status available">Available</span>
              </div>

              <div className="doctor-content">
                <h3>{doc.name}</h3>
                <p className="speciality">{doc.speciality}</p>

                <Link to={`/doctor/${doc.id}`}>
                  <button className="card-btn">
                    Book Appointment
                  </button>
                </Link>

              </div>

            </div>
          ))}
        </div>
      </div>

    </div>
  );
}

export default Home;