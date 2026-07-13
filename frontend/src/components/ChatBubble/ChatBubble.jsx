import React from 'react';
import styles from './ChatBubble.module.css';

/**
 * Extracts and returns the assistant's human-readable text field from the message content.
 */
const getAssistantMessageContent = (message) => {
  if (!message || message.content === undefined || message.content === null) {
    return '';
  }

  const { role, content } = message;

  if (role !== 'assistant') {
    return content;
  }

  const extractTextField = (obj) => {
    if (obj.response !== undefined && obj.response !== null) {
      return String(obj.response);
    }
    if (obj.assistant_response !== undefined && obj.assistant_response !== null) {
      return String(obj.assistant_response);
    }
    if (obj.message !== undefined && obj.message !== null) {
      return String(obj.message);
    }
    return '';
  };

  if (typeof content === 'object') {
    return extractTextField(content);
  }

  if (typeof content === 'string') {
    const trimmed = content.trim();
    if (trimmed.startsWith('{') && trimmed.endsWith('}')) {
      try {
        const parsed = JSON.parse(trimmed);
        if (parsed && typeof parsed === 'object') {
          return extractTextField(parsed);
        }
      } catch (e) {
        // Fall back to original content if parsing fails
      }
    }
  }

  return content;
};

/**
 * Chat Bubble rendering individual representative/assistant messages.
 */
const ChatBubble = ({ message }) => {
  const isAssistant = message.role === 'assistant';

  return (
    <div className={`${styles.bubbleWrapper} ${isAssistant ? styles.assistantWrapper : styles.userWrapper}`}>
      <div className={styles.avatar}>
        {isAssistant ? 'AI' : 'REP'}
      </div>
      <div className={styles.messageContent}>
        <div className={`${styles.bubble} ${isAssistant ? styles.assistantBubble : styles.userBubble}`}>
          <p className={styles.text}>{getAssistantMessageContent(message)}</p>
        </div>
        <span className={styles.timestamp}>{message.timestamp}</span>
      </div>
    </div>
  );
};

export default ChatBubble;

