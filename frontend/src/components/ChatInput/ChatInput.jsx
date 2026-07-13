import React, { useState } from 'react';
import styles from './ChatInput.module.css';

// Quick suggestion prompts
const SUGGESTION_CHIPS = [
  "Log today's visit",
  "Edit last interaction",
  "Schedule follow-up",
  "Show HCP history",
  "Summarize today's meeting"
];

/**
 * ChatInput component containing prompt box and suggestion action items.
 */
const ChatInput = ({ onSend, onClear, disabled }) => {
  const [text, setText] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (text.trim() && !disabled) {
      onSend(text.trim());
      setText('');
    }
  };

  const handleKeyPress = (e) => {
    // Send message on Enter without Shift, allow new line on Shift+Enter
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  const handleAttachClick = () => {
    if (disabled) return;
    alert("Attachment interface is for demonstration purposes in Phase 2.");
  };

  const handleMicClick = () => {
    if (disabled) return;
    alert("Microphone voice recognition is for demonstration purposes in Phase 2.");
  };

  const handleChipClick = (chipText) => {
    if (disabled) return;
    setText(chipText);
  };

  return (
    <div className={styles.inputContainer}>
      {/* Suggestion Chips */}
      <div className={styles.chipsWrapper}>
        {SUGGESTION_CHIPS.map((chip, idx) => (
          <button
            key={idx}
            type="button"
            className={styles.chip}
            onClick={() => handleChipClick(chip)}
            disabled={disabled}
          >
            {chip}
          </button>
        ))}
      </div>

      <form onSubmit={handleSubmit} className={styles.inputWrapper}>
        <textarea
          className={styles.textarea}
          placeholder={disabled ? "AI Assistant is thinking..." : "Describe your interaction with the healthcare professional..."}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKeyPress}
          rows={2}
          disabled={disabled}
        />
        <div className={styles.actionBar}>
          <div className={styles.leftActions}>
            <button
              type="button"
              onClick={handleAttachClick}
              className={styles.iconButton}
              title="Attach Visit Audio/Log"
              disabled={disabled}
            >
              📎
            </button>
            <button
              type="button"
              onClick={handleMicClick}
              className={styles.iconButton}
              title="Voice Transcribe"
              disabled={disabled}
            >
              🎤
            </button>
            <button
              type="button"
              onClick={onClear}
              className={styles.clearBtn}
              disabled={disabled}
            >
              Clear Chat
            </button>
          </div>
          <button
            type="submit"
            disabled={!text.trim() || disabled}
            className={styles.sendBtn}
          >
            {disabled ? '...' : 'Send'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default ChatInput;
