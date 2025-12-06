import React from "react";
import "../css/MethodGroup.css"; // ⬅️ import CSS file

const AnkPredictions = ({ predictions }) => {
  if (!predictions?.precise4JodiPredictions?.detailedPredictions) {
    return <div className="mg-no-data">No data</div>;
  }

  const detailed = predictions.precise4JodiPredictions.detailedPredictions;

  // STEP 1: Sort by score → take TOP 5
  const topFive = [...detailed]
    .sort((a, b) => b.totalScore - a.totalScore)
    .slice(0, 5);

  // Allowed pattern logic
  const allowedPattern = ["12", "23"];

  // STEP 3: Grouping Logic
  const groups = {
    matrix: [],
    pattern: [],
    gap: []
  };

  topFive.forEach((item) => {
    item.methods.forEach((method) => {
      if (method === "matrix") groups.matrix.push(item.jodi);
      if (method === "gap") groups.gap.push(item.jodi);
      if (method === "pattern" && allowedPattern.includes(item.jodi)) {
        groups.pattern.push(item.jodi);
      }
    });
  });

  return (
    <div className="mg-container">
      <h3 className="mg-title">🧠 Method Wise Predictions</h3>

      <div className="mg-row">
        <span className="mg-label mg-matrix">Matrix:</span>
        <span className="mg-values">{groups.matrix.join(", ")}</span>
      </div>

      <div className="mg-row">
        <span className="mg-label mg-pattern">Pattern:</span>
        <span className="mg-values">{groups.pattern.join(", ")}</span>
      </div>

      <div className="mg-row">
        <span className="mg-label mg-gap">Gap:</span>
        <span className="mg-values">{groups.gap.join(", ")}</span>
      </div>
    </div>
  );
};

export default AnkPredictions;
