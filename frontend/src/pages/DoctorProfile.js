import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { doctorAPI, appointmentAPI, reviewAPI, paymentAPI } from '../services/api';
import { displayRazorpay } from '../utils/razorpay';

function DoctorProfile() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [doctor, setDoctor] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [bookingData, setBookingData] = useState({
    problem: '',
    date: '',
    time: ''
  });
  const [showBooking, setShowBooking] = useState(false);
  const [booking, setBooking] = useState(false);

  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const token = localStorage.getItem('token');

  useEffect(() => {
    fetchDoctorDetails();
    fetchReviews();
  }, [id]);

  const fetchDoctorDetails = async () => {
    try {
      const response = await doctorAPI.getById(id);
      setDoctor(response.data.doctor);
    } catch (error) {
      console.error('Error:', error);
      alert('Failed to load doctor details');
    } finally {
      setLoading(false);
    }
  };

  const fetchReviews = async () => {
    try {
      const response = await reviewAPI.getDoctorReviews(id);
      setReviews(response.data.reviews || []);
    } catch (error) {
      console.error('Error:', error);
    }
  };

  const handleBookAppointment = async () => {
    if (!token) {
      alert('Please login to book an appointment');
      navigate('/login');
      return;
    }

    if (!bookingData.problem || !bookingData.date || !bookingData.time) {
      alert('Please fill all fields');
      return;
    }

    setBooking(true);
    try {
      const response = await appointmentAPI.book({
        doctorId: doctor._id,
        problem: bookingData.problem,
        date: bookingData.date,
        time: bookingData.time
      });

      const appointment = response.data.appointment;

      // Initiate payment
      const orderResponse = await paymentAPI.createOrder(appointment._id, appointment.amount);
      const orderData = orderResponse.data;

      displayRazorpay(
        {
          ...orderData,
          prefill: {
            name: user.name,
            email: user.email,
            contact: user.phone || ''
          }
        },
        async (paymentResponse) => {
          try {
            await paymentAPI.verifyPayment({
              razorpay_order_id: paymentResponse.razorpay_order_id,
              razorpay_payment_id: paymentResponse.razorpay_payment_id,
              razorpay_signature: paymentResponse.razorpay_signature,
              appointmentId: appointment._id
            });
            alert('Appointment booked and payment successful!');
            navigate('/myprofile');
          } catch (error) {
            alert('Payment verification failed. Please check your appointments.');
            navigate('/myprofile');
          }
        },
        () => {
          alert('Payment cancelled. Appointment is pending payment.');
          navigate('/myprofile');
        }
      );
    } catch (error) {
      console.error('Booking error:', error);
      alert(error.response?.data?.message || 'Failed to book appointment');
    } finally {
      setBooking(false);
    }
  };

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '100px 20px' }}>
        <p>Loading...</p>
      </div>
    );
  }

  if (!doctor) {
    return (
      <div style={{ textAlign: 'center', padding: '100px 20px' }}>
        <p>Doctor not found</p>
        <button className="card-btn" onClick={() => navigate('/alldoctors')}>
          Back to Doctors
        </button>
      </div>
    );
  }

  return (
    <div className="main-container" style={{ paddingBottom: '50px' }}>
      <div style={{ display: 'flex', gap: '40px', flexWrap: 'wrap', marginBottom: '40px' }}>
        {/* Doctor Image */}
        <div>
          <img
            src={doctor.image || 'https://via.placeholder.com/300x400?text=Doctor'}
            alt={doctor.name}
            style={{
              width: '300px',
              height: '400px',
              objectFit: 'cover',
              borderRadius: '20px',
              boxShadow: '0 10px 30px rgba(0,0,0,0.1)'
            }}
          />
        </div>

        {/* Doctor Info */}
        <div style={{ flex: 1 }}>
          <h1 style={{ marginBottom: '10px' }}>{doctor.name}</h1>
          <p style={{ color: '#666', fontSize: '16px', marginBottom: '10px' }}>
            {doctor.specialty} • {doctor.experience}
          </p>

          {doctor.qualifications && (
            <p style={{ color: '#666', marginBottom: '10px' }}>
              <strong>Qualifications:</strong> {doctor.qualifications}
            </p>
          )}

          {/* Rating */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '15px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
              <span style={{ fontSize: '24px', color: '#ff9800' }}>★</span>
              <span style={{ fontSize: '20px', fontWeight: '600' }}>{doctor.rating.toFixed(1)}</span>
            </div>
            <span style={{ color: '#666' }}>({doctor.totalReviews} reviews)</span>
          </div>

          <p style={{ color: '#4caf50', fontWeight: '600', fontSize: '18px', marginBottom: '15px' }}>
            {doctor.isActive ? '✓ Available' : 'Not Available'}
          </p>

          <p style={{ fontSize: '20px', fontWeight: '600', marginBottom: '20px' }}>
            Consultation Fee: ₹{doctor.fee}
          </p>

          {doctor.location && (
            <p style={{ color: '#666', marginBottom: '10px' }}>
              <strong>Location:</strong> {doctor.location.city}, {doctor.location.state}
            </p>
          )}

          <div style={{ background: '#f5f5f5', padding: '20px', borderRadius: '10px', marginBottom: '20px' }}>
            <h3 style={{ marginBottom: '10px' }}>About</h3>
            <p style={{ lineHeight: '1.6', color: '#666' }}>{doctor.about}</p>
          </div>

          {doctor.isActive && (
            <button
              className="card-btn"
              onClick={() => setShowBooking(!showBooking)}
              style={{ width: '250px', padding: '15px' }}
            >
              {showBooking ? 'Cancel' : 'Book Appointment'}
            </button>
          )}
        </div>
      </div>

      {/* Booking Form */}
      {showBooking && (
        <div style={{
          background: 'white',
          padding: '30px',
          borderRadius: '15px',
          boxShadow: '0 10px 25px rgba(0,0,0,0.08)',
          marginBottom: '40px'
        }}>
          <h3 style={{ marginBottom: '20px' }}>Book Your Appointment</h3>

          <input
            type="text"
            placeholder="Describe your problem"
            value={bookingData.problem}
            onChange={(e) => setBookingData({ ...bookingData, problem: e.target.value })}
            style={{
              width: '100%',
              padding: '12px',
              marginBottom: '15px',
              border: '1px solid #ddd',
              borderRadius: '8px'
            }}
          />

          <input
            type="date"
            value={bookingData.date}
            onChange={(e) => setBookingData({ ...bookingData, date: e.target.value })}
            min={new Date().toISOString().split('T')[0]}
            style={{
              width: '100%',
              padding: '12px',
              marginBottom: '15px',
              border: '1px solid #ddd',
              borderRadius: '8px'
            }}
          />

          <input
            type="time"
            value={bookingData.time}
            onChange={(e) => setBookingData({ ...bookingData, time: e.target.value })}
            style={{
              width: '100%',
              padding: '12px',
              marginBottom: '20px',
              border: '1px solid #ddd',
              borderRadius: '8px'
            }}
          />

          <p style={{ marginBottom: '15px', color: '#666' }}>
            Total Amount: <strong style={{ fontSize: '18px', color: '#4f6df5' }}>₹{doctor.fee}</strong>
          </p>

          <button
            className="card-btn"
            onClick={handleBookAppointment}
            disabled={booking}
            style={{ width: '250px' }}
          >
            {booking ? 'Booking...' : 'Confirm & Pay'}
          </button>
        </div>
      )}

      {/* Reviews Section */}
      <div style={{ marginTop: '40px' }}>
        <h2 style={{ marginBottom: '20px' }}>Patient Reviews ({reviews.length})</h2>

        {reviews.length === 0 ? (
          <p style={{ color: '#666', textAlign: 'center', padding: '40px 20px' }}>
            No reviews yet. Be the first to review!
          </p>
        ) : (
          <div style={{ display: 'grid', gap: '20px' }}>
            {reviews.map((review) => (
              <div
                key={review._id}
                style={{
                  background: 'white',
                  padding: '20px',
                  borderRadius: '10px',
                  boxShadow: '0 5px 15px rgba(0,0,0,0.05)'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
                  <strong>{review.patientName}</strong>
                  <div style={{ display: 'flex', gap: '2px' }}>
                    {[...Array(5)].map((_, i) => (
                      <span key={i} style={{ color: i < review.rating ? '#ff9800' : '#ddd' }}>
                        ★
                      </span>
                    ))}
                  </div>
                </div>
                {review.comment && (
                  <p style={{ color: '#666', lineHeight: '1.5' }}>{review.comment}</p>
                )}
                <p style={{ color: '#999', fontSize: '12px', marginTop: '10px' }}>
                  {new Date(review.createdAt).toLocaleDateString()}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default DoctorProfile;
