import React, { useState, useEffect } from 'react';
import { useConfig } from '../../hooks/useConfig';
import './SettingsPanel.css';

const PromptSettings: React.FC = () => {
  const { config, updateConfig } = useConfig();
  const [organizePrompt, setOrganizePrompt] = useState('');
  const [categorizePrompt, setCategorizePrompt] = useState('');
  const [extractTasksPrompt, setExtractTasksPrompt] = useState('');
  const [suggestLinksPrompt, setSuggestLinksPrompt] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (config.prompts) {
      setOrganizePrompt(config.prompts.organize || '');
      setCategorizePrompt(config.prompts.categorize || '');
      setExtractTasksPrompt(config.prompts.extractTasks || '');
      setSuggestLinksPrompt(config.prompts.suggestLinks || '');
    }
  }, [config.prompts]);

  const handleSave = async () => {
    setIsSaving(true);

    try {
      await updateConfig({
        prompts: {
          organize: organizePrompt,
          categorize: categorizePrompt,
          extractTasks: extractTasksPrompt,
          suggestLinks: suggestLinksPrompt,
        },
      });

      alert('Prompt settings saved successfully!');
    } catch (error) {
      alert('Failed to save prompt settings');
      console.error('Error saving prompt settings:', error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleReset = async () => {
    if (!confirm('Are you sure you want to reset all prompts to default values?')) {
      return;
    }

    try {
      await updateConfig({
        prompts: config.prompts, // This will use defaults from config-manager
      });

      alert('Prompts reset to defaults!');
    } catch (error) {
      alert('Failed to reset prompts');
      console.error('Error resetting prompts:', error);
    }
  };

  return (
    <div className="settings-section">
      <h3 className="settings-section-title">Prompt Templates</h3>
      <p className="settings-section-description">
        Customize the prompts used for AI-powered note processing. Available variables:{' '}
        <code>{'{{note_content}}'}</code>, <code>{'{{note_title}}'}</code>,{' '}
        <code>{'{{user_preference}}'}</code>
      </p>

      <div className="settings-field">
        <label className="settings-label">Organization Prompt</label>
        <p className="settings-description">
          Used to suggest folder location, tags, and category for new notes
        </p>
        <textarea
          className="settings-textarea"
          value={organizePrompt}
          onChange={(e) => setOrganizePrompt(e.target.value)}
          rows={8}
          placeholder="Enter organization prompt..."
        />
      </div>

      <div className="settings-field">
        <label className="settings-label">Categorization Prompt</label>
        <p className="settings-description">
          Used to determine the category of a note
        </p>
        <textarea
          className="settings-textarea"
          value={categorizePrompt}
          onChange={(e) => setCategorizePrompt(e.target.value)}
          rows={4}
          placeholder="Enter categorization prompt..."
        />
      </div>

      <div className="settings-field">
        <label className="settings-label">Task Extraction Prompt</label>
        <p className="settings-description">
          Used to extract tasks and action items from notes
        </p>
        <textarea
          className="settings-textarea"
          value={extractTasksPrompt}
          onChange={(e) => setExtractTasksPrompt(e.target.value)}
          rows={6}
          placeholder="Enter task extraction prompt..."
        />
      </div>

      <div className="settings-field">
        <label className="settings-label">Link Suggestion Prompt</label>
        <p className="settings-description">
          Used to suggest related notes that should be linked
        </p>
        <textarea
          className="settings-textarea"
          value={suggestLinksPrompt}
          onChange={(e) => setSuggestLinksPrompt(e.target.value)}
          rows={6}
          placeholder="Enter link suggestion prompt..."
        />
      </div>

      <div className="settings-actions">
        <button className="settings-button-secondary" onClick={handleReset}>
          Reset to Defaults
        </button>
        <button
          className="settings-button-primary"
          onClick={handleSave}
          disabled={isSaving}
        >
          {isSaving ? 'Saving...' : 'Save Changes'}
        </button>
      </div>
    </div>
  );
};

export default PromptSettings;
