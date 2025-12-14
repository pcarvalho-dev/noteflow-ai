import React, { useCallback, useMemo } from 'react';
import { Task, LinkSuggestion } from '@shared/types/note.types';
import './AIPanel.css';

interface SuggestionCardProps {
  type: 'folder' | 'category' | 'tags' | 'tasks' | 'links';
  title: string;
  value: any;
  onApply?: () => void;
  onDismiss: () => void;
}

const SuggestionCard: React.FC<SuggestionCardProps> = React.memo(({
  type,
  title,
  value,
  onApply,
  onDismiss,
}) => {
  const renderValue = () => {
    if (type === 'tags' && Array.isArray(value)) {
      return (
        <div className="suggestion-tags">
          {value.map((tag: string, index: number) => (
            <span key={index} className="suggestion-tag">
              {tag}
            </span>
          ))}
        </div>
      );
    }

    if (type === 'tasks' && Array.isArray(value)) {
      return (
        <ul className="suggestion-tasks">
          {value.map((task: Task, index: number) => (
            <li key={index} className="suggestion-task">
              <input type="checkbox" checked={task.completed} readOnly />
              <span className={task.completed ? 'completed' : ''}>
                {task.text}
              </span>
              {task.priority && (
                <span className={`priority priority-${task.priority}`}>
                  {task.priority}
                </span>
              )}
            </li>
          ))}
        </ul>
      );
    }

    if (type === 'links' && Array.isArray(value)) {
      return (
        <ul className="suggestion-links">
          {value.map((link: LinkSuggestion, index: number) => (
            <li key={index} className="suggestion-link">
              <div className="link-note">📄 {link.targetNote}</div>
              <div className="link-reason">{link.reason}</div>
              {link.relevance && (
                <span className={`relevance relevance-${link.relevance}`}>
                  {link.relevance} relevance
                </span>
              )}
            </li>
          ))}
        </ul>
      );
    }

    if (type === 'folder' || type === 'category') {
      return <div className="suggestion-text">{value}</div>;
    }

    return <div className="suggestion-text">{JSON.stringify(value)}</div>;
  };

  return (
    <div className="suggestion-card">
      <div className="suggestion-header">
        <h4 className="suggestion-title">{title}</h4>
      </div>

      <div className="suggestion-body">{renderValue()}</div>

      <div className="suggestion-actions">
        {onApply && (
          <button className="suggestion-button suggestion-button-apply" onClick={onApply}>
            Apply
          </button>
        )}
        <button className="suggestion-button suggestion-button-dismiss" onClick={onDismiss}>
          Dismiss
        </button>
      </div>
    </div>
  );
});

SuggestionCard.displayName = 'SuggestionCard';

export default SuggestionCard;
