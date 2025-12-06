// components/GameAccess.js
import React, { useState, useEffect } from 'react';
import { subscriptionService } from '../services/api';

const GameAccess = ({ userId, gameId, children }) => {
  const [hasAccess, setHasAccess] = useState(false);
  const [loading, setLoading] = useState(true);
  const [subscriptionStatus, setSubscriptionStatus] = useState(null);

  useEffect(() => {
    checkAccess();
  }, [userId, gameId]);

  const checkAccess = async () => {
    try {
      const [accessResponse, statusResponse] = await Promise.all([
        subscriptionService.canUserAccessGame(userId, gameId),
        subscriptionService.getSubscriptionStatus(userId)
      ]);

      setHasAccess(accessResponse.data);
      setSubscriptionStatus(statusResponse.data);
    } catch (error) {
      console.error('Error checking game access:', error);
      setHasAccess(false);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="access-checking">Checking access...</div>;
  }

  if (!hasAccess) {
    return (
      <div className="access-denied">
        <h3>Access Denied</h3>
        {!subscriptionStatus?.isActive ? (
          <p>You need an active subscription to access this game.</p>
        ) : subscriptionStatus?.isExpired ? (
          <p>Your subscription has expired. Please renew to continue playing.</p>
        ) : (
          <p>This game is not included in your subscription plan.</p>
        )}
        
        <div className="subscription-info">
          <p><strong>Status:</strong> {subscriptionStatus?.isActive ? 'Active' : 'Inactive'}</p>
          {subscriptionStatus?.daysRemaining !== undefined && (
            <p><strong>Days Remaining:</strong> {subscriptionStatus.daysRemaining}</p>
          )}
        </div>
      </div>
    );
  }

  return children;
};

export default GameAccess;