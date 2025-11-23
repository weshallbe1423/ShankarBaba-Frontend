import React from 'react';

const JodiPredictions = ({ predictions }) => {
  return (
    <div className="jodi-predictions">
      <div className="top-jodis">
        <h4>🎯 Top Jodis</h4>
        <div className="jodi-list">
          {predictions.topJodis.map((jodi, index) => (
            <span key={index} className="jodi">{jodi}</span>
          ))}
        </div>
      </div>

      {predictions.combinedPredictions?.panelJodis && (
        <div className="panel-jodis">
          <h4>📊 Panel Jodis</h4>
          <div className="jodi-list detailed">
            {predictions.combinedPredictions.panelJodis
              .slice(0, 5)
              .map((jodi, index) => (
                <div key={index} className="jodi-item">
                  <span className="jodi">{jodi.jodi}</span>
                  <span className="score">Score: {jodi.score}</span>
                </div>
              ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default JodiPredictions;