import React, { useState, useRef } from 'react';
import './admin.css';

const ImportUsers = () => {
  const [dragActive, setDragActive] = useState(false);
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [uploadResult, setUploadResult] = useState(null);
  const fileInputRef = useRef(null);

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  };

  const handleFile = (file) => {
    if (file.type !== 'text/csv' && !file.name.endsWith('.csv')) {
      setUploadResult({
        success: false,
        message: 'Please upload a CSV file only'
      });
      return;
    }

    if (file.size > 5 * 1024 * 1024) { // 5MB limit
      setUploadResult({
        success: false,
        message: 'File size must be less than 5MB'
      });
      return;
    }

    setFile(file);
    setUploadResult(null);
  };

  const handleUpload = async () => {
    if (!file) return;

    setUploading(true);
    setUploadResult(null);

    try {
      const formData = new FormData();
      formData.append('file', file);

      // For now, we'll parse CSV client-side and send as JSON
      const text = await file.text();
      const lines = text.split('\n').filter(line => line.trim());
      const headers = lines[0].split(',').map(h => h.trim());
      
      const users = [];
      for (let i = 1; i < lines.length; i++) {
        const values = lines[i].split(',').map(v => v.trim());
        if (values.length === headers.length) {
          const user = {};
          headers.forEach((header, index) => {
            user[header] = values[index];
          });
          users.push(user);
        }
      }

      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:5000/api/admin/import-users', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ users })
      });

      const result = await response.json();
      
      if (response.ok) {
        setUploadResult({
          success: true,
          message: result.message,
          data: result.data
        });
        setFile(null);
        if (fileInputRef.current) {
          fileInputRef.current.value = '';
        }
      } else {
        setUploadResult({
          success: false,
          message: result.message || 'Upload failed'
        });
      }
    } catch (error) {
      setUploadResult({
        success: false,
        message: 'Network error. Please try again.'
      });
    } finally {
      setUploading(false);
    }
  };

  const downloadTemplate = () => {
    const csvContent = `name,email,role,department,phone,address
John Doe,john.doe@university.edu,teacher,Computer Science,+1234567890,123 Main St
Jane Smith,jane.smith@university.edu,student,Engineering,+0987654321,456 Oak Ave`;
    
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'user_template.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  };

  return (
    <div>
      <div className="admin-header">
        <div>
          <h1 className="admin-title">Import Users</h1>
          <p className="admin-subtitle">Bulk import teachers and students from CSV file</p>
        </div>
        <button 
          className="admin-btn admin-btn-outline"
          onClick={downloadTemplate}
        >
          📥 Download Template
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
        {/* Upload Area */}
        <div className="admin-card">
          <h3 style={{
            fontSize: '18px',
            fontWeight: '600',
            color: '#0f172a',
            marginBottom: '20px'
          }}>
            Upload CSV File
          </h3>

          <div
            style={{
              border: `2px dashed ${dragActive ? '#2563eb' : '#d1d5db'}`,
              borderRadius: '12px',
              padding: '40px 20px',
              textAlign: 'center',
              background: dragActive ? '#f0f9ff' : '#f9fafb',
              cursor: 'pointer',
              transition: 'all 0.2s ease'
            }}
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
          >
            <div style={{ fontSize: '48px', marginBottom: '16px' }}>
              {dragActive ? '📁' : '📤'}
            </div>
            
            <div style={{
              fontSize: '16px',
              fontWeight: '600',
              color: '#374151',
              marginBottom: '8px'
            }}>
              {dragActive ? 'Drop your file here' : 'Drag & drop your CSV file here'}
            </div>
            
            <div style={{
              fontSize: '14px',
              color: '#6b7280',
              marginBottom: '16px'
            }}>
              or click to browse
            </div>
            
            <div style={{
              fontSize: '12px',
              color: '#9ca3af'
            }}>
              Maximum file size: 5MB • CSV format only
            </div>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept=".csv"
            onChange={handleChange}
            style={{ display: 'none' }}
          />

          {file && (
            <div style={{
              marginTop: '16px',
              padding: '12px',
              background: '#f0f9ff',
              border: '1px solid #bfdbfe',
              borderRadius: '8px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span>📄</span>
                <div>
                  <div style={{ fontSize: '14px', fontWeight: '500', color: '#1e40af' }}>
                    {file.name}
                  </div>
                  <div style={{ fontSize: '12px', color: '#64748b' }}>
                    {(file.size / 1024).toFixed(2)} KB
                  </div>
                </div>
              </div>
              
              <button
                className="admin-btn admin-btn-danger"
                onClick={() => {
                  setFile(null);
                  setUploadResult(null);
                  if (fileInputRef.current) {
                    fileInputRef.current.value = '';
                  }
                }}
                style={{ padding: '6px 12px', fontSize: '12px' }}
              >
                Remove
              </button>
            </div>
          )}

          <div style={{ marginTop: '20px', display: 'flex', gap: '12px' }}>
            <button
              className="admin-btn admin-btn-primary"
              onClick={handleUpload}
              disabled={!file || uploading}
              style={{ flex: 1 }}
            >
              {uploading ? 'Uploading...' : 'Upload Users'}
            </button>
            
            <button
              className="admin-btn admin-btn-outline"
              onClick={() => {
                setFile(null);
                setUploadResult(null);
                if (fileInputRef.current) {
                  fileInputRef.current.value = '';
                }
              }}
              disabled={uploading}
            >
              Clear
            </button>
          </div>
        </div>

        {/* Instructions */}
        <div className="admin-card">
          <h3 style={{
            fontSize: '18px',
            fontWeight: '600',
            color: '#0f172a',
            marginBottom: '20px'
          }}>
            Instructions
          </h3>

          <div style={{ color: '#374151', fontSize: '14px', lineHeight: '1.6' }}>
            <h4 style={{
              fontSize: '16px',
              fontWeight: '600',
              color: '#0f172a',
              marginBottom: '12px',
              marginTop: '20px'
            }}>
              📋 Required Columns
            </h4>
            <ul style={{ paddingLeft: '20px', marginBottom: '20px' }}>
              <li><strong>name:</strong> Full name of the user</li>
              <li><strong>email:</strong> Unique email address</li>
              <li><strong>role:</strong> Must be "teacher" or "student"</li>
              <li><strong>department:</strong> Department name</li>
              <li><strong>phone:</strong> Contact number (optional)</li>
              <li><strong>address:</strong> Physical address (optional)</li>
            </ul>

            <h4 style={{
              fontSize: '16px',
              fontWeight: '600',
              color: '#0f172a',
              marginBottom: '12px'
            }}>
              📝 Format Requirements
            </h4>
            <ul style={{ paddingLeft: '20px', marginBottom: '20px' }}>
              <li>File must be in CSV format</li>
              <li>First row should contain column headers</li>
              <li>Email addresses must be unique</li>
              <li>Role must be exactly "teacher" or "student"</li>
              <li>Maximum file size: 5MB</li>
            </ul>

            <h4 style={{
              fontSize: '16px',
              fontWeight: '600',
              color: '#0f172a',
              marginBottom: '12px'
            }}>
              ⚠️ Important Notes
            </h4>
            <ul style={{ paddingLeft: '20px' }}>
              <li>Default password will be "temp123"</li>
              <li>Users should change password on first login</li>
              <li>Duplicate emails will be skipped</li>
              <li>Invalid data will cause import to fail</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Upload Result */}
      {uploadResult && (
        <div className="admin-card" style={{ marginTop: '24px' }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            padding: '16px',
            borderRadius: '8px',
            background: uploadResult.success ? '#f0fdf4' : '#fef2f2',
            border: `1px solid ${uploadResult.success ? '#bbf7d0' : '#fecaca'}`
          }}>
            <span style={{ fontSize: '24px' }}>
              {uploadResult.success ? '✅' : '❌'}
            </span>
            <div style={{ flex: 1 }}>
              <div style={{
                fontSize: '16px',
                fontWeight: '600',
                color: uploadResult.success ? '#166534' : '#991b1b',
                marginBottom: '4px'
              }}>
                {uploadResult.success ? 'Upload Successful' : 'Upload Failed'}
              </div>
              <div style={{
                fontSize: '14px',
                color: uploadResult.success ? '#15803d' : '#7f1d1d'
              }}>
                {uploadResult.message}
              </div>
            </div>
          </div>
          
          {uploadResult.data && (
            <div style={{ marginTop: '16px', padding: '16px', background: '#f8fafc', borderRadius: '8px' }}>
              <h4 style={{
                fontSize: '14px',
                fontWeight: '600',
                color: '#374151',
                marginBottom: '12px'
              }}>
                Imported Users:
              </h4>
              <div style={{ display: 'grid', gap: '8px' }}>
                {uploadResult.data.slice(0, 5).map((user, index) => (
                  <div key={index} style={{
                    fontSize: '13px',
                    color: '#64748b',
                    display: 'flex',
                    gap: '8px'
                  }}>
                    <span>•</span>
                    <span>{user.name} ({user.email}) - {user.role}</span>
                  </div>
                ))}
                {uploadResult.data.length > 5 && (
                  <div style={{
                    fontSize: '13px',
                    color: '#64748b',
                    fontStyle: 'italic'
                  }}>
                    ... and {uploadResult.data.length - 5} more users
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default ImportUsers;
