import React, { useState } from 'react';
import GeneralSettings from './GeneralSettings';
import LLMSettings from './LLMSettings';
import PromptSettings from './PromptSettings';
import BackupSettings from './BackupSettings';
import './SettingsModal.css';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type SettingsTab = 'general' | 'llm' | 'prompts' | 'backup';

const SettingsModal: React.FC<SettingsModalProps> = ({ isOpen, onClose }) => {
  const [activeTab, setActiveTab] = useState<SettingsTab>('general');

  if (!isOpen) return null;

  const handleOverlayClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  return (
    <div className="settings-overlay" onClick={handleOverlayClick}>
      <div className="settings-modal">
        <div className="settings-header">
          <h2>Settings</h2>
          <button className="settings-close" onClick={onClose}>
            ×
          </button>
        </div>

        <div className="settings-content">
          <div className="settings-tabs">
            <button
              className={`settings-tab ${activeTab === 'general' ? 'active' : ''}`}
              onClick={() => setActiveTab('general')}
            >
              <span className="tab-icon">⚙️</span>
              General
            </button>
            <button
              className={`settings-tab ${activeTab === 'llm' ? 'active' : ''}`}
              onClick={() => setActiveTab('llm')}
            >
              <span className="tab-icon">🤖</span>
              LLM
            </button>
            <button
              className={`settings-tab ${activeTab === 'prompts' ? 'active' : ''}`}
              onClick={() => setActiveTab('prompts')}
            >
              <span className="tab-icon">📝</span>
              Prompts
            </button>
            <button
              className={`settings-tab ${activeTab === 'backup' ? 'active' : ''}`}
              onClick={() => setActiveTab('backup')}
            >
              <span className="tab-icon">💾</span>
              Backup
            </button>
          </div>

          <div className="settings-panel">
            {activeTab === 'general' && <GeneralSettings />}
            {activeTab === 'llm' && <LLMSettings />}
            {activeTab === 'prompts' && <PromptSettings />}
            {activeTab === 'backup' && <BackupSettings />}
          </div>
        </div>

        <div className="settings-footer">
          <button className="settings-button secondary" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default SettingsModal;
