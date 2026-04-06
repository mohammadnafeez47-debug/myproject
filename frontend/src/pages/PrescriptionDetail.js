import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { prescriptionAPI } from '../services/api';

function PrescriptionDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [prescription, setPrescription] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showReminderForm, setShowReminderForm] = useState(false);
  const [selectedMedicine, setSelectedMedicine] = useState('');
  const [reminderData, setReminderData] = useState({
    reminderTimes: [''],
    startDate: '',
    endDate: ''
  });

  useEffect(() => {
    fetchPrescriptionDetail();
  }, [id]);

  const fetchPrescriptionDetail = async () => {
    try {
      const response = await prescriptionAPI.getById(id);
      setPrescription(response.data.prescription);
    } catch (error) {
      console.error('Error:', error);
      alert('Failed to load prescription details');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateReminder = async () => {
    if (!selectedMedicine || !reminderData.startDate || !reminderData.endDate) {
      alert('Please fill all required fields');
      return;
    }

    const validTimes = reminderData.reminderTimes.filter(time => time.trim() !== '');
    if (validTimes.length === 0) {
      alert('Please add at least one reminder time');
      return;
    }

    try {
      await prescriptionAPI.createReminder(id, {
        medicineName: selectedMedicine,
        reminderTimes: validTimes,
        startDate: reminderData.startDate,
        endDate: reminderData.endDate
      });

      alert('Reminder created successfully!');
      setShowReminderForm(false);
      setSelectedMedicine('');
      setReminderData({ reminderTimes: [''], startDate: '', endDate: '' });
    } catch (error) {
      console.error('Error creating reminder:', error);
      alert('Failed to create reminder');
    }
  };

  const addReminderTime = () => {
    setReminderData({
      ...reminderData,
      reminderTimes: [...reminderData.reminderTimes, '']
    });
  };

  const updateReminderTime = (index, value) => {
    const newTimes = [...reminderData.reminderTimes];
    newTimes[index] = value;
    setReminderData({ ...reminderData, reminderTimes: newTimes });
  };

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '100px 20px' }}>
        <p>Loading...</p>
      </div>
    );
  }

  if (!prescription) {
    return (
      <div style={{ textAlign: 'center', padding: '100px 20px' }}>
        <p>Prescription not found</p>
        <button className="card-btn" onClick={() => navigate('/prescriptions')}>
          Back to Prescriptions
        </button>
      </div>
    );
  }

  return (
    <div className="main-container" style={{ paddingBottom: '50px' }}>
      <button 
        onClick={() => navigate('/prescriptions')}
        style={{
          padding: '10px 20px',
          background: '#f5f5f5',
          border: 'none',
          borderRadius: '8px',
          cursor: 'pointer',
          marginBottom: '20px'
        }}
      >
        ← Back to Prescriptions
      </button>

      <div style={{
        background: 'white',
        borderRadius: '15px',
        padding: '30px',
        boxShadow: '0 10px 25px rgba(0,0,0,0.08)'
      }}>
        <h1>Prescription Details</h1>
        
        <div style={{ marginTop: '20px' }}>
          <p><strong>Date:</strong> {new Date(prescription.createdAt).toLocaleDateString()}</p>
          {prescription.diagnosis && (
            <p><strong>Diagnosis:</strong> {prescription.diagnosis}</p>
          )}
        </div>

        {/* AI Analysis Summary */}
        {prescription.aiAnalysis && (
          <div style={{
            background: '#e3f2fd',
            padding: '20px',
            borderRadius: '10px',
            marginTop: '20px'
          }}>
            <h3 style={{ color: '#1976d2', marginBottom: '10px' }}>🤖 AI Analysis</h3>
            <p>{prescription.aiAnalysis.summary}</p>

            {prescription.aiAnalysis.warnings && prescription.aiAnalysis.warnings.length > 0 && (
              <div style={{ marginTop: '15px' }}>
                <strong style={{ color: '#d32f2f' }}>⚠️ Warnings:</strong>
                <ul style={{ marginTop: '8px', color: '#d32f2f' }}>
                  {prescription.aiAnalysis.warnings.map((warning, index) => (
                    <li key={index}>{warning}</li>
                  ))}
                </ul>
              </div>
            )}

            {prescription.aiAnalysis.recommendations && prescription.aiAnalysis.recommendations.length > 0 && (
              <div style={{ marginTop: '15px' }}>
                <strong style={{ color: '#388e3c' }}>💡 Recommendations:</strong>
                <ul style={{ marginTop: '8px', color: '#388e3c' }}>
                  {prescription.aiAnalysis.recommendations.map((rec, index) => (
                    <li key={index}>{rec}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}

        {/* Medicines List */}
        {prescription.medicines && prescription.medicines.length > 0 && (
          <div style={{ marginTop: '30px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
              <h3>Medicines</h3>
              <button
                className="card-btn"
                onClick={() => setShowReminderForm(!showReminderForm)}
                style={{ width: 'auto', padding: '10px 20px' }}
              >
                {showReminderForm ? 'Cancel' : 'Set Reminder'}
              </button>
            </div>

            {showReminderForm && (
              <div style={{
                background: '#f5f5f5',
                padding: '20px',
                borderRadius: '10px',
                marginBottom: '20px'
              }}>
                <h4>Create Medicine Reminder</h4>
                
                <select
                  value={selectedMedicine}
                  onChange={(e) => setSelectedMedicine(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '12px',
                    marginBottom: '15px',
                    border: '1px solid #ddd',
                    borderRadius: '8px'
                  }}
                >
                  <option value="">Select Medicine</option>
                  {prescription.medicines.map((med, index) => (
                    <option key={index} value={med.name}>{med.name}</option>
                  ))}
                </select>

                <div style={{ marginBottom: '15px' }}>
                  <label style={{ display: 'block', marginBottom: '5px', fontWeight: '600' }}>
                    Reminder Times
                  </label>
                  {reminderData.reminderTimes.map((time, index) => (
                    <input
                      key={index}
                      type="time"
                      value={time}
                      onChange={(e) => updateReminderTime(index, e.target.value)}
                      style={{
                        width: '100%',
                        padding: '12px',
                        marginBottom: '10px',
                        border: '1px solid #ddd',
                        borderRadius: '8px'
                      }}
                    />
                  ))}
                  <button
                    onClick={addReminderTime}
                    style={{
                      padding: '8px 16px',
                      background: '#f5f5f5',
                      border: '1px solid #ddd',
                      borderRadius: '8px',
                      cursor: 'pointer'
                    }}
                  >
                    + Add Time
                  </button>
                </div>

                <input
                  type="date"
                  value={reminderData.startDate}
                  onChange={(e) => setReminderData({ ...reminderData, startDate: e.target.value })}
                  placeholder="Start Date"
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
                  value={reminderData.endDate}
                  onChange={(e) => setReminderData({ ...reminderData, endDate: e.target.value })}
                  placeholder="End Date"
                  style={{
                    width: '100%',
                    padding: '12px',
                    marginBottom: '15px',
                    border: '1px solid #ddd',
                    borderRadius: '8px'
                  }}
                />

                <button
                  className="card-btn"
                  onClick={handleCreateReminder}
                  style={{ width: 'auto', padding: '12px 24px' }}
                >
                  Create Reminder
                </button>
              </div>
            )}

            <div style={{ display: 'grid', gap: '20px' }}>
              {prescription.medicines.map((medicine, index) => (
                <div
                  key={index}
                  style={{
                    background: '#fafafa',
                    padding: '20px',
                    borderRadius: '10px',
                    border: '1px solid #e0e0e0'
                  }}
                >
                  <h4 style={{ marginBottom: '10px', color: '#4f6df5' }}>{medicine.name}</h4>
                  {medicine.dosage && <p><strong>Dosage:</strong> {medicine.dosage}</p>}
                  {medicine.frequency && <p><strong>Frequency:</strong> {medicine.frequency}</p>}
                  {medicine.duration && <p><strong>Duration:</strong> {medicine.duration}</p>}
                  {medicine.purpose && <p><strong>Purpose:</strong> {medicine.purpose}</p>}
                  {medicine.sideEffects && (
                    <p style={{ color: '#d32f2f' }}><strong>Side Effects:</strong> {medicine.sideEffects}</p>
                  )}
                  {medicine.interactions && (
                    <p style={{ color: '#ff6f00' }}><strong>Interactions:</strong> {medicine.interactions}</p>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default PrescriptionDetail;
