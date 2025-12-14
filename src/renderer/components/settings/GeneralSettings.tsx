import React, { useState, useEffect } from 'react';
import { useConfig } from '../../hooks/useConfig';
import { setLanguage } from '../../utils/i18n';
import type { Language } from '../../utils/i18n';
import './SettingsPanel.css';

const GeneralSettings: React.FC = () => {
  const { config, updateConfig } = useConfig();
  const [theme, setTheme] = useState(config.general?.theme || 'dark');
  const [notesDirectory, setNotesDirectory] = useState(config.general?.notesDirectory || '');
  const [language, setLanguageState] = useState<Language>((config.general?.language as Language) || 'en');
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (config.general) {
      setTheme(config.general.theme);
      setNotesDirectory(config.general.notesDirectory || '');
      setLanguageState((config.general.language as Language) || 'en');
    }
  }, [config.general]);

  const handleSave = async () => {
    setIsSaving(true);

    try {
      await updateConfig({
        general: {
          ...config.general,
          theme,
          notesDirectory,
          language,
        },
      });

      // Apply theme and language changes immediately
      document.documentElement.setAttribute('data-theme', theme);
      setLanguage(language);
      
      // If notes directory changed, trigger a reload of the file tree
      if (notesDirectory && notesDirectory !== config.general?.notesDirectory) {
        // The FileTree component will automatically reload when config changes
        // via its useEffect hook
      }
      
      // Reload page to apply language changes to all components
      window.location.reload();

      alert('Settings saved successfully!');
    } catch (error) {
      alert('Failed to save settings');
      console.error('Error saving settings:', error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleSelectDirectory = async () => {
    try {
      const result = await window.api.dialog.openDirectory();
      if (result && !result.canceled && result.filePaths.length > 0) {
        setNotesDirectory(result.filePaths[0]);
      }
    } catch (error) {
      console.error('Error selecting directory:', error);
    }
  };

  return (
    <div className="settings-section">
      <h3 className="settings-section-title">General Settings</h3>

      <div className="settings-field">
        <label className="settings-label">Theme</label>
        <p className="settings-description">
          Choose the color theme for the application
        </p>
        <div className="settings-radio-group">
          <label className="settings-radio">
            <input
              type="radio"
              name="theme"
              value="dark"
              checked={theme === 'dark'}
              onChange={(e) => setTheme(e.target.value as 'dark' | 'light')}
            />
            <span>Dark</span>
          </label>
          <label className="settings-radio">
            <input
              type="radio"
              name="theme"
              value="light"
              checked={theme === 'light'}
              onChange={(e) => setTheme(e.target.value as 'dark' | 'light')}
            />
            <span>Light</span>
          </label>
        </div>
      </div>

      <div className="settings-field">
        <label className="settings-label">Language</label>
        <p className="settings-description">
          Choose the application language
        </p>
        <div className="settings-radio-group">
          <label className="settings-radio">
            <input
              type="radio"
              name="language"
              value="en"
              checked={language === 'en'}
              onChange={(e) => setLanguageState(e.target.value as Language)}
            />
            <span>English</span>
          </label>
          <label className="settings-radio">
            <input
              type="radio"
              name="language"
              value="pt-BR"
              checked={language === 'pt-BR'}
              onChange={(e) => setLanguageState(e.target.value as Language)}
            />
            <span>Português (Brasil)</span>
          </label>
        </div>
      </div>

      <div className="settings-field">
        <label className="settings-label">Notes Directory</label>
        <p className="settings-description">
          Choose where your notes are stored
        </p>
        <div className="settings-input-group">
          <input
            type="text"
            className="settings-input"
            value={notesDirectory}
            onChange={(e) => setNotesDirectory(e.target.value)}
            placeholder="/path/to/notes"
          />
          <button
            className="settings-button-secondary"
            onClick={handleSelectDirectory}
          >
            Browse
          </button>
        </div>
      </div>

      <div className="settings-actions">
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

export default GeneralSettings;
