import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { appointmentAPI, paymentAPI, reviewAPI } from '../services/api';
import { displayRazorpay } from '../utils/razorpay';

function MyProfile() {
  const navigate = useNavigate();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [reviewData, setReviewData] = useState({ rating: 5, comment: '' });
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  useEffect(() => {
    if (!localStorage.getItem('token')) {
      navigate('/login');
      return;
    }
    fetchAppointments();
  }, [filter]);

  const fetchAppointments = async () => {
    try {
      const status = filter === 'all' ? '' : filter;
      const response = await appointmentAPI.getMyAppointments(status);
      setAppointments(response.data.appointments || []);
    } catch (error) {
      console.error('Error:', error);
      alert('Failed to load appointments');
    } finally {
      setLoading(false);
    }
  };

  const handlePayment = async (appointment) => {
    try {
      // Create Razorpay order
      const orderResponse = await paymentAPI.createOrder(appointment._id, appointment.amount);
      const orderData = orderResponse.data;

      // Open Razorpay checkout
      displayRazorpay(
        {
          ...orderData,
          prefill: {
            name: user.name,
            email: user.email,
            contact: user.phone || ''
          }
        },
        async (response) => {
          // Payment successful - verify
          try {
            await paymentAPI.verifyPayment({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              appointmentId: appointment._id
            });
            alert('Payment successful! Your appointment is confirmed.');
            fetchAppointments();
          } catch (error) {
            alert('Payment verification failed');
          }
        },
        (error) => {
          alert('Payment failed or cancelled');
        }
      );
    } catch (error) {
      console.error('Payment error:', error);
      alert('Failed to initiate payment');
    }
  };

  const handleCancelAppointment = async (appointmentId) => {
    const reason = prompt('Please provide a reason for cancellation:');
    if (!reason) return;

    if (!window.confirm('Are you sure you want to cancel this appointment?')) return;

    try {
      await appointmentAPI.cancel(appointmentId, reason);
      alert('Appointment cancelled successfully');
      fetchAppointments();
    } catch (error) {
      console.error('Cancel error:', error);
      alert('Failed to cancel appointment');
    }
  };

  const handleReschedule = async (appointmentId) => {
    const newDate = prompt('Enter new date (YYYY-MM-DD):');
    const newTime = prompt('Enter new time (HH:MM):');
    
    if (!newDate || !newTime) return;

    try {
      await appointmentAPI.reschedule(appointmentId, { date: newDate, time: newTime });
      alert('Appointment rescheduled successfully');
      fetchAppointments();
    } catch (error) {
      console.error('Reschedule error:', error);
      alert('Failed to reschedule appointment');
    }
  };

  const handleSubmitReview = async () => {
    if (!selectedAppointment || !reviewData.rating) {
      alert('Please provide a rating');
      return;
    }

    try {
      await reviewAPI.create({
        doctorId: selectedAppointment.doctorId._id,
        appointmentId: selectedAppointment._id,
        rating: reviewData.rating,
        comment: reviewData.comment
      });
      alert('Review submitted successfully!');
      setShowReviewModal(false);
      setSelectedAppointment(null);
      setReviewData({ rating: 5, comment: '' });
    } catch (error) {
      console.error('Review error:', error);
      alert(error.response?.data?.message || 'Failed to submit review');
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      Pending: '#ff9800',
      Confirmed: '#4caf50',
      Completed: '#2196f3',
      Cancelled: '#f44336',
      Rescheduled: '#9c27b0'
    };
    return colors[status] || '#757575';
  };

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '100px 20px' }}>
        <p>Loading appointments...</p>
      </div>
    );
  }

  return (
    <div className="main-container" style={{ minHeight: '80vh', paddingBottom: '50px' }}>
      <h1 style={{ marginBottom: '10px' }}>My Appointments</h1>
      <p style={{ color: '#666', marginBottom: '30px' }}>Welcome back, {user.name}!</p>

      {/* Filter Tabs */}
      <div style={{ display: 'flex', gap: '10px', marginBottom: '30px', flexWrap: 'wrap' }}>
        {['all', 'Pending', 'Confirmed', 'Completed', 'Cancelled'].map((status) => (
          <button
            key={status}
            onClick={() => setFilter(status)}
            style={{
              padding: '10px 20px',
              border: 'none',
              borderRadius: '8px',
              cursor: 'pointer',
              background: filter === status ? '#4f6df5' : '#f5f5f5',
              color: filter === status ? 'white' : '#333',
              fontWeight: filter === status ? '600' : '400'
            }}
          >
            {status === 'all' ? 'All' : status}
          </button>
        ))}
      </div>

      {appointments.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '60px 20px' }}>
          <p style={{ fontSize: '18px', color: '#666' }}>No appointments found</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gap: '20px' }}>
          {appointments.map((appointment) => (
            <div
              key={appointment._id}
              style={{
                background: 'white',
                borderRadius: '15px',
                padding: '25px',
                boxShadow: '0 10px 25px rgba(0,0,0,0.08)',
                borderLeft: `5px solid ${getStatusColor(appointment.status)}`
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '15px', flexWrap: 'wrap', gap: '15px' }}>
                <div>
                  <h3 style={{ marginBottom: '5px' }}>Dr. {appointment.doctorName}</h3>
                  {appointment.doctorId && (
                    <p style={{ color: '#666', fontSize: '14px' }}>{appointment.doctorId.specialty}</p>
                  )}
                </div>
                <span style={{
                  background: getStatusColor(appointment.status),
                  color: 'white',
                  padding: '6px 16px',
                  borderRadius: '20px',
                  fontSize: '14px',
                  fontWeight: '600'
                }}>
                  {appointment.status}
                </span>
              </div>

              <div style={{ marginBottom: '15px' }}>
                <p><strong>Date:</strong> {new Date(appointment.date).toLocaleDateString()}</p>
                <p><strong>Time:</strong> {appointment.time}</p>
                <p><strong>Problem:</strong> {appointment.problem}</p>
                <p><strong>Fee:</strong> ₹{appointment.amount}</p>
                <p><strong>Payment Status:</strong> 
                  <span style={{ 
                    color: appointment.paymentStatus === 'Paid' ? '#4caf50' : '#ff9800',
                    fontWeight: '600',
                    marginLeft: '5px'
                  }}>
                    {appointment.paymentStatus}
                  </span>
                </p>
              </div>

              <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                {appointment.paymentStatus === 'Pending' && appointment.status !== 'Cancelled' && (
                  <button
                    onClick={() => handlePayment(appointment)}
                    style={{
                      padding: '10px 20px',
                      background: '#4caf50',
                      color: 'white',
                      border: 'none',
                      borderRadius: '8px',
                      cursor: 'pointer',
                      fontWeight: '600'
                    }}
                  >
                    Pay Now
                  </button>
                )}

                {(appointment.status === 'Pending' || appointment.status === 'Confirmed') && (
                  <>
                    <button
                      onClick={() => handleReschedule(appointment._id)}
                      style={{
                        padding: '10px 20px',
                        background: '#2196f3',
                        color: 'white',
                        border: 'none',
                        borderRadius: '8px',
                        cursor: 'pointer'
                      }}
                    >
                      Reschedule
                    </button>
                    <button
                      onClick={() => handleCancelAppointment(appointment._id)}
                      style={{
                        padding: '10px 20px',
                        background: '#f44336',
                        color: 'white',
                        border: 'none',
                        borderRadius: '8px',
                        cursor: 'pointer'
                      }}
                    >
                      Cancel
                    </button>
                  </>
                )}

                {appointment.status === 'Completed' && (
                  <button
                    onClick={() => {
                      setSelectedAppointment(appointment);
                      setShowReviewModal(true);
                    }}
                    style={{
                      padding: '10px 20px',
                      background: '#ff9800',
                      color: 'white',
                      border: 'none',
                      borderRadius: '8px',
                      cursor: 'pointer'
                    }}
                  >
                    Write Review
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Review Modal */}
      {showReviewModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0,0,0,0.5)',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 1000
        }}>
          <div style={{
            background: 'white',
            borderRadius: '15px',
            padding: '30px',
            maxWidth: '500px',
            width: '90%'
          }}>
            <h3>Write a Review</h3>
            <p style={{ color: '#666', marginBottom: '20px' }}>
              for Dr. {selectedAppointment?.doctorName}
            </p>

            <div style={{ marginBottom: '20px' }}>
              <label style={{ display: 'block', marginBottom: '10px', fontWeight: '600' }}>
                Rating
              </label>
              <div style={{ display: 'flex', gap: '10px' }}>
                {[1, 2, 3, 4, 5].map((star) => (
                  <span
                    key={star}
                    onClick={() => setReviewData({ ...reviewData, rating: star })}
                    style={{
                      fontSize: '30px',
                      cursor: 'pointer',
                      color: star <= reviewData.rating ? '#ff9800' : '#ddd'
                    }}
                  >
                    ★
                  </span>
                ))}
              </div>
            </div>

            <textarea
              placeholder="Write your review (optional)"
              value={reviewData.comment}
              onChange={(e) => setReviewData({ ...reviewData, comment: e.target.value })}
              style={{
                width: '100%',
                padding: '12px',
                border: '1px solid #ddd',
                borderRadius: '8px',
                minHeight: '100px',
                marginBottom: '20px',
                fontFamily: 'inherit'
              }}
            />

            <div style={{ display: 'flex', gap: '10px' }}>
              <button
                onClick={handleSubmitReview}
                className="card-btn"
                style={{ flex: 1 }}
              >
                Submit Review
              </button>
              <button
                onClick={() => {
                  setShowReviewModal(false);
                  setSelectedAppointment(null);
                  setReviewData({ rating: 5, comment: '' });
                }}
                style={{
                  flex: 1,
                  padding: '10px',
                  background: '#f5f5f5',
                  border: 'none',
                  borderRadius: '8px',
                  cursor: 'pointer'
                }}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default MyProfile;
