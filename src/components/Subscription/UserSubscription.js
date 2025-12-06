// components/Subscription/UserSubscription.js
import React, { useState, useEffect } from 'react';
import { subscriptionService } from '../../services/subscriptionService';
import { useAuth } from '../../context/AuthContext';

const UserSubscription = () => {
  const { user } = useAuth();
  const [subscription, setSubscription] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (user) {
      loadSubscription();
    }
  }, [user]);

  const loadSubscription = async () => {
    try {
      const response = await subscriptionService.getUserSubscription(user.id);
      setSubscription(response.data);
    } catch (error) {
      setError('Failed to load subscription details');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="loading">Loading subscription details...</div>;
  if (error) return <div className="error">{error}</div>;

  return (
    <div className="user-subscription">
      <h2>My Subscription</h2>
      
      <div className={`subscription-card ${subscription.subscription.isActive ? 'active' : 'inactive'}`}>
        <div className="subscription-header">
          <h3>Subscription Status</h3>
          <span className={`status-badge ${subscription.subscription.isActive ? 'active' : 'inactive'}`}>
            {subscription.subscription.isActive ? 'ACTIVE' : 'INACTIVE'}
          </span>
        </div>

        <div className="subscription-details">
          <div className="detail-item">
            <label>Plan Duration:</label>
            <span>{subscription.subscription.dataPeriod} days</span>
          </div>
          
          <div className="detail-item">
            <label>Expiration Date:</label>
            <span>
              {subscription.subscription.expiresAt 
                ? new Date(subscription.subscription.expiresAt).toLocaleDateString()
                : 'N/A'
              }
            </span>
          </div>

          <div className="detail-item">
            <label>Days Remaining:</label>
            <span className={subscription.subscription.daysRemaining < 7 ? 'warning' : ''}>
              {subscription.subscription.daysRemaining || 0}
            </span>
          </div>

          <div className="detail-item">
            <label>Accessible Games:</label>
            <span>{subscription.subscription.allowedGames?.length || 0} games</span>
          </div>
        </div>

        {!subscription.subscription.isActive && (
          <div className="upgrade-prompt">
            <p>Your subscription is not active. Please contact support to activate your subscription.</p>
          </div>
        )}

        {subscription.subscription.isExpired && (
          <div className="expired-warning">
            <p>Your subscription has expired. Please renew to continue accessing games.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default UserSubscription;