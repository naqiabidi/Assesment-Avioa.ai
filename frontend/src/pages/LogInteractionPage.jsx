import React from 'react';
import Header from '../components/Header/Header';
import InteractionForm from '../components/InteractionForm/InteractionForm';
import ChatPanel from '../components/ChatPanel/ChatPanel';
import styles from './LogInteractionPage.module.css';

/**
 * LogInteractionPage.
 * Master page displaying the split-screen view: Form (Left) and AI Assistant (Right).
 */
const LogInteractionPage = () => {
  return (
    <div className={styles.container}>
      <Header
        title="HCP Interaction Logger"
        subtitle="Log visits, calls, or emails with healthcare professionals, guided by your AI Assistant."
      />
      <div className={styles.splitLayout}>
        <div className={styles.leftPanel}>
          <InteractionForm />
        </div>
        <div className={styles.rightPanel}>
          <ChatPanel />
        </div>
      </div>
    </div>
  );
};

export default LogInteractionPage;
