import React, { useState } from 'react';
import { api } from '../services/api';

const BulkDataInput = ({ matkaList, selectedMatka, onDataAdded }) => {
  const [rawData, setRawData] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [fileInfo, setFileInfo] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!selectedMatka) {
      setMessage('⚠️ Please select a Matka first');
      return;
    }

    if (!rawData.trim()) {
      setMessage('⚠️ Please enter data');
      return;
    }

    setLoading(true);
    setMessage('');

    try {
      const response = await api.appendRawData(selectedMatka, rawData);
      
      if (response.data.success) {
        setMessage(`✅ Data appended successfully! (${response.data.data.charactersAppended} characters)`);
        setRawData('');
        
        // Refresh file info
        await loadFileInfo();
        
        // Notify parent component
        if (onDataAdded) {
          onDataAdded();
        }
      }
    } catch (error) {
      setMessage('❌ Failed to append data: ' + (error.response?.data?.error || error.message));
    } finally {
      setLoading(false);
    }
  };

  const loadFileInfo = async () => {
    if (!selectedMatka) return;
    
    try {
      const response = await api.getFileInfo(selectedMatka);
      setFileInfo(response.data.data);
    } catch (error) {
      console.error('Error loading file info:', error);
    }
  };

  const handleMatkaChange = (matkaId) => {
    if (matkaId) {
      loadFileInfo();
    } else {
      setFileInfo(null);
    }
  };

  const getMatkaName = (id) => {
    return matkaList.find(m => m.id === id)?.name || id;
  };

  // Sample data templates
  const sampleData = {
    single: `<td>136</td>\n<td>03</td>\n<td>346</td>\n\n`,
    multiple: `<td>136</td>\n<td>03</td>\n<td>346</td>\n\n<td>120</td>\n<td>33</td>\n<td>120</td>\n\n<td>147</td>\n<td>21</td>\n<td>137</td>\n\n`
  };

  const insertSampleData = (type) => {
    setRawData(sampleData[type]);
  };

  return (
    <div className="bulk-data-input">
      <h3>📝 Bulk Data Input</h3>
      
      <div className="file-info">
        {selectedMatka && fileInfo && (
          <div className="info-card">
            <strong>{getMatkaName(selectedMatka)}</strong>
            <span>Size: {fileInfo.size} bytes</span>
            <span>Lines: {fileInfo.lineCount}</span>
            {fileInfo.exists ? (
              <span className="status exists">✅ File exists</span>
            ) : (
              <span className="status missing">❌ File missing</span>
            )}
          </div>
        )}
      </div>

      <form onSubmit={handleSubmit} className="bulk-data-form">
        <div className="form-group">
          <label>Data Format (Copy & Paste):</label>
          <textarea
            value={rawData}
            onChange={(e) => setRawData(e.target.value)}
            placeholder={`<td>136</td>\n<td>03</td>\n<td>346</td>\n\n<td>120</td>\n<td>33</td>\n<td>120</td>\n\n`}
            rows="10"
            disabled={loading}
            className="data-textarea"
          />
        </div>

        <div className="sample-buttons">
          <button type="button" onClick={() => insertSampleData('single')} className="sample-btn">
            📋 Single Entry
          </button>
          <button type="button" onClick={() => insertSampleData('multiple')} className="sample-btn">
            📋 Multiple Entries
          </button>
        </div>

        <div className="format-guide">
          <h4>📋 Required Format:</h4>
          <code>
            &lt;td&gt;136&lt;/td&gt;<br />
            &lt;td&gt;03&lt;/td&gt;<br />
            &lt;td&gt;346&lt;/td&gt;<br />
            &lt;td&gt;120&lt;/td&gt;<br />
            &lt;td&gt;33&lt;/td&gt;<br />
            &lt;td&gt;120&lt;/td&gt;
          </code>
          <p><strong>Note:</strong> Each entry must be 3 lines (Open, Jodi, Close) followed by a blank line</p>
        </div>

        <button 
          type="submit" 
          disabled={loading || !selectedMatka || !rawData.trim()}
          className="append-btn"
        >
          {loading ? '⏳ Appending...' : '💾 Append Data'}
        </button>

        {message && (
          <div className={`message ${message.includes('✅') ? 'success' : 'error'}`}>
            {message}
          </div>
        )}
      </form>
    </div>
  );
};

export default BulkDataInput;