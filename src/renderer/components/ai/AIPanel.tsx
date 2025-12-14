import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { RootState } from '../../store';
import { ProcessingResult, OrganizationSuggestion } from '@shared/types/note.types';
import SuggestionCard from './SuggestionCard';
import { t } from '../../utils/i18n';
import './AIPanel.css';

const AIPanel: React.FC = () => {
  const currentFile = useSelector((state: RootState) => state.file.currentFile);
  const [suggestions, setSuggestions] = useState<OrganizationSuggestion | null>(null);
  const [processingStatus, setProcessingStatus] = useState<'idle' | 'processing' | 'ready' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState('');
  const [queueLength, setQueueLength] = useState(0);
  const [isCollapsed, setIsCollapsed] = useState(false);

  useEffect(() => {
    // Listen for processing status updates
    const unsubscribeStatus = window.api.note.onProcessingStatus((status) => {
      if (currentFile && status.path === currentFile.path) {
        if (status.status === 'processing') {
          setProcessingStatus('processing');
          setSuggestions(null);
        } else if (status.status === 'error') {
          setProcessingStatus('error');
          setErrorMessage(status.error || 'Unknown error');
        }
      }
    });

    // Listen for suggestions ready
    const unsubscribeSuggestions = window.api.note.onSuggestionsReady((result: ProcessingResult) => {
      if (currentFile && result.notePath === currentFile.path) {
        setSuggestions(result.suggestions);
        setProcessingStatus('ready');
      }
    });

    // Listen for queue updates
    const unsubscribeQueue = window.api.note.onQueueUpdated((data) => {
      setQueueLength(data.queueLength);
    });

    return () => {
      if (unsubscribeStatus) unsubscribeStatus();
      if (unsubscribeSuggestions) unsubscribeSuggestions();
      if (unsubscribeQueue) unsubscribeQueue();
    };
  }, [currentFile]);

  const handleProcessNote = async () => {
    if (!currentFile) return;

    try {
      await window.api.note.process(currentFile.path);
      setProcessingStatus('processing');
      setSuggestions(null);
      setErrorMessage('');
    } catch (error: any) {
      setProcessingStatus('error');
      setErrorMessage(error.message || 'Failed to queue note for processing');
    }
  };

  const handleApplySuggestion = async (type: string, value: any) => {
    if (!currentFile || !suggestions) return;

    try {
      const partialSuggestions: Partial<OrganizationSuggestion> = {};

      if (type === 'folder') {
        partialSuggestions.folder = value;
      } else if (type === 'category') {
        partialSuggestions.category = value;
      } else if (type === 'tags') {
        partialSuggestions.tags = value;
      }

      await window.api.note.applySuggestions(currentFile.path, partialSuggestions);

      // Remove applied suggestion
      const updatedSuggestions = { ...suggestions };
      if (type === 'folder') updatedSuggestions.folder = '';
      if (type === 'category') updatedSuggestions.category = '';
      if (type === 'tags') updatedSuggestions.tags = [];

      setSuggestions(updatedSuggestions);

      // Show success feedback
      alert('Suggestion applied successfully!');
    } catch (error: any) {
      alert(`Failed to apply suggestion: ${error.message}`);
    }
  };

  const handleDismissSuggestion = (type: string) => {
    if (!suggestions) return;

    const updatedSuggestions = { ...suggestions };
    if (type === 'folder') updatedSuggestions.folder = '';
    if (type === 'category') updatedSuggestions.category = '';
    if (type === 'tags') updatedSuggestions.tags = [];
    if (type === 'tasks') updatedSuggestions.tasks = [];
    if (type === 'links') updatedSuggestions.links = [];

    setSuggestions(updatedSuggestions);
  };

  const hasSuggestions = suggestions && (
    suggestions.folder ||
    suggestions.category ||
    (suggestions.tags && suggestions.tags.length > 0) ||
    (suggestions.tasks && suggestions.tasks.length > 0) ||
    (suggestions.links && suggestions.links.length > 0)
  );

  return (
    <div className="ai-panel">
      <div className="ai-panel-header" onClick={() => setIsCollapsed(!isCollapsed)}>
        <div className="ai-panel-header-left">
          <h3 className="ai-panel-title">{t('ai.title')}</h3>
          {queueLength > 0 && (
            <span className="queue-badge">{queueLength} {t('ai.queue')}</span>
          )}
        </div>
        <button className="ai-panel-toggle" title={isCollapsed ? t('window.maximize') : t('window.minimize')}>
          {isCollapsed ? '▶' : '▼'}
        </button>
      </div>

      {!isCollapsed && (
      <div className="ai-panel-content">
        {!currentFile && (
          <div className="ai-panel-empty">
            <p>{t('ai.noFile')}</p>
          </div>
        )}

        {currentFile && processingStatus === 'idle' && !suggestions && (
          <div className="ai-panel-empty">
            <button className="ai-process-button" onClick={handleProcessNote}>
              {t('ai.analyze')}
            </button>
            <p className="ai-hint">
              {t('ai.hint')}
            </p>
          </div>
        )}

        {processingStatus === 'processing' && (
          <div className="ai-panel-loading">
            <div className="loading-spinner"></div>
            <p>{t('ai.processing')}</p>
          </div>
        )}

        {processingStatus === 'error' && (
          <div className="ai-panel-error">
            <p>❌ {t('ai.error')}: {errorMessage}</p>
            <button className="ai-retry-button" onClick={handleProcessNote}>
              {t('ai.retry')}
            </button>
          </div>
        )}

        {processingStatus === 'ready' && !hasSuggestions && (
          <div className="ai-panel-empty">
            <p>✅ {t('ai.noSuggestions')}</p>
            <button className="ai-reprocess-button" onClick={handleProcessNote}>
              {t('ai.reanalyze')}
            </button>
          </div>
        )}

        {processingStatus === 'ready' && hasSuggestions && (
          <div className="ai-suggestions-list">
            <div className="ai-suggestions-header">
              <p className="ai-suggestions-subtitle">{t('ai.reviewSuggestions')}</p>
              <button className="ai-reprocess-button" onClick={handleProcessNote}>
                {t('ai.reanalyze')}
              </button>
            </div>

            {suggestions.folder && (
              <SuggestionCard
                type="folder"
                title={t('ai.moveToFolder')}
                value={suggestions.folder}
                onApply={() => handleApplySuggestion('folder', suggestions.folder)}
                onDismiss={() => handleDismissSuggestion('folder')}
              />
            )}

            {suggestions.category && (
              <SuggestionCard
                type="category"
                title={t('ai.addCategory')}
                value={suggestions.category}
                onApply={() => handleApplySuggestion('category', suggestions.category)}
                onDismiss={() => handleDismissSuggestion('category')}
              />
            )}

            {suggestions.tags && suggestions.tags.length > 0 && (
              <SuggestionCard
                type="tags"
                title={t('ai.addTags')}
                value={suggestions.tags}
                onApply={() => handleApplySuggestion('tags', suggestions.tags)}
                onDismiss={() => handleDismissSuggestion('tags')}
              />
            )}

            {suggestions.tasks && suggestions.tasks.length > 0 && (
              <SuggestionCard
                type="tasks"
                title={t('ai.extractedTasks')}
                value={suggestions.tasks}
                onDismiss={() => handleDismissSuggestion('tasks')}
              />
            )}

            {suggestions.links && suggestions.links.length > 0 && (
              <SuggestionCard
                type="links"
                title={t('ai.relatedNotes')}
                value={suggestions.links}
                onDismiss={() => handleDismissSuggestion('links')}
              />
            )}
          </div>
        )}
      </div>
      )}
    </div>
  );
};

export default AIPanel;
