import React from 'react';

const PattiPredictions = ({ predictions, type = 'jackpot' }) => {
  if (type === 'jackpot') {
    return (
      <div className="patti-predictions jackpot">
        <div className="patti-list">
          {predictions.topJackpotPattis.slice(0, 8).map((patti, index) => (
            <div key={index} className="patti-item jackpot">
              <span className="patti">{patti}</span>
              <span className="rank">#{index + 1}</span>
            </div>
          ))}
        </div>
        
        {predictions.detailedPattiInfo && predictions.detailedPattiInfo.length > 0 && (
          <div className="detailed-pattis">
            <h4>📊 Top Detailed</h4>
            {predictions.detailedPattiInfo.slice(0, 3).map((info, index) => (
              <div key={index} className="detailed-item">
                <span className="patti">{info.patti}</span>
                <span className="cut">→ {info.cutPatti}</span>
                <span className="score">({info.score})</span>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  if (type === 'family') {
    return (
      <div className="patti-predictions family">
        {predictions.map((family, index) => (
          <div key={index} className="family-group">
            <h4>Ank {family.sum}</h4>
            <div className="patti-list">
              {family.patti.map((patti, pIndex) => (
                <span key={pIndex} className="patti family">{patti}</span>
              ))}
            </div>
          </div>
        ))}
      </div>
    );
  }

  return null;
};

export default PattiPredictions;