import React from 'react';

const AnkPredictions = ({ predictions, dateGuesses }) => {
  const getBestAnkToBet = () => {
    if (!dateGuesses || !predictions.ankPredictions) return [];
    
    const base_array = dateGuesses.guesses;
    const openAnk = predictions.topOpenSums.join(',');
    const closeAnk = predictions.topCloseSums.join(',');
    const predictedAnks = predictions.ankPredictions.finalAnkPredictions
      .slice(0, 3)
      .map(a => a.ank.toString());
    
    const arrays = [openAnk, closeAnk, ...predictedAnks];
    return base_array.filter(x => arrays.some(arr => arr.includes(x.toString())));
  };

  const bestAnks = getBestAnkToBet();

  return (
    <div className="ank-predictions">
      {bestAnks.length > 0 ? (
        <div className="best-anks">
          <h4>🎯 Recommended Anks</h4>
          <div className="ank-list highlighted">
            {bestAnks.map((ank, index) => (
              <span key={index} className="ank highlighted">{ank}</span>
            ))}
          </div>
        </div>
      ) : (
        <div className="no-prediction">No strong predictions available</div>
      )}

      {predictions.ankPredictions && (
        <div className="ank-details">
          <h4>🔮 Predicted Top Anks</h4>
          <div className="ank-list">
            {predictions.ankPredictions.finalAnkPredictions
              .slice(0, 5)
              .map((pred, index) => (
                <div key={index} className="ank-item">
                  <span className="ank">{pred.ank}</span>
                  <span className="score">({pred.score})</span>
                </div>
              ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default AnkPredictions;