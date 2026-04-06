import './App.css';
import { BrowserRouter, Routes, Route } from "react-router-dom";

import Navbar from "./components/Navbar";
import Footer from "./components/Footer";

import Home from "./pages/Home";
import About from "./pages/About";
import Login from "./pages/Login";
import Register from "./pages/Register";
import DoctorProfile from "./pages/DoctorProfile";
import DoctorLogin from "./pages/DoctorLogin";
import DoctorDashboard from "./pages/DoctorDashboard";
import AdminLogin from "./pages/AdminLogin";
import AdminDashboard from "./pages/AdminDashboard";
import AllDoctors from "./pages/AllDoctors";
import MyProfile from "./pages/MyProfile";
import AdminAppointment from "./pages/AdminAppointment";
import AddDoctor from './pages/AddDoctor';
import AdminDoctors from "./pages/AdminDoctors";
import EditDoctor from './pages/EditDoctor';
import Prescriptions from './pages/Prescriptions';
import PrescriptionDetail from './pages/PrescriptionDetail';
import Reminders from './pages/Reminders';

function App() {
  return (
    <BrowserRouter>
      <Navbar />

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/doctor/:id" element={<DoctorProfile />} />
        <Route path="/doctor/login" element={<DoctorLogin />} />
        <Route path="/doctor/dashboard" element={<DoctorDashboard />} />
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route path="/admin/dashboard" element={<AdminDashboard />} />
        <Route path="/alldoctors" element={<AllDoctors />} />
        <Route path="/myprofile" element={<MyProfile />} />
        <Route path="admin/appointments" element={<AdminAppointment />}/>
        <Route path='/admin/add-doctor' element={<AddDoctor />}/>
        <Route path="/admin/doctors" element={<AdminDoctors />} />
        <Route path="/admin/edit-doctor/:id"element={<EditDoctor />} />
        
        {/* New Routes */}
        <Route path="/prescriptions" element={<Prescriptions />} />
        <Route path="/prescription/:id" element={<PrescriptionDetail />} />
        <Route path="/reminders" element={<Reminders />} />
      </Routes>

      <Footer />
    </BrowserRouter>
  );
}

export default App;
