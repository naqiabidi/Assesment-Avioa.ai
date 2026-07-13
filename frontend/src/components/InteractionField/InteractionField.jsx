import React from 'react';
import styles from './InteractionField.module.css';

/**
 * Reusable input field component mapping standard HTML inputs, textareas,
 * dropdowns, and chip-based multiselect elements.
 */
const InteractionField = ({
  label,
  name,
  type = 'text', // text, date, textarea, select, multiselect
  value,
  onChange,
  options = [],
  placeholder = '',
  required = false,
  error = null,
}) => {
  
  const handleTextChange = (e) => {
    onChange(e.target.value);
  };

  const handleMultiSelectToggle = (optionValue) => {
    const currentList = Array.isArray(value) ? value : [];
    if (currentList.includes(optionValue)) {
      onChange(currentList.filter((item) => item !== optionValue));
    } else {
      onChange([...currentList, optionValue]);
    }
  };

  return (
    <div className={styles.fieldWrapper}>
      {label && (
        <label className={styles.label} htmlFor={name}>
          {label} {required && <span className={styles.required}>*</span>}
        </label>
      )}

      {type === 'text' && (
        <input
          id={name}
          name={name}
          type="text"
          className={styles.input}
          placeholder={placeholder}
          value={value || ''}
          onChange={handleTextChange}
          required={required}
        />
      )}

      {type === 'date' && (
        <input
          id={name}
          name={name}
          type="date"
          className={styles.input}
          value={value || ''}
          onChange={handleTextChange}
          required={required}
        />
      )}

      {type === 'textarea' && (
        <textarea
          id={name}
          name={name}
          className={styles.textarea}
          placeholder={placeholder}
          value={value || ''}
          onChange={handleTextChange}
          rows={3}
          required={required}
        />
      )}

      {type === 'select' && (
        <select
          id={name}
          name={name}
          className={styles.select}
          value={value || ''}
          onChange={handleTextChange}
          required={required}
        >
          <option value="" disabled>
            {placeholder || 'Select option...'}
          </option>
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      )}

      {type === 'multiselect' && (
        <div className={styles.multiselectGrid}>
          {options.map((opt) => {
            const isSelected = Array.isArray(value) && value.includes(opt.value);
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => handleMultiSelectToggle(opt.value)}
                className={`${styles.chip} ${isSelected ? styles.chipActive : ''}`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      )}

      {error && <span className={styles.errorText}>{error}</span>}
    </div>
  );
};

export default InteractionField;
