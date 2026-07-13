import React, { useEffect, useRef } from 'react';
import { useAppDispatch, useAppSelector } from '../../hooks/storeHooks';
import { clearChat } from '../../redux/slices/chatSlice';
import { sendChatMessage } from '../../redux/slices/interactionSlice';
import ChatBubble from '../ChatBubble/ChatBubble';
import ChatInput from '../ChatInput/ChatInput';
import Card from '../Card/Card';
import SmartRecommendations from '../SmartRecommendations/SmartRecommendations';
import styles from './ChatPanel.module.css';

/**
 * ChatPanel component representing the AI CRM Assistant.
 * Coordinates conversation list, prompt inputs, status trackers, and recommendations.
 */
const ChatPanel = () => {
  const dispatch = useAppDispatch();
  const { messages, loading, error } = useAppSelector((state) => state.chat);
  const scrollRef = useRef(null);

  // Auto scroll to bottom when new messages arrive or loading status updates
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, loading]);

  const handleSendMessage = (content) => {
    if (content.trim()) {
      dispatch(sendChatMessage(content));
    }
  };

  const handleClearChat = () => {
    // Show clear confirmation dialog
    if (window.confirm("Are you sure you want to clear the entire chat history?")) {
      dispatch(clearChat());
    }
  };

  // Find the last assistant message with structured recommendation details
  const lastAssistantWithRec = [...messages]
    .reverse()
    .find((msg) => msg.role === 'assistant' && msg.structured_data && Object.keys(msg.structured_data).length > 0);

  return (
    <Card 
      title="AI CRM Assistant" 
      className={styles.chatCard}
      headerActions={<span className={styles.statusIndicator}>Copilot Active</span>}
    >
      <div className={styles.chatContainer}>
        <div className={styles.scrollArea}>
          {messages.length === 0 ? (
            <div className={styles.emptyState}>
              <div className={styles.emptyIcon}>🤖</div>
              <p className={styles.emptyTitle}>Your AI Assistant is ready</p>
              <p className={styles.emptyText}>Describe your interaction with the HCP in your own words, and let the AI fill out the form for you.</p>
            </div>
          ) : (
            <>
              {messages.map((msg, idx) => {
                // Determine message delivery status
                let status = null;
                if (msg.role === 'user') {
                  const isLastUser = !messages.slice(idx + 1).some(m => m.role === 'user');
                  status = isLastUser && loading ? 'Sending...' : 'Delivered';
                }
                
                return (
                  <div key={msg.id || idx} className={styles.bubbleWrapper}>
                    <ChatBubble message={msg} />
                    {status && (
                      <span className={styles.deliveryStatus} aria-live="polite">
                        {status}
                      </span>
                    )}
                  </div>
                );
              })}
              
              {loading && (
                <ChatBubble 
                  message={{
                    id: 'typing',
                    role: 'assistant',
                    content: 'Thinking and analyzing interaction details...',
                    timestamp: 'Typing'
                  }} 
                />
              )}
              
              {error && (
                <div style={{ color: '#ef4444', fontSize: '0.8rem', padding: '0.5rem 1rem', background: '#fef2f2', border: '1px solid #fca5a5', borderRadius: '4px', margin: '0.5rem 0' }}>
                  <strong>Error:</strong> {error}
                </div>
              )}
            </>
          )}
          <div ref={scrollRef} />
        </div>

        {/* Smart Recommendations Card */}
        {lastAssistantWithRec && (
          <div className={styles.recWrapper}>
            <SmartRecommendations data={lastAssistantWithRec.structured_data} />
          </div>
        )}

        <div className={styles.inputArea}>
          <ChatInput onSend={handleSendMessage} onClear={handleClearChat} disabled={loading} />
        </div>
      </div>
    </Card>
  );
};

export default ChatPanel;
