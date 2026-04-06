import React, { useState, useEffect } from 'react';
import { prescriptionAPI } from '../services/api';

function Reminders() {
  const [reminders, setReminders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchReminders();
  }, []);

  const fetchReminders = async () => {
    try {
      const response = await prescriptionAPI.getActiveReminders();
      setReminders(response.data.reminders || []);
    } catch (error) {
      console.error('Error fetching reminders:', error);
      alert('Failed to load reminders');
    } finally {
      setLoading(false);
    }
  };

  const markAsTaken = async (reminderId) => {
    const now = new Date();
    const currentTime = now.toTimeString().slice(0, 5);
    
    try {
      await prescriptionAPI.markReminderTaken(reminderId, {
        date: now.toISOString().split('T')[0],
        time: currentTime
      });
      alert('Marked as taken!');
      fetchReminders();
    } catch (error) {
      console.error('Error:', error);
      alert('Failed to mark reminder');
    }
  };

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '100px 20px' }}>
        <p>Loading reminders...</p>
      </div>
    );
  }

  return (
    <div className="main-container" style={{ minHeight: '80vh', paddingBottom: '50px' }}>
      <h1 style={{ marginBottom: '30px' }}>Medicine Reminders</h1>

      {reminders.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '60px 20px' }}>
          <p style={{ fontSize: '18px', color: '#666' }}>No active reminders</p>
          <p style={{ color: '#999' }}>Set up reminders from your prescriptions</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: '25px' }}>
          {reminders.map((reminder) => (
            <div
              key={reminder._id}
              style={{
                background: 'white',
                borderRadius: '15px',
                padding: '25px',
                boxShadow: '0 10px 25px rgba(0,0,0,0.08)'
              }}
            >
              <div style={{
                background: '#4f6df5',
                color: 'white',
                padding: '10px 15px',
                borderRadius: '8px',
                marginBottom: '15px'
              }}>
                <h3 style={{ margin: 0 }}>{reminder.medicineName}</h3>
              </div>

              <div style={{ marginBottom: '15px' }}>
                <p><strong>Dosage:</strong> {reminder.dosage}</p>
                <p><strong>Frequency:</strong> {reminder.frequency}</p>
                <p>
                  <strong>Period:</strong> {new Date(reminder.startDate).toLocaleDateString()} - {new Date(reminder.endDate).toLocaleDateString()}
                </p>
              </div>

              <div style={{ marginBottom: '15px' }}>
                <strong>Reminder Times:</strong>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginTop: '8px' }}>
                  {reminder.reminderTimes.map((time, index) => (
                    <span
                      key={index}
                      style={{
                        background: '#e3f2fd',
                        padding: '5px 12px',
                        borderRadius: '15px',
                        fontSize: '14px',
                        color: '#1976d2'
                      }}
                    >
                      {time}
                    </span>
                  ))}
                </div>
              </div>

              {reminder.completedDates && reminder.completedDates.length > 0 && (
                <div style={{ marginBottom: '15px', fontSize: '14px', color: '#4caf50' }}>
                  ✓ Taken {reminder.completedDates.length} time(s)
                </div>
              )}

              {reminder.missedDates && reminder.missedDates.length > 0 && (
                <div style={{ marginBottom: '15px', fontSize: '14px', color: '#f44336' }}>
                  ✗ Missed {reminder.missedDates.length} time(s)
                </div>
              )}

              <button
                className="card-btn"
                onClick={() => markAsTaken(reminder._id)}
              >
                Mark as Taken
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default Reminders;
