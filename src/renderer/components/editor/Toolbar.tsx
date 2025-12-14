import React from 'react';
import './Toolbar.css';

interface ToolbarProps {
  onFormat: (format: string) => void;
  onSave: () => void;
  onProcessWithAI?: () => void;
  isDirty: boolean;
  isSaving: boolean;
}

const Toolbar: React.FC<ToolbarProps> = ({ onFormat, onSave, onProcessWithAI, isDirty, isSaving }) => {
  const formatButtons = [
    { label: 'B', title: 'Bold', format: 'bold', shortcut: 'Ctrl+B' },
    { label: 'I', title: 'Italic', format: 'italic', shortcut: 'Ctrl+I' },
    { label: 'H1', title: 'Heading 1', format: 'h1', shortcut: '' },
    { label: 'H2', title: 'Heading 2', format: 'h2', shortcut: '' },
    { label: 'H3', title: 'Heading 3', format: 'h3', shortcut: '' },
    { label: '•', title: 'Bullet List', format: 'ul', shortcut: '' },
    { label: '1.', title: 'Numbered List', format: 'ol', shortcut: '' },
    { label: '☐', title: 'Task List', format: 'task', shortcut: '' },
    { label: '[]', title: 'Link', format: 'link', shortcut: 'Ctrl+K' },
    { label: '`', title: 'Code', format: 'code', shortcut: '' },
    { label: '```', title: 'Code Block', format: 'codeblock', shortcut: '' },
  ];

  return (
    <div className="toolbar">
      <div className="toolbar-group">
        {formatButtons.map((btn) => (
          <button
            key={btn.format}
            className="toolbar-button"
            title={`${btn.title}${btn.shortcut ? ` (${btn.shortcut})` : ''}`}
            onClick={() => onFormat(btn.format)}
          >
            {btn.label}
          </button>
        ))}
      </div>

      <div className="toolbar-group">
        {onProcessWithAI && (
          <button
            className="toolbar-button ai-button"
            onClick={onProcessWithAI}
            title="Process with AI"
          >
            🤖 AI
          </button>
        )}
        <button
          className={`toolbar-button save-button ${isDirty ? 'dirty' : ''}`}
          onClick={onSave}
          disabled={!isDirty || isSaving}
          title="Save (Ctrl+S)"
        >
          {isSaving ? '💾 Saving...' : isDirty ? '💾 Save' : '✓ Saved'}
        </button>
      </div>
    </div>
  );
};

export default Toolbar;
