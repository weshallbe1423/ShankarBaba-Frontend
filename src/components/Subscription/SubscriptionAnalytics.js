// components/Subscription/SubscriptionAnalytics.js
import React, { useState, useEffect } from 'react';
import { subscriptionService } from '../../services/subscriptionService';

const SubscriptionAnalytics = () => {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAnalytics();
  }, []);

  const loadAnalytics = async () => {
    try {
      const response = await subscriptionService.getSubscriptionAnalytics();
      setAnalytics(response.data);
    } catch (error) {
      console.error('Error loading analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div>Loading analytics...</div>;
  if (!analytics) return <div>No analytics data available</div>;

  return (
    <div className="subscription-analytics">
      <h2>Subscription Analytics</h2>
      
      <div className="stats-grid">
        <div className="stat-card">
          <h3>Total Users</h3>
          <div className="stat-number">{analytics.totalUsers}</div>
        </div>
        
        <div className="stat-card active">
          <h3>Active Subscriptions</h3>
          <div className="stat-number">{analytics.activeSubscriptions}</div>
        </div>
        
        <div className="stat-card expired">
          <h3>Expired Subscriptions</h3>
          <div className="stat-number">{analytics.expiredSubscriptions}</div>
        </div>
        
        <div className="stat-card inactive">
          <h3>No Subscription</h3>
          <div className="stat-number">{analytics.noSubscription}</div>
        </div>
        
        <div className="stat-card">
          <h3>Activation Rate</h3>
          <div className="stat-number">{analytics.activationRate}%</div>
        </div>
      </div>
    </div>
  );
};

export default SubscriptionAnalytics;