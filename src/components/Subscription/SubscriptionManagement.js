// components/Subscription/SubscriptionManagement.js
import React, { useState, useEffect } from 'react';
import { subscriptionService } from '../../services/subscriptionService';
import { api } from '../../services/api'; // Import your main API
import { useAuth } from '../../context/AuthContext';
import "../../css/SubscriptionManagement.css"

const SubscriptionManagement = () => {
  const { user } = useAuth();
  const [users, setUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [subscriptionData, setSubscriptionData] = useState({
    allowedGames: [],
    dataPeriod: 30,
    isActive: true
  });
  const [loading, setLoading] = useState(false);
  const [gamesLoading, setGamesLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [gamesList, setGamesList] = useState([]);

  useEffect(() => {
    loadUsers();
    loadGamesList();
  }, []);

  const loadUsers = async () => {
    try {
      const response = await subscriptionService.getAllSubscriptions();
      console.log('Users response:', response); // Debug log
      
      // Handle different response formats
      let usersData = [];
      if (response.data && Array.isArray(response.data)) {
        usersData = response.data;
      } else if (response.data && response.data.data && Array.isArray(response.data.data)) {
        usersData = response.data.data;
      } else if (response.data && typeof response.data === 'object') {
        // If it's a single object, wrap it in an array
        usersData = [response.data];
      }
      
      console.log('Processed users data:', usersData); // Debug log
      setUsers(usersData);
    } catch (error) {
      console.error('Error loading users:', error);
      setMessage('Error loading users: ' + (error.response?.data?.message || error.message));
      setUsers([]); // Ensure users is always an array
    }
  };

  const loadGamesList = async () => {
    setGamesLoading(true);
    try {
      // Use your actual API endpoint for matka list
      const response = await api.getMatkaList();
      console.log('Games list response:', response); // Debug log
      
      let gamesData = [];
      if (response.data && response.data.success && Array.isArray(response.data.data)) {
        gamesData = response.data.data;
      } else if (Array.isArray(response.data)) {
        gamesData = response.data;
      }
      
      console.log('Processed games data:', gamesData);
      setGamesList(gamesData);
    } catch (error) {
      console.error('Error loading games list:', error);
      setMessage('Error loading games list: ' + (error.response?.data?.message || error.message));
      // Fallback to empty array
      setGamesList([]);
    } finally {
      setGamesLoading(false);
    }
  };

  const handleUserSelect = (user) => {
    console.log('Selected user:', user);
    
    // Extract allowed games - handle both string arrays and object arrays
    let allowedGames = [];
    if (user.subscription?.allowedGames) {
      if (Array.isArray(user.subscription.allowedGames)) {
        // If it's an array of objects, extract the IDs
        if (user.subscription.allowedGames.length > 0 && typeof user.subscription.allowedGames[0] === 'object') {
          allowedGames = user.subscription.allowedGames.map(game => game.id || game._id);
        } else {
          // If it's already an array of strings (game IDs)
          allowedGames = user.subscription.allowedGames;
        }
      }
    }

    setSelectedUser(user);
    setSubscriptionData({
      allowedGames: allowedGames,
      dataPeriod: user.subscription?.dataPeriod || 30,
      isActive: user.subscription?.isActive || false
    });
  };

  const handleGameToggle = (gameId) => {
    setSubscriptionData(prev => ({
      ...prev,
      allowedGames: prev.allowedGames.includes(gameId)
        ? prev.allowedGames.filter(id => id !== gameId)
        : [...prev.allowedGames, gameId]
    }));
  };

  const handleUpdateSubscription = async () => {
    if (!selectedUser) return;
    
    setLoading(true);
    setMessage('');
    try {
      const userId = selectedUser.userId || selectedUser._id || selectedUser.id;
      console.log('Updating subscription for user:', userId, 'with data:', subscriptionData);
      
      await subscriptionService.updateUserSubscription(userId, subscriptionData);
      setMessage('✅ Subscription updated successfully!');
      loadUsers(); // Refresh the list
    } catch (error) {
      console.error('Error updating subscription:', error);
      setMessage('❌ Error updating subscription: ' + (error.response?.data?.message || error.message));
    } finally {
      setLoading(false);
    }
  };

  const handleToggleSubscription = async (isActive) => {
    if (!selectedUser) return;
    
    setLoading(true);
    setMessage('');
    try {
      const userId = selectedUser.userId || selectedUser._id || selectedUser.id;
      await subscriptionService.toggleSubscription(userId, isActive);
      setMessage(`✅ Subscription ${isActive ? 'activated' : 'deactivated'} successfully!`);
      loadUsers();
    } catch (error) {
      console.error('Error toggling subscription:', error);
      setMessage('❌ Error toggling subscription: ' + (error.response?.data?.message || error.message));
    } finally {
      setLoading(false);
    }
  };

  // Check if user is admin
  if (user?.role !== 'admin') {
    return (
      <div className="access-denied">
        <h2>🔒 Access Denied</h2>
        <p>You need admin privileges to access subscription management.</p>
      </div>
    );
  }

  return (
    <div className="subscription-management">
      <div className="page-header">
        <h2>💎 Subscription Management</h2>
        <p>Manage user subscriptions and access permissions</p>
      </div>
      
      {message && (
        <div className={`message ${message.includes('❌') ? 'error' : 'success'}`}>
          {message}
        </div>
      )}

      <div className="management-layout">
        <div className="users-list">
          <div className="section-header">
            <h3>👥 Users ({users.length})</h3>
            <button onClick={loadUsers} className="refresh-btn">
              🔄 Refresh
            </button>
          </div>
          
          {!Array.isArray(users) || users.length === 0 ? (
            <div className="empty-state">
              <p>No users found or data format is invalid</p>
              <button onClick={loadUsers} className="retry-btn">
                🔄 Retry Loading
              </button>
            </div>
          ) : (
            users.map(user => {
              const userId = user.userId || user._id || user.id;
              const userName = user.name || 'Unknown User';
              const userEmail = user.email || 'No email';
              const userRole = user.role || 'user';
              
              // Truncate long emails for better display
              const displayEmail = userEmail.length > 25 
                ? userEmail.substring(0, 25) + '...' 
                : userEmail;
              
              return (
                <div
                  key={userId}
                  className={`user-card ${selectedUser?.userId === userId ? 'selected' : ''}`}
                  onClick={() => handleUserSelect(user)}
                >
                  <div className="user-info">
                    <div className="user-main">
                      <strong>{userName}</strong>
                      <span className="user-email" title={userEmail}>
                        {displayEmail}
                      </span>
                    </div>
                    <div className="user-meta">
                      <span className="user-role">{userRole}</span>
                      <span className={`status ${user.subscription?.isActive ? 'active' : 'inactive'}`}>
                        {user.subscription?.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </div>
                  </div>
                  <div className="subscription-info">
                    {user.subscription?.daysRemaining ? (
                      <span className="days-remaining">
                        {user.subscription.daysRemaining} days remaining
                      </span>
                    ) : (
                      <span className="no-subscription">No subscription</span>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {selectedUser && (
          <div className="subscription-editor">
            <div className="editor-header">
              <h3>Edit Subscription</h3>
              <div className="user-details">
                <strong>{selectedUser.name || selectedUser.email}</strong>
                <span className="user-role">{selectedUser.role}</span>
              </div>
            </div>
            
            <div className="form-section">
              <div className="form-group">
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={subscriptionData.isActive}
                    onChange={(e) => setSubscriptionData({
                      ...subscriptionData,
                      isActive: e.target.checked
                    })}
                  />
                  <span className="checkmark"></span>
                  Active Subscription
                </label>
              </div>

              <div className="form-group">
                <label>Subscription Period (days):</label>
                <input
                  type="number"
                  value={subscriptionData.dataPeriod}
                  onChange={(e) => setSubscriptionData({
                    ...subscriptionData,
                    dataPeriod: parseInt(e.target.value) || 30
                  })}
                  min="1"
                  max="365"
                  className="number-input"
                />
              </div>

              <div className="form-group">
                <label>Allowed Games ({subscriptionData.allowedGames.length} selected):</label>
                {gamesLoading ? (
                  <div className="loading-games">Loading games...</div>
                ) : gamesList.length === 0 ? (
                  <div className="no-games">No games available</div>
                ) : (
                  <div className="games-list">
                    {gamesList.map(game => (
                      <label key={game.id} className="game-checkbox">
                        <input
                          type="checkbox"
                          checked={subscriptionData.allowedGames.includes(game.id)}
                          onChange={() => handleGameToggle(game.id)}
                        />
                        <span className="checkmark"></span>
                        <div className="game-info">
                          <div className="game-name">{game.name}</div>
                          <div className="game-id">{game.id}</div>
                        </div>
                      </label>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="actions">
              <button 
                onClick={handleUpdateSubscription}
                disabled={loading}
                className="btn-primary"
              >
                {loading ? '⏳ Updating...' : '💾 Update Subscription'}
              </button>
              
              <button 
                onClick={() => handleToggleSubscription(!subscriptionData.isActive)}
                disabled={loading}
                className={`btn-secondary ${subscriptionData.isActive ? 'deactivate' : 'activate'}`}
              >
                {subscriptionData.isActive ? '⏸️ Deactivate' : '▶️ Activate'}
              </button>
            </div>

            {/* Debug information */}
            <div className="debug-info" style={{ marginTop: '20px', padding: '10px', background: '#f5f5f5', borderRadius: '4px', fontSize: '12px' }}>
              <strong>Debug Info:</strong>
              <div>Selected User ID: {selectedUser.userId || selectedUser._id || selectedUser.id}</div>
              <div>Subscription Data: {JSON.stringify(subscriptionData)}</div>
              <div>Total Games Available: {gamesList.length}</div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SubscriptionManagement;