import React, { useState } from 'react';
import { useConfig } from '../../hooks/useConfig';
import './SettingsPanel.css';

const BackupSettings: React.FC = () => {
  const { config } = useConfig();
  const [isExporting, setIsExporting] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const [isCreatingBackup, setIsCreatingBackup] = useState(false);

  const handleExport = async () => {
    if (!config.general?.notesDirectory) {
      alert('Please configure a notes directory first');
      return;
    }

    setIsExporting(true);

    try {
      const result = await window.api.export.notes(config.general.notesDirectory);
      alert(`Notes exported successfully to:\n${result.path}`);
    } catch (error: any) {
      if (error.message !== 'Export canceled') {
        alert(`Failed to export notes: ${error.message}`);
      }
    } finally {
      setIsExporting(false);
    }
  };

  const handleImport = async () => {
    if (!config.general?.notesDirectory) {
      alert('Please configure a notes directory first');
      return;
    }

    const confirmed = confirm(
      'Importing will add notes to your current directory. Continue?'
    );

    if (!confirmed) return;

    setIsImporting(true);

    try {
      await window.api.export.import(config.general.notesDirectory);
      alert('Notes imported successfully!');
    } catch (error: any) {
      if (error.message !== 'Import canceled') {
        alert(`Failed to import notes: ${error.message}`);
      }
    } finally {
      setIsImporting(false);
    }
  };

  const handleCreateBackup = async () => {
    if (!config.general?.notesDirectory) {
      alert('Please configure a notes directory first');
      return;
    }

    setIsCreatingBackup(true);

    try {
      // Create backups directory
      const backupDir = config.general.notesDirectory + '_backups';

      const result = await window.api.export.createBackup(
        config.general.notesDirectory,
        backupDir
      );

      alert(`Backup created successfully at:\n${result.path}`);
    } catch (error: any) {
      alert(`Failed to create backup: ${error.message}`);
    } finally {
      setIsCreatingBackup(false);
    }
  };

  return (
    <div className="settings-section">
      <h3 className="settings-section-title">Backup & Export</h3>

      <div className="settings-subsection">
        <h4 className="settings-subsection-title">Export Notes</h4>
        <p className="settings-description">
          Export all your notes to a ZIP file that you can share or store externally.
        </p>
        <button
          className="settings-button-primary"
          onClick={handleExport}
          disabled={isExporting || !config.general?.notesDirectory}
        >
          {isExporting ? 'Exporting...' : 'Export Notes'}
        </button>
      </div>

      <div className="settings-subsection">
        <h4 className="settings-subsection-title">Import Notes</h4>
        <p className="settings-description">
          Import notes from a previously exported ZIP file. This will add the notes
          to your current notes directory.
        </p>
        <button
          className="settings-button-secondary"
          onClick={handleImport}
          disabled={isImporting || !config.general?.notesDirectory}
        >
          {isImporting ? 'Importing...' : 'Import Notes'}
        </button>
      </div>

      <div className="settings-subsection">
        <h4 className="settings-subsection-title">Create Backup</h4>
        <p className="settings-description">
          Create a timestamped backup of all your notes. Backups are stored in a
          separate directory next to your notes folder.
        </p>
        <button
          className="settings-button-primary"
          onClick={handleCreateBackup}
          disabled={isCreatingBackup || !config.general?.notesDirectory}
        >
          {isCreatingBackup ? 'Creating Backup...' : 'Create Backup Now'}
        </button>
        <p className="settings-hint">
          Backups are saved to: {config.general?.notesDirectory}_backups
        </p>
      </div>

      <div className="settings-subsection">
        <div
          style={{
            background: 'var(--bg-tertiary)',
            padding: '16px',
            borderRadius: '8px',
            marginTop: '20px',
          }}
        >
          <h4
            style={{
              fontSize: '13px',
              fontWeight: 600,
              color: 'var(--text-primary)',
              margin: '0 0 8px 0',
            }}
          >
            💡 Best Practices
          </h4>
          <ul
            style={{
              margin: 0,
              paddingLeft: '20px',
              fontSize: '13px',
              color: 'var(--text-secondary)',
              lineHeight: 1.6,
            }}
          >
            <li>Create regular backups of your notes</li>
            <li>Export your notes before major changes</li>
            <li>Store backups in a safe location (cloud storage, external drive)</li>
            <li>Test your backups by importing them occasionally</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default BackupSettings;
