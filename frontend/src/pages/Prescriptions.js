import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { prescriptionAPI } from '../services/api';

function Prescriptions() {
  const navigate = useNavigate();
  const [prescriptions, setPrescriptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [appointmentId, setAppointmentId] = useState('');
  const [doctorId, setDoctorId] = useState('');
  const [showUpload, setShowUpload] = useState(false);

  useEffect(() => {
    fetchPrescriptions();
  }, []);

  const fetchPrescriptions = async () => {
    try {
      const response = await prescriptionAPI.getMyPrescriptions();
      setPrescriptions(response.data.prescriptions || []);
    } catch (error) {
      console.error('Error fetching prescriptions:', error);
      alert('Failed to load prescriptions');
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Validate file type
      const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'application/pdf'];
      if (!allowedTypes.includes(file.type)) {
        alert('Only JPEG, PNG, and PDF files are allowed');
        return;
      }
      // Validate file size (10MB)
      if (file.size > 10 * 1024 * 1024) {
        alert('File size must be less than 10MB');
        return;
      }
      setSelectedFile(file);
    }
  };

  const handleUpload = async () => {
    if (!selectedFile || !appointmentId || !doctorId) {
      alert('Please fill all fields and select a file');
      return;
    }

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('prescription', selectedFile);
      formData.append('appointmentId', appointmentId);
      formData.append('doctorId', doctorId);

      const response = await prescriptionAPI.upload(formData);
      
      alert('Prescription uploaded and analyzed successfully!');
      setShowUpload(false);
      setSelectedFile(null);
      setAppointmentId('');
      setDoctorId('');
      fetchPrescriptions();
    } catch (error) {
      console.error('Upload error:', error);
      alert(error.response?.data?.message || 'Failed to upload prescription');
    } finally {
      setUploading(false);
    }
  };

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '100px 20px' }}>
        <div className="loader"></div>
        <p>Loading prescriptions...</p>
      </div>
    );
  }

  return (
    <div className="main-container" style={{ minHeight: '80vh', paddingBottom: '50px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
        <h1>My Prescriptions</h1>
        <button 
          className="card-btn" 
          onClick={() => setShowUpload(!showUpload)}
          style={{ width: 'auto', padding: '12px 24px' }}
        >
          {showUpload ? 'Cancel' : 'Upload New Prescription'}
        </button>
      </div>

      {showUpload && (
        <div style={{
          background: 'white',
          padding: '30px',
          borderRadius: '15px',
          boxShadow: '0 10px 25px rgba(0,0,0,0.08)',
          marginBottom: '30px'
        }}>
          <h3>Upload Prescription</h3>
          <p style={{ color: '#666', marginBottom: '20px' }}>
            Upload your prescription and our AI will analyze it to extract medicine information
          </p>
          
          <input
            type="text"
            placeholder="Appointment ID"
            value={appointmentId}
            onChange={(e) => setAppointmentId(e.target.value)}
            style={{
              width: '100%',
              padding: '12px',
              marginBottom: '15px',
              border: '1px solid #ddd',
              borderRadius: '8px'
            }}
          />

          <input
            type="text"
            placeholder="Doctor ID"
            value={doctorId}
            onChange={(e) => setDoctorId(e.target.value)}
            style={{
              width: '100%',
              padding: '12px',
              marginBottom: '15px',
              border: '1px solid #ddd',
              borderRadius: '8px'
            }}
          />

          <input
            type="file"
            accept="image/jpeg,image/jpg,image/png,application/pdf"
            onChange={handleFileChange}
            style={{
              width: '100%',
              padding: '12px',
              marginBottom: '15px',
              border: '1px solid #ddd',
              borderRadius: '8px'
            }}
          />

          {selectedFile && (
            <p style={{ color: '#4f6df5', marginBottom: '15px' }}>
              Selected: {selectedFile.name}
            </p>
          )}

          <button
            className="card-btn"
            onClick={handleUpload}
            disabled={uploading}
            style={{ width: '200px' }}
          >
            {uploading ? 'Uploading...' : 'Upload & Analyze'}
          </button>
        </div>
      )}

      {prescriptions.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '60px 20px' }}>
          <p style={{ fontSize: '18px', color: '#666' }}>No prescriptions found</p>
          <p style={{ color: '#999' }}>Upload your first prescription to get AI-powered analysis</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: '25px' }}>
          {prescriptions.map((prescription) => (
            <div
              key={prescription._id}
              style={{
                background: 'white',
                borderRadius: '15px',
                padding: '25px',
                boxShadow: '0 10px 25px rgba(0,0,0,0.08)',
                cursor: 'pointer',
                transition: 'all 0.3s ease'
              }}
              onClick={() => navigate(`/prescription/${prescription._id}`)}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '15px' }}>
                <h3 style={{ margin: 0 }}>Prescription</h3>
                {prescription.isAnalyzed && (
                  <span style={{
                    background: '#4caf50',
                    color: 'white',
                    padding: '4px 12px',
                    borderRadius: '12px',
                    fontSize: '12px'
                  }}>
                    AI Analyzed
                  </span>
                )}
              </div>

              <p style={{ color: '#666', marginBottom: '10px' }}>
                Date: {new Date(prescription.createdAt).toLocaleDateString()}
              </p>

              {prescription.medicines && prescription.medicines.length > 0 && (
                <div style={{ marginTop: '15px' }}>
                  <p style={{ fontWeight: '600', marginBottom: '8px' }}>Medicines:</p>
                  <ul style={{ paddingLeft: '20px', color: '#666' }}>
                    {prescription.medicines.slice(0, 3).map((med, index) => (
                      <li key={index}>{med.name}</li>
                    ))}
                    {prescription.medicines.length > 3 && (
                      <li>+{prescription.medicines.length - 3} more</li>
                    )}
                  </ul>
                </div>
              )}

              <button
                className="card-btn"
                style={{ marginTop: '15px' }}
                onClick={(e) => {
                  e.stopPropagation();
                  navigate(`/prescription/${prescription._id}`);
                }}
              >
                View Details
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default Prescriptions;
