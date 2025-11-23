// src/components/CrossoverAnalysis.js
import React from 'react';

const CrossoverAnalysis = ({ crossoverInsights }) => {
  if (!crossoverInsights || crossoverInsights.totalCrossoverPatterns === 0) {
    return null;
  }

  return (
    <div className="crossover-analysis">
      <h4>🔄 Open/Close Crossover Patterns</h4>
      <div className="crossover-stats">
        <div className="crossover-stat">
          <span className="label">Total Crossovers:</span>
          <span className="value">{crossoverInsights.totalCrossoverPatterns}</span>
        </div>
      </div>
      
      {crossoverInsights.openAsClose.length > 0 && (
        <div className="crossover-section">
          <h5>📈 Open → Close Patterns</h5>
          <div className="pattern-list">
            {crossoverInsights.openAsClose.map((pattern, index) => (
              <div key={index} className="pattern-item">
                <span className="number">{pattern.open}</span>
                <span className="arrow">→</span>
                <span className="number">{pattern.close}</span>
              </div>
            ))}
          </div>
        </div>
      )}
      
      {crossoverInsights.closeAsOpen.length > 0 && (
        <div className="crossover-section">
          <h5>📉 Close → Open Patterns</h5>
          <div className="pattern-list">
            {crossoverInsights.closeAsOpen.map((pattern, index) => (
              <div key={index} className="pattern-item">
                <span className="number">{pattern.close}</span>
                <span className="arrow">→</span>
                <span className="number">{pattern.open}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default CrossoverAnalysis;