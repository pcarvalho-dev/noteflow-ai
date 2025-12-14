import React, { useState } from 'react';
import FileTree from '../file-explorer/FileTree';
import SearchBar from '../search/SearchBar';
import FilterPanel, { FilterCriteria } from '../search/FilterPanel';
import SettingsModal from '../settings/SettingsModal';
import { useFiles } from '../../hooks/useFiles';
import { useConfig } from '../../hooks/useConfig';
import { t } from '../../utils/i18n';
import './Sidebar.css';

const Sidebar: React.FC = () => {
  const [showSettings, setShowSettings] = useState(false);
  const [filters, setFilters] = useState<FilterCriteria | null>(null);
  const { createFile, loadDirectory, openFile } = useFiles();
  const { config } = useConfig();

  const handleFilterChange = (newFilters: FilterCriteria) => {
    setFilters(newFilters);
  };

  const handleClearFilters = () => {
    setFilters(null);
  };

  const handleCreateNote = async () => {
    const notesDir = config.general?.notesDirectory;
    if (!notesDir) {
      alert('Please configure a notes directory in settings first');
      return;
    }

    const fileName = prompt('Enter note name (without extension):');
    if (!fileName || !fileName.trim()) return;

    const filePath = `${notesDir}/${fileName.trim()}.md`;
    const timestamp = new Date().toISOString();
    const content = `---
title: ${fileName.trim()}
created: ${timestamp}
modified: ${timestamp}
---

# ${fileName.trim()}

`;

    const success = await createFile(filePath, content);
    if (success) {
      // Reload directory to show new file
      await loadDirectory(notesDir);
      // Open the new file
      await openFile(filePath);
    }
  };

  return (
    <>
      <div className="sidebar">
        <div className="sidebar-header">
          <h2>NoteFlow AI</h2>
          <div className="sidebar-header-actions">
            <button
              className="sidebar-button sidebar-new-note-button"
              onClick={handleCreateNote}
              title={t('sidebar.createNote')}
            >
              ➕
            </button>
            <button
              className="sidebar-button sidebar-settings-button"
              onClick={() => setShowSettings(true)}
              title={t('sidebar.settings')}
            >
              ⚙️
            </button>
          </div>
        </div>
        <SearchBar />
        <FilterPanel
          onFilterChange={handleFilterChange}
          onClear={handleClearFilters}
        />
        <div className="sidebar-content">
          <FileTree filters={filters} />
        </div>
      </div>

      <SettingsModal
        isOpen={showSettings}
        onClose={() => setShowSettings(false)}
      />
    </>
  );
};

export default Sidebar;
