import React from 'react';

const RiskAssessment = ({ risk }) => {
  const getRiskColor = (level) => {
    switch (level) {
      case 'Low': return '#10b981';
      case 'Medium-Low': return '#84cc16';
      case 'Medium-High': return '#f59e0b';
      case 'High': return '#ef4444';
      default: return '#6b7280';
    }
  };

  return (
    <div className="risk-assessment">
      <div className="risk-metrics">
        <div className="metric">
          <span className="label">Confidence:</span>
          <span className="value">{risk.confidenceInterval.average}%</span>
        </div>
        <div className="metric">
          <span className="label">Risk Level:</span>
          <span 
            className="value risk-level"
            style={{ color: getRiskColor(risk.riskLevel) }}
          >
            {risk.riskLevel}
          </span>
        </div>
        <div className="metric">
          <span className="label">Success Probability:</span>
          <span className="value">{risk.successProbability}%</span>
        </div>
      </div>

      {risk.recommendations && risk.recommendations.length > 0 && (
        <div className="recommendations">
          <h4>💡 Recommendations</h4>
          <ul>
            {risk.recommendations.map((rec, index) => (
              <li key={index}>{rec}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

export default RiskAssessment;