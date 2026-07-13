import React, { useState, useEffect, useRef } from 'react';
import { useAppDispatch } from '../../hooks/storeHooks';
import { updateField } from '../../redux/slices/interactionSlice';
import api from '../../services/api';
import styles from './HcpAutocomplete.module.css';

/**
 * HcpAutocomplete dropdown search component.
 * Performs dynamic local and remote filters on HCPs.
 */
const HcpAutocomplete = ({ label, value, onChange, error, required }) => {
  const dispatch = useAppDispatch();
  const [suggestions, setSuggestions] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [activeIdx, setActiveIdx] = useState(-1);
  const dropdownRef = useRef(null);

  // Load HCPs list from backend
  useEffect(() => {
    const fetchHcps = async () => {
      try {
        const response = await api.get('/hcp');
        setSuggestions(response.data || []);
      } catch (err) {
        console.error("Failed to load autocomplete HCP list:", err);
      }
    };
    fetchHcps();
  }, []);

  // Filter suggestions dynamically
  useEffect(() => {
    if (!value) {
      setFiltered([]);
      return;
    }
    const term = value.toLowerCase().trim();
    const matches = suggestions.filter(
      (hcp) => 
        hcp.full_name.toLowerCase().includes(term) ||
        hcp.hospital.toLowerCase().includes(term) ||
        hcp.specialty.toLowerCase().includes(term)
    );
    setFiltered(matches);
  }, [value, suggestions]);

  // Click outside listener to dismiss options
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleInputChange = (e) => {
    const val = e.target.value;
    onChange(val);
    setShowDropdown(true);
    setActiveIdx(-1);
  };

  const handleSelectHcp = (hcp) => {
    onChange(hcp.full_name);
    dispatch(updateField({ field: 'hcpId', value: hcp.id }));
    dispatch(updateField({ field: 'hospital', value: hcp.hospital }));
    dispatch(updateField({ field: 'specialty', value: hcp.specialty }));
    setShowDropdown(false);
    setActiveIdx(-1);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setShowDropdown(true);
      setActiveIdx((prev) => (prev < filtered.length - 1 ? prev + 1 : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setShowDropdown(true);
      setActiveIdx((prev) => (prev > 0 ? prev - 1 : filtered.length - 1));
    } else if (e.key === 'Enter') {
      if (showDropdown && activeIdx >= 0 && activeIdx < filtered.length) {
        e.preventDefault();
        handleSelectHcp(filtered[activeIdx]);
      }
    } else if (e.key === 'Escape') {
      setShowDropdown(false);
    }
  };

  return (
    <div className={styles.wrapper} ref={dropdownRef}>
      <label className={styles.label}>
        {label} {required && <span className={styles.req}>*</span>}
      </label>
      <input
        type="text"
        value={value}
        onChange={handleInputChange}
        onKeyDown={handleKeyDown}
        onFocus={() => setShowDropdown(true)}
        className={`${styles.input} ${error ? styles.inputError : ''}`}
        placeholder="Search doctor by name, specialty, or clinic..."
        aria-autocomplete="list"
        aria-expanded={showDropdown}
        required={required}
      />
      
      {error && <span className={styles.errorText} role="alert">{error}</span>}
      
      {showDropdown && filtered.length > 0 && (
        <ul className={styles.dropdown} role="listbox">
          {filtered.map((hcp, idx) => (
            <li
              key={hcp.id}
              onClick={() => handleSelectHcp(hcp)}
              className={`${styles.option} ${idx === activeIdx ? styles.activeOption : ''}`}
              role="option"
              aria-selected={idx === activeIdx}
            >
              <div className={styles.optName}>{hcp.full_name}</div>
              <div className={styles.optSub}>
                {hcp.specialty} &bull; {hcp.hospital}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default HcpAutocomplete;
