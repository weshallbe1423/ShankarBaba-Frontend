import React from 'react';

const PredictionCard = ({ title, children, className = '' }) => {
  return (
    <div className={`prediction-card ${className}`}>
      <h3>{title}</h3>
      <div className="card-content">
        {children}
      </div>
    </div>
  );
};

export default PredictionCard;