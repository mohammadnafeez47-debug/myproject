import aboutImg from "../assets/frontend/about_image.png";

function About() {
  return (
    <div
      style={{
        maxWidth: "1000px",
        margin: "40px auto",
        padding: "0 20px",
        display: "flex",
        gap: "40px",
        alignItems: "center"
      }}
    >
      <img
        src={aboutImg}
        alt="About Hospital"
        style={{ width: "420px", borderRadius: "14px" }}
      />

      <div>
        <h1>About Us</h1>

        <p style={{ marginTop: "15px", color: "#555" }}>
          The Hospital and Doctor Appointment Management System is designed to
          simplify the process of booking medical appointments online.
        </p>

        <p style={{ marginTop: "10px", color: "#555" }}>
          Patients can browse available doctors, view their profiles, and book
          appointments without the need for physical visits or phone calls.
        </p>

        <p style={{ marginTop: "10px", color: "#555" }}>
          This system helps reduce waiting time, improves efficiency, and
          enhances the overall healthcare experience.
        </p>
      </div>
    </div>
  );
}

export default About;
