import React from 'react';

const AnalysisPanel = ({ data }) => {
  return (
    <div className="analysis-panel">
      <div className="analysis-header">
        <h2>📊 Analysis Report: {data.matkaName}</h2>
        <div className="analysis-meta">
          <span>📅 Period: {data.daysLimit || 'All'} days</span>
          <span>📈 Data Points: {data.dataPoints}</span>
          <span>🕐 Analyzed: {new Date(data.analysisDate).toLocaleTimeString()}</span>
        </div>
      </div>

      <div className="summary-grid">
        <div className="summary-item">
          <h4>🔢 Frequent Digits</h4>
          <div className="digits-list">
            {data.summary.frequentDigits.map((digit, index) => (
              <span key={index} className="digit">{digit}</span>
            ))}
          </div>
        </div>

        <div className="summary-item">
          <h4>📈 Top Open Sums</h4>
          <div className="sums-list">
            {data.summary.topOpenSums.map((sum, index) => (
              <span key={index} className="sum">{sum}</span>
            ))}
          </div>
        </div>

        <div className="summary-item">
          <h4>📉 Top Close Sums</h4>
          <div className="sums-list">
            {data.summary.topCloseSums.map((sum, index) => (
              <span key={index} className="sum">{sum}</span>
            ))}
          </div>
        </div>

        <div className="summary-item">
          <h4>📊 Historical Accuracy</h4>
          <div className={`accuracy ${data.predictions.historicalAccuracy > 70 ? 'high' : 
                            data.predictions.historicalAccuracy > 50 ? 'medium' : 'low'}`}>
            {data.predictions.historicalAccuracy}%
          </div>
        </div>
      </div>
    </div>
  );
};

export default AnalysisPanel;