import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, Navigate, useNavigate } from 'react-router-dom'; // Added useNavigate
import { AuthProvider, useAuth } from './context/AuthContext';
import AnalysisPanel from './components/AnalysisPanel';
import CrossoverAnalysis from './components/CrossoverAnalysis';
import PredictionCard from './components/PredictionCard';
import AnkPredictions from './components/AnkPredictions';
import JodiPredictions from './components/JodiPredictions';
import PattiPredictions from './components/PattiPredictions';
import RiskAssessment from './components/RiskAssessment';
import BulkDataInput from './components/BulkDataInput';
import DataManagement from './pages/DataManagement';
import Login from './components/Login';
import Register from './components/Register';
import { api } from './services/api';
import './App.css';
//Subscription
import SubscriptionManagement from './components/Subscription/SubscriptionManagement';
import UserSubscription from './components/Subscription/UserSubscription';
import SubscriptionAnalytics from './components/Subscription/SubscriptionAnalytics';

// Protected Route Component
const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();
  const navigate = useNavigate(); // Add this hook

  useEffect(() => {
    if (!loading && !isAuthenticated) {
      navigate('/login');
    }
  }, [isAuthenticated, loading, navigate]);

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  return isAuthenticated ? children : null;
};

// Main Analysis Page Component (updated with auth)
function AnalysisPage() {
  const { user, logout } = useAuth();
  const [matkaList, setMatkaList] = useState([]);
  const [selectedMatka, setSelectedMatka] = useState('');
  const [daysLimit, setDaysLimit] = useState(30);
  const [analysisData, setAnalysisData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [dateGuesses, setDateGuesses] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    initializeApp();
  }, []);

  const initializeApp = async () => {
    try {
      await loadMatkaList();
      await loadDateGuesses();
    } catch (err) {
      setError('Failed to initialize app. Please check if backend is running.');
    }
  };

  const loadMatkaList = async () => {
    try {
      const response = await api.getMatkaList();
      let gameList = response?.data?.data || [];
      console.log("gameList", gameList);
      
      setMatkaList(gameList);
      if (gameList.length > 0) {
        setSelectedMatka(gameList[0].id);
      }
    } catch (error) {
      console.error('Failed to load matka list:', error);
      setError('Cannot connect to backend server. Make sure it\'s running on port 5000.');
    }
  };

  const loadDateGuesses = async () => {
    try {
      const response = await api.getDateGuesses();
      console.log("getDateGuesses", response.data);
      
      setDateGuesses(response.data?.data || response.data);
    } catch (error) {
      console.error('Failed to load date guesses:', error);
    }
  };

  const analyzeMatka = async () => {
    if (!selectedMatka) return;
    
    setLoading(true);
    setError('');
    try {
      const response = await api.analyzeMatka(selectedMatka, daysLimit);
      setAnalysisData(response.data?.data || response.data);
    } catch (error) {
      console.error('Analysis failed:', error);
      setError('Analysis failed: ' + (error.response?.data?.error || error.message));
    } finally {
      setLoading(false);
    }
  };

  const getMatkaName = (id) => {
    return matkaList.find(m => m.id === id)?.name || id;
  };

  return (
    <div className="analysis-page">
      {/* User Info in Header */}
      <div className="user-info">
        <span className="user-email">Welcome, {user?.email}</span>
        <button onClick={logout} className="logout-button">
          Logout
        </button>
      </div>

      <div className="controls-panel">
        <div className="control-group">
          <label>Select Matka:</label>
          <select 
            value={selectedMatka} 
            onChange={(e) => setSelectedMatka(e.target.value)}
            disabled={loading}
          >
            <option value="">Select a Matka</option>
            {matkaList && matkaList.map(matka => (
              <option key={matka.id} value={matka.id}>
                {matka.name}
              </option>
            ))}
          </select>
        </div>

        <div className="control-group">
          <label>Data Period:</label>
          <select 
            value={daysLimit} 
            onChange={(e) => setDaysLimit(Number(e.target.value))}
            disabled={loading}
          >
            <option value={15}>Last 15 days</option>
            <option value={30}>Last 30 days</option>
            <option value={45}>Last 45 days</option>
            <option value={60}>Last 60 days</option>
            <option value={90}>Last 90 days</option>
            <option value={365}>Last 365 days</option>
            <option value={1000}>All data</option>
          </select>
        </div>

        <button 
          onClick={analyzeMatka} 
          disabled={loading || !selectedMatka}
          className="analyze-btn"
        >
          {loading ? '🔮 Analyzing...' : '🚀 Analyze Guess'}
        </button>
      </div>

      {error && (
        <div className="error-message">
          {error}
        </div>
      )}

      {dateGuesses && (
        <div className="date-guesses">
          <h3>📅 Today's Date-Based Guesses ({dateGuesses.date})</h3>
          <div className="guesses-list">
            {dateGuesses.guesses && dateGuesses.guesses.map((guess, index) => (
              <span key={index} className="guess-item">{guess}</span>
            ))}
          </div>
        </div>
      )}

      {analysisData && (
        <div className="results-container">
          <AnalysisPanel data={analysisData} />
          
          <div className="predictions-grid">
            <PredictionCard title="🎯 Best Jodi to Bet" className="highlight">
              <AnkPredictions 
                predictions={analysisData.predictions} 
                dateGuesses={dateGuesses}
              />
            </PredictionCard>

            <PredictionCard title="📊 Risk Assessment">
              <RiskAssessment risk={analysisData.predictions?.riskAssessment} />
            </PredictionCard>

            <PredictionCard title="🎰 Jackpot Predictions" className="jackpot">
              <PattiPredictions 
                predictions={analysisData.predictions?.jackpotPredictions} 
                type="jackpot"
              />
            </PredictionCard>

            <PredictionCard title="🔢 Jodi Analysis">
              <JodiPredictions predictions={analysisData.predictions} />
            </PredictionCard>

            <PredictionCard title="⭐ Open Patti Families">
              <PattiPredictions 
                predictions={analysisData.predictions?.topOpenFamilies} 
                type="family"
              />
            </PredictionCard>

            <PredictionCard title="⭐ Close Patti Families">
              <PattiPredictions 
                predictions={analysisData.predictions?.topCloseFamilies} 
                type="family"
              />
            </PredictionCard>
          </div>

          {analysisData.predictions?.combinedPredictions && (
            <div className="panel-predictions">
              <PredictionCard title="🎯 Panel Based Predictions" className="full-width">
                <div className="panel-grid">
                  <div>
                    <h4>📊 Panel Jodis</h4>
                    {analysisData.predictions.combinedPredictions.panelJodis &&
                     analysisData.predictions.combinedPredictions.panelJodis
                      .slice(0, 5)
                      .map((jodi, index) => (
                        <div key={index} className="prediction-item">
                          <span className="number">{jodi.jodi}</span>
                          <span className="score">Score: {jodi.score}</span>
                        </div>
                      ))}
                  </div>
                  <div>
                    <h4>📈 Panel Open Pattis</h4>
                    {analysisData.predictions.combinedPredictions.panelOpenPattis &&
                     analysisData.predictions.combinedPredictions.panelOpenPattis
                      .slice(0, 5)
                      .map((patti, index) => (
                        <div key={index} className="prediction-item">
                          <span className="number">{patti.patti}</span>
                          <span className="score">Score: {patti.score}</span>
                        </div>
                      ))}
                  </div>
                  <div>
                    <h4>📉 Panel Close Pattis</h4>
                    {analysisData.predictions.combinedPredictions.panelClosePattis &&
                     analysisData.predictions.combinedPredictions.panelClosePattis
                      .slice(0, 5)
                      .map((patti, index) => (
                        <div key={index} className="prediction-item">
                          <span className="number">{patti.patti}</span>
                          <span className="score">Score: {patti.score}</span>
                        </div>
                      ))}
                  </div>
                </div>
              </PredictionCard>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// Auth Wrapper Component (Simplified - No OTP)
function AuthWrapper() {
  const [authMode, setAuthMode] = useState('login'); // 'login', 'register'

  return (
    <div className="auth-wrapper">
      {authMode === 'login' && (
        <Login onSwitchToRegister={() => setAuthMode('register')} />
      )}
      {authMode === 'register' && (
        <Register 
          onSwitchToLogin={() => setAuthMode('login')}
        />
      )}
    </div>
  );
}

// Navigation Component with Auth
function AuthNavigation() {
  const { isAuthenticated, user, logout } = useAuth();

  console.log('AuthNavigation State:', { 
    isAuthenticated, 
    user, 
    isAdmin: user?.role === 'admin' 
  });

  if (!isAuthenticated || !user) {
    return (
      <nav className="main-nav">
        <Link to="/login" className="nav-link">🔐 Login</Link>
        <Link to="/register" className="nav-link">📝 Register</Link>
      </nav>
    );
  }

  return (
    <nav className="main-nav">
      <Link to="/" className="nav-link">📊 Analysis</Link>
      
      {/* Subscription link for all users */}
      <Link to="/my-subscription" className="nav-link">💎 My Subscription</Link>
      
      {/* Admin only links */}
      {user.role === 'admin' && (
        <>
          <Link to="/data-management" className="nav-link">📝 Data Management</Link>
          <Link to="/subscription-management" className="nav-link">👑 Subscription Management</Link>
          <Link to="/subscription-analytics" className="nav-link">📈 Subscription Analytics</Link>
          <span className="admin-badge">👑 Admin</span>
        </>
      )}
      
      <div className="user-info">
        <span className="user-email">
          {user.email}
        </span>
        <button onClick={logout} className="logout-button">
          Logout
        </button>
      </div>
    </nav>
  );
}

// Main App Component with Routing
function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="app">
          <header className="app-header">
            <h1>🎰 JAY SHANKAR Analysis Tool</h1>
            <p>Advanced probability analysis for educational purposes</p>
            
            <AuthNavigation />
          </header>

          <main className="main-content">
            <Routes>
              <Route path="/login" element={<AuthWrapper />} />
              <Route path="/register" element={<AuthWrapper />} />
              <Route 
                path="/" 
                element={
                  <ProtectedRoute>
                    <AnalysisPage />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/data-management" 
                element={
                  <ProtectedRoute>
                    <DataManagement />
                  </ProtectedRoute>
                } 
              />
              {/* Add new subscription routes */}
              <Route 
                path="/my-subscription" 
                element={
                  <ProtectedRoute>
                    <UserSubscription />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/subscription-management" 
                element={
                  <ProtectedRoute>
                    <SubscriptionManagement />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/subscription-analytics" 
                element={
                  <ProtectedRoute>
                    <SubscriptionAnalytics />
                  </ProtectedRoute>
                } 
              />
            </Routes>
          </main>

          <footer className="app-footer">
            <p>⚠️ For educational and study purposes only</p>
          </footer>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;