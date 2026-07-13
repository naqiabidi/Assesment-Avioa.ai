import React, { useState, useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '../../hooks/storeHooks';
import { 
  updateField, 
  resetInteraction, 
  setSaving, 
  setSaveError,
  clearDraftRestored,
  clearUnsavedChanges 
} from '../../redux/slices/interactionSlice';
import { triggerToast } from '../../redux/slices/toastSlice';
import InteractionField from '../InteractionField/InteractionField';
import HcpAutocomplete from './HcpAutocomplete';
import Card from '../Card/Card';
import Button from '../Button/Button';
import api from '../../services/api';
import interactionService from '../../services/interactionService';
import styles from './InteractionForm.module.css';

// Dropdown constants
const INTERACTION_TYPES = [
  { value: 'Visit', label: 'Visit (In-Person)' },
  { value: 'Call', label: 'Phone Call' },
  { value: 'Email', label: 'Email' },
  { value: 'Conference', label: 'Medical Conference' },
];

const PRODUCTS = [
  { value: 'Lipitor', label: 'Lipitor' },
  { value: 'CardiaShield', label: 'CardiaShield' },
  { value: 'Norvasc', label: 'Norvasc' },
  { value: 'Zocor', label: 'Zocor' },
  { value: 'Glucophage', label: 'Glucophage' },
];

const SENTIMENTS = [
  { value: 'Positive', label: 'Positive' },
  { value: 'Neutral', label: 'Neutral' },
  { value: 'Negative', label: 'Negative' },
];

/**
 * InteractionForm component.
 * Premium split-tab interface managing: Log Visit form, filters database logs list, and export tools.
 */
const InteractionForm = () => {
  const dispatch = useAppDispatch();
  
  // Redux Slices Hooks
  const formState = useAppSelector((state) => state.interaction);
  const aiLoading = useAppSelector((state) => state.chat.loading);
  
  // Local states
  const [activeTab, setActiveTab] = useState('form'); // 'form' | 'history' | 'export'
  const [validationErrors, setValidationErrors] = useState({});
  const [interactionsHistory, setInteractionsHistory] = useState([]);
  const [expandedLogId, setExpandedLogId] = useState(null);

  // Filters State
  const [filterType, setFilterType] = useState('');
  const [filterSentiment, setFilterSentiment] = useState('');
  const [filterDoctor, setFilterDoctor] = useState('');
  const [filterStartDate, setFilterStartDate] = useState('');
  const [filterEndDate, setFilterEndDate] = useState('');

  // Unsaved changes window listener
  useEffect(() => {
    const handleBeforeUnload = (e) => {
      if (formState.unsavedChanges) {
        e.preventDefault();
        e.returnValue = 'You have unsaved changes in your CRM log form. Are you sure you want to leave?';
        return e.returnValue;
      }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [formState.unsavedChanges]);

  // Handle draft restored toast alert trigger
  useEffect(() => {
    if (formState.draftRestored) {
      dispatch(triggerToast("Draft restored successfully from localStorage.", "success", 4500));
      dispatch(clearDraftRestored());
    }
  }, [formState.draftRestored, dispatch]);

  // Load interactions history list from PostgreSQL database
  const loadHistoryLogs = async () => {
    try {
      const response = await api.get('/interactions');
      setInteractionsHistory(response.data || []);
    } catch (err) {
      console.error("Failed to load interaction history registry:", err);
      dispatch(triggerToast("Database unavailable. Unable to load interactions registry history.", "error", 4000));
    }
  };

  useEffect(() => {
    if (activeTab === 'history' || activeTab === 'export') {
      loadHistoryLogs();
    }
  }, [activeTab]);

  const handleFieldChange = (fieldName, value) => {
    dispatch(updateField({ field: fieldName, value }));
    // Clear validation error when user begins typing
    if (validationErrors[fieldName]) {
      setValidationErrors((prev) => ({ ...prev, [fieldName]: null }));
    }
  };

  const handleReset = () => {
    if (window.confirm("Are you sure you want to clear all form fields? This will delete the active draft.")) {
      dispatch(resetInteraction());
      setValidationErrors({});
      dispatch(triggerToast("CRM log draft cleared.", "info", 2000));
    }
  };

  const validateForm = () => {
    const errors = {};
    if (!formState.hcpName) errors.hcpName = "HCP Name is required.";
    if (!formState.hospital) errors.hospital = "Hospital/Clinic name is required.";
    if (!formState.date) errors.date = "Interaction date is required.";

    const today = new Date().toISOString().split('T')[0];
    if (formState.date && formState.date > today) {
      errors.date = "Interaction date cannot be in the future.";
    }

    if (formState.followUp && formState.date && formState.followUp < formState.date) {
      errors.followUp = "Follow-up date cannot be earlier than interaction date.";
    }

    setValidationErrors(errors);
    
    if (Object.keys(errors).length > 0) {
      dispatch(triggerToast("Form validation failed. Please check required fields.", "warning", 4000));
    }
    
    return Object.keys(errors).length === 0;
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    try {
      dispatch(setSaving(true));
      dispatch(setSaveError(null));

      const isUpdate = !!formState.hcpId;
      const savedData = await interactionService.saveInteraction(formState);
      console.log("Logged interaction inside PostgreSQL successfully:", savedData);
      
      const successMsg = isUpdate 
        ? `Interaction updated successfully for ${formState.hcpName}.` 
        : `Interaction saved successfully for ${formState.hcpName}.`;
      dispatch(triggerToast(successMsg, "success", 4000));
      
      // Reset form and clear edits
      dispatch(resetInteraction());
      dispatch(clearUnsavedChanges());
      
    } catch (err) {
      const errMsg = err.response?.data?.detail || err.message || "Failed to save interaction details.";
      dispatch(setSaveError(errMsg));
      dispatch(triggerToast(`Network Error: ${errMsg}`, "error", 4500));
    } finally {
      dispatch(setSaving(false));
    }
  };

  // Filter logic locally
  const filteredHistory = interactionsHistory.filter((log) => {
    // Search Doctor name
    if (filterDoctor && !log.hcp?.full_name?.toLowerCase().includes(filterDoctor.toLowerCase())) {
      return false;
    }
    // Search Type
    if (filterType && log.interaction_type !== filterType) {
      return false;
    }
    // Search Sentiment
    if (filterSentiment && log.sentiment !== filterSentiment) {
      return false;
    }
    // Date ranges
    if (filterStartDate && log.interaction_date < filterStartDate) {
      return false;
    }
    if (filterEndDate && log.interaction_date > filterEndDate) {
      return false;
    }
    return true;
  });

  // Export to CSV
  const handleExportCSV = () => {
    if (filteredHistory.length === 0) {
      dispatch(triggerToast("No records found to export.", "warning"));
      return;
    }
    const headers = ["ID", "HCP Name", "Hospital", "Specialty", "Date", "Type", "Sentiment", "Products Discussed", "Samples Given", "Summary"];
    const rows = filteredHistory.map((item) => [
      item.id,
      item.hcp?.full_name || 'N/A',
      item.hcp?.hospital || 'N/A',
      item.hcp?.specialty || 'N/A',
      item.interaction_date,
      item.interaction_type,
      item.sentiment,
      (item.products_discussed || []).join('; '),
      item.samples_given || 'None',
      `"${(item.meeting_summary || '').replace(/"/g, '""')}"`
    ]);
    
    const csvContent = "data:text/csv;charset=utf-8," 
      + [headers.join(","), ...rows.map(e => e.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `pharma_crm_interactions_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    dispatch(triggerToast("Interaction list exported as CSV successfully.", "success"));
  };

  // Export to PDF (trigger standard printer layouts print window)
  const handlePrintPDF = () => {
    window.print();
  };

  const toggleExpandLog = (id) => {
    setExpandedLogId((prev) => (prev === id ? null : id));
  };

  return (
    <Card title="Workspace Registry" className={styles.formCard}>
      {/* Premium Tab Navigation */}
      <div className={styles.tabsHeader} role="tablist">
        <button
          type="button"
          onClick={() => setActiveTab('form')}
          className={`${styles.tabBtn} ${activeTab === 'form' ? styles.activeTab : ''}`}
          role="tab"
          aria-selected={activeTab === 'form'}
        >
          ✏️ Log Interaction
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('history')}
          className={`${styles.tabBtn} ${activeTab === 'history' ? styles.activeTab : ''}`}
          role="tab"
          aria-selected={activeTab === 'history'}
        >
          📂 HCP History & Filters
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('export')}
          className={`${styles.tabBtn} ${activeTab === 'export' ? styles.activeTab : ''}`}
          role="tab"
          aria-selected={activeTab === 'export'}
        >
          📊 Export Registry
        </button>
      </div>

      <div className={styles.tabContent}>
        {/* Tab 1: Log Interaction Form */}
        {activeTab === 'form' && (
          <form onSubmit={handleSave} className={styles.form} novalidate>
            <div className={styles.formGrid}>
              
              {/* HCP Name & Hospital Search Autocomplete */}
              <div className={styles.row}>
                <HcpAutocomplete
                  label="Doctor / HCP Name"
                  value={formState.hcpName}
                  onChange={(val) => handleFieldChange('hcpName', val)}
                  error={validationErrors.hcpName}
                  required
                />
                
                <InteractionField
                  label="Hospital / Clinic"
                  name="hospital"
                  placeholder="e.g. Mercy General Hospital"
                  value={formState.hospital}
                  onChange={(val) => handleFieldChange('hospital', val)}
                  error={validationErrors.hospital}
                  required
                />
              </div>

              {/* Specialty & Date */}
              <div className={styles.row}>
                <InteractionField
                  label="Specialty"
                  name="specialty"
                  placeholder="e.g. Cardiology"
                  value={formState.specialty}
                  onChange={(val) => handleFieldChange('specialty', val)}
                  error={validationErrors.specialty}
                />
                
                <InteractionField
                  label="Interaction Date"
                  name="date"
                  type="date"
                  value={formState.date}
                  onChange={(val) => handleFieldChange('date', val)}
                  error={validationErrors.date}
                  required
                />
              </div>

              {/* Type & Sentiment */}
              <div className={styles.row}>
                <InteractionField
                  label="Interaction Type"
                  name="interactionType"
                  type="select"
                  placeholder="Select Type..."
                  options={INTERACTION_TYPES}
                  value={formState.interactionType}
                  onChange={(val) => handleFieldChange('interactionType', val)}
                  error={validationErrors.interactionType}
                />
                <InteractionField
                  label="Sentiment"
                  name="sentiment"
                  type="select"
                  placeholder="Select Sentiment..."
                  options={SENTIMENTS}
                  value={formState.sentiment}
                  onChange={(val) => handleFieldChange('sentiment', val)}
                  error={validationErrors.sentiment}
                />
              </div>

              {/* Products Discussed (Multi-select list checkboxes) */}
              <div className={styles.fullRow}>
                <InteractionField
                  label="Products Discussed"
                  name="products"
                  type="multiselect"
                  options={PRODUCTS}
                  value={formState.products}
                  onChange={(val) => handleFieldChange('products', val)}
                  error={validationErrors.products}
                />
              </div>

              {/* Samples Given & Follow-up Date */}
              <div className={styles.row}>
                <InteractionField
                  label="Samples Given"
                  name="samples"
                  placeholder="e.g. 5x CardiaShield Starter Pack"
                  value={formState.samples}
                  onChange={(val) => handleFieldChange('samples', val)}
                  error={validationErrors.samples}
                />
                <InteractionField
                  label="Follow-up Date"
                  name="followUp"
                  type="date"
                  value={formState.followUp}
                  onChange={(val) => handleFieldChange('followUp', val)}
                  error={validationErrors.followUp}
                />
              </div>

              {/* Meeting Summary */}
              <div className={styles.fullRow}>
                <InteractionField
                  label="Meeting Summary"
                  name="summary"
                  type="textarea"
                  placeholder="Provide a high-level summary of the clinical items discussed..."
                  value={formState.summary}
                  onChange={(val) => handleFieldChange('summary', val)}
                  error={validationErrors.summary}
                />
              </div>

              {/* Notes */}
              <div className={styles.fullRow}>
                <InteractionField
                  label="Notes"
                  name="notes"
                  type="textarea"
                  placeholder="Additional internal notes, scheduling guidelines, or follow-up tasks..."
                  value={formState.notes}
                  onChange={(val) => handleFieldChange('notes', val)}
                  error={validationErrors.notes}
                />
              </div>
            </div>

            {/* Form actions control buttons */}
            <div className={styles.buttonContainer}>
              <Button 
                type="button" 
                variant="secondary" 
                onClick={handleReset}
                disabled={formState.saving || aiLoading}
              >
                Clear Form
              </Button>
              <Button 
                type="submit" 
                variant="primary"
                disabled={formState.saving || aiLoading}
              >
                {formState.saving ? 'Saving...' : 'Save Interaction'}
              </Button>
            </div>
          </form>
        )}

        {/* Tab 2: HCP History & Filtering Logs */}
        {activeTab === 'history' && (
          <div className={styles.historyPanel}>
            
            {/* Filters Box */}
            <div className={styles.filtersWrapper}>
              <h4 className={styles.filtersTitle}>🔍 Filters Registry</h4>
              <div className={styles.filtersGrid}>
                <input
                  type="text"
                  placeholder="Search Doctor Name..."
                  value={filterDoctor}
                  onChange={(e) => setFilterDoctor(e.target.value)}
                  className={styles.filterInput}
                />
                <select
                  value={filterType}
                  onChange={(e) => setFilterType(e.target.value)}
                  className={styles.filterInput}
                >
                  <option value="">All Types</option>
                  {INTERACTION_TYPES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
                </select>
                <select
                  value={filterSentiment}
                  onChange={(e) => setFilterSentiment(e.target.value)}
                  className={styles.filterInput}
                >
                  <option value="">All Sentiments</option>
                  {SENTIMENTS.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
                </select>
                <input
                  type="date"
                  placeholder="Start Date"
                  value={filterStartDate}
                  onChange={(e) => setFilterStartDate(e.target.value)}
                  className={styles.filterInput}
                />
                <input
                  type="date"
                  placeholder="End Date"
                  value={filterEndDate}
                  onChange={(e) => setFilterEndDate(e.target.value)}
                  className={styles.filterInput}
                />
              </div>
            </div>

            {/* List Results */}
            <div className={styles.logsList}>
              {filteredHistory.length === 0 ? (
                <div className={styles.emptyHistory}>No interaction history logs match the filters.</div>
              ) : (
                filteredHistory.map((log) => {
                  const isExpanded = expandedLogId === log.id;
                  return (
                    <div key={log.id} className={styles.logCard}>
                      <div 
                        className={styles.logHeader} 
                        onClick={() => toggleExpandLog(log.id)}
                        role="button"
                        aria-expanded={isExpanded}
                      >
                        <div className={styles.logHeadLeft}>
                          <span className={styles.logDocName}>{log.hcp?.full_name || 'Unknown HCP'}</span>
                          <span className={styles.logMeta}>{log.interaction_type} &bull; {log.interaction_date}</span>
                        </div>
                        <div className={styles.logHeadRight}>
                          <span className={`${styles.badgeSentiment} ${styles[log.sentiment?.toLowerCase() || 'neutral']}`}>
                            {log.sentiment || 'Neutral'}
                          </span>
                          <span className={styles.chevron}>{isExpanded ? '▲' : '▼'}</span>
                        </div>
                      </div>
                      
                      {isExpanded && (
                        <div className={styles.logDetails}>
                          <p><strong>Hospital / Clinic:</strong> {log.hcp?.hospital}</p>
                          <p><strong>Specialty:</strong> {log.hcp?.specialty}</p>
                          {log.products_discussed?.length > 0 && (
                            <p><strong>Products Discussed:</strong> {log.products_discussed.join(', ')}</p>
                          )}
                          {log.samples_given && <p><strong>Samples Given:</strong> {log.samples_given}</p>}
                          {log.meeting_summary && (
                            <p className={styles.detailsBlock}>
                              <strong>Meeting Summary:</strong><br/>
                              {log.meeting_summary}
                            </p>
                          )}
                          {log.notes && (
                            <p className={styles.detailsBlock}>
                              <strong>Notes:</strong><br/>
                              {log.notes}
                            </p>
                          )}
                          {log.follow_up_date && <p><strong>Suggested Follow-up:</strong> 📅 {log.follow_up_date}</p>}
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}

        {/* Tab 3: Export tools */}
        {activeTab === 'export' && (
          <div className={styles.exportWrapper}>
            <div className={styles.exportCard}>
              <h3>Export Registry History Logs</h3>
              <p>Download the filtered results registry to your local system in standard formats.</p>
              
              <div className={styles.exportStats}>
                Active Registry Count to Export: <strong>{filteredHistory.length}</strong> logs.
              </div>
              
              <div className={styles.exportButtons}>
                <button 
                  type="button" 
                  onClick={handleExportCSV}
                  className={styles.csvBtn}
                  disabled={filteredHistory.length === 0}
                >
                  📥 Export CSV Spreadsheet
                </button>
                <button 
                  type="button" 
                  onClick={handlePrintPDF}
                  className={styles.pdfBtn}
                  disabled={filteredHistory.length === 0}
                >
                  🖨️ Export PDF / Print Documents
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </Card>
  );
};

export default InteractionForm;
