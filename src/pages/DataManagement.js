import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import BulkDataInput from '../components/BulkDataInput';
import { api } from '../services/api';
import './DataManagement.css';

const DataManagement = () => {
  const [matkaList, setMatkaList] = useState([]);
  const [selectedMatka, setSelectedMatka] = useState('');
  const [fileInfo, setFileInfo] = useState(null);
  const [rawContent, setRawContent] = useState('');

  useEffect(() => {
    loadMatkaList();
  }, []);

  useEffect(() => {
    if (selectedMatka) {
      loadFileInfo();
      loadRawContent();
    }
  }, [selectedMatka]);

  const loadMatkaList = async () => {
    try {
      const response = await api.getMatkaList();
      const gameList = response?.data?.data || [];
      setMatkaList(gameList);
      if (gameList.length > 0) {
        setSelectedMatka(gameList[0].id);
      }
    } catch (error) {
      console.error('Failed to load matka list:', error);
    }
  };

  const loadFileInfo = async () => {
    try {
      const response = await api.getFileInfo(selectedMatka);
      setFileInfo(response.data.data);
    } catch (error) {
      console.error('Error loading file info:', error);
    }
  };

  const loadRawContent = async () => {
    try {
      const response = await api.viewRawData(selectedMatka);
      setRawContent(response.data.data?.rawContent || '');
    } catch (error) {
      console.error('Error loading raw content:', error);
    }
  };

  const handleDataAdded = () => {
    // Refresh file info and content after data is added
    loadFileInfo();
    loadRawContent();
  };

  const handleClearData = async () => {
    if (!selectedMatka) return;
    
    if (!window.confirm('Are you sure you want to clear all data for this Matka? This action cannot be undone.')) {
      return;
    }

    try {
      await api.clearData(selectedMatka);
      alert('✅ Data cleared successfully!');
      loadFileInfo();
      loadRawContent();
    } catch (error) {
      alert('❌ Failed to clear data: ' + error.message);
    }
  };

  const getMatkaName = (id) => {
    return matkaList.find(m => m.id === id)?.name || id;
  };

  return (
    <div className="data-management-page">
      <div className="page-header">
        <h2>📝 Data Management</h2>
        <p>Manage and add data to your Matka files</p>
        <Link to="/" className="back-link">← Back to Analysis</Link>
      </div>

      <div className="management-controls">
        <div className="control-group">
          <label>Select Matka:</label>
          <select 
            value={selectedMatka} 
            onChange={(e) => setSelectedMatka(e.target.value)}
          >
            <option value="">Select a Matka</option>
            {matkaList && matkaList.map(matka => (
              <option key={matka.id} value={matka.id}>
                {matka.name}
              </option>
            ))}
          </select>
        </div>

        {fileInfo && (
          <div className="file-stats">
            <h4>📊 File Statistics</h4>
            <div className="stats-grid">
              <div className="stat-item">
                <span className="stat-label">File Name:</span>
                <span className="stat-value">{getMatkaName(selectedMatka)}</span>
              </div>
              <div className="stat-item">
                <span className="stat-label">File Size:</span>
                <span className="stat-value">{fileInfo.size} bytes</span>
              </div>
              <div className="stat-item">
                <span className="stat-label">Lines:</span>
                <span className="stat-value">{fileInfo.lineCount}</span>
              </div>
              <div className="stat-item">
                <span className="stat-label">Status:</span>
                <span className={`stat-value ${fileInfo.exists ? 'exists' : 'missing'}`}>
                  {fileInfo.exists ? '✅ Exists' : '❌ Missing'}
                </span>
              </div>
            </div>
            
            {fileInfo.exists && (
              <button 
                onClick={handleClearData}
                className="clear-all-btn"
              >
                🗑️ Clear All Data
              </button>
            )}
          </div>
        )}
      </div>

      {selectedMatka && (
        <>
          <BulkDataInput 
            matkaList={matkaList}
            selectedMatka={selectedMatka}
            onDataAdded={handleDataAdded}
          />

          <div className="raw-content-section">
            <h3>📄 Current File Content</h3>
            <div className="content-actions">
              <button onClick={loadRawContent} className="refresh-btn">
                🔄 Refresh Content
              </button>
              <span className="content-info">
                Showing {rawContent.length} characters
              </span>
            </div>
            <pre className="raw-content">
              {rawContent || 'No content available'}
            </pre>
          </div>
        </>
      )}

      {!selectedMatka && (
        <div className="no-selection">
          <p>Please select a Matka to manage its data.</p>
        </div>
      )}
    </div>
  );
};

export default DataManagement;