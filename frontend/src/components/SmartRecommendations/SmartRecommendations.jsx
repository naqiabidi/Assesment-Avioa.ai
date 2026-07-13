import React from 'react';
import Card from '../Card/Card';
import styles from './SmartRecommendations.module.css';

/**
 * SmartRecommendations component rendering follow-up cards
 * based on AI response structured payloads.
 */
const SmartRecommendations = ({ data }) => {
  if (!data || Object.keys(data).length === 0) {
    return null;
  }

  const products = data.products_discussed || data.products || [];
  const followUpDate = data.follow_up_date || data.followUp;
  const sentiment = data.sentiment || 'Neutral';

  // Compute recommendations dynamically from parsed AI variables
  const priority = sentiment === 'Negative' ? 'High' : (sentiment === 'Positive' ? 'Medium' : 'Low');
  const nextAction = data.meeting_summary 
    ? `Follow up regarding discussions: "${data.meeting_summary.slice(0, 60)}..."`
    : `Schedule follow-up visit for product review.`;

  const suggestDoc = products.length > 0
    ? `Latest ${products[0]} Clinical Efficacy & Safety Trial Data`
    : "Standard Cardiovascular Safety Guidelines & Brochure";

  const suggestMaterial = products.length > 0
    ? `${products[0]} Doctor Starter Kit & Sample Pack`
    : "HCP Reference Guide Sheets";

  return (
    <Card title="Smart AI Recommendations" className={styles.recCard}>
      <div className={styles.container}>
        <div className={styles.recRow}>
          <div className={styles.recLabel}>Priority Level:</div>
          <div className={`${styles.priority} ${styles[priority.toLowerCase()]}`}>
            {priority} Priority
          </div>
        </div>
        
        <div className={styles.recRow}>
          <div className={styles.recLabel}>Recommended Next Action:</div>
          <div className={styles.recVal}>{nextAction}</div>
        </div>

        {followUpDate && (
          <div className={styles.recRow}>
            <div className={styles.recLabel}>Suggested Follow-up Date:</div>
            <div className={styles.recVal}>{followUpDate}</div>
          </div>
        )}

        <div className={styles.recRow}>
          <div className={styles.recLabel}>Suggested Reference Document:</div>
          <div className={styles.recVal}>{suggestDoc}</div>
        </div>

        <div className={styles.recRow}>
          <div className={styles.recLabel}>Suggested Product Material:</div>
          <div className={styles.recVal}>{suggestMaterial}</div>
        </div>
      </div>
    </Card>
  );
};

export default SmartRecommendations;
