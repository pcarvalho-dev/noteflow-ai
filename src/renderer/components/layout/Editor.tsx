import React, { useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '../../store';
import { setContent, resetDirty } from '../../store/slices/editorSlice';
import MarkdownEditor from '../editor/MarkdownEditor';
import Toolbar from '../editor/Toolbar';
import Modal from '../common/Modal';
import { useEditor } from '../../hooks/useEditor';
import { useFiles } from '../../hooks/useFiles';
import './Editor.css';

const Editor: React.FC = () => {
  const dispatch = useDispatch();
  const { currentFile } = useSelector((state: RootState) => state.file);
  const { isDirty, isSaving, save, format } = useEditor();
  const { openFile } = useFiles();
  const [showReloadModal, setShowReloadModal] = useState(false);

  // Load file content when currentFile changes
  useEffect(() => {
    if (currentFile) {
      dispatch(setContent(currentFile.content));
      dispatch(resetDirty());
    }
  }, [currentFile, dispatch]);

  // Listen for file changes from file watcher
  useEffect(() => {
    const unsubscribe = window.api.file.onChanged((data: any) => {
      // Check if the changed file is the currently open file
      if (currentFile && data.path === currentFile.path && data.event === 'change') {
        // Show modal to ask if user wants to reload
        if (!isDirty) {
          // If no unsaved changes, just reload
          handleReloadFile();
        } else {
          // If there are unsaved changes, ask first
          setShowReloadModal(true);
        }
      }
    });

    return () => {
      if (unsubscribe) unsubscribe();
    };
  }, [currentFile, isDirty]);

  const handleReloadFile = async () => {
    if (currentFile) {
      await openFile(currentFile.path);
      setShowReloadModal(false);
    }
  };

  const handleCancelReload = () => {
    setShowReloadModal(false);
  };

  const handleProcessWithAI = async () => {
    if (!currentFile) return;

    try {
      await window.api.note.process(currentFile.path);
    } catch (error: any) {
      console.error('Error processing note:', error);
      alert(`Failed to process note: ${error.message}`);
    }
  };

  const handleContentChange = (content: string) => {
    // Content is already updated via Redux in MarkdownEditor
  };

  if (!currentFile) {
    return (
      <div className="editor-container">
        <div className="editor-header">
          <span className="editor-title">No file selected</span>
        </div>
        <div className="editor-content">
          <div className="editor-placeholder">
            <h2>Welcome to NoteFlow AI</h2>
            <p>Select or create a file to start editing</p>
            <div className="editor-shortcuts">
              <h3>Keyboard Shortcuts</h3>
              <ul>
                <li><kbd>Ctrl+S</kbd> - Save</li>
                <li><kbd>Ctrl+B</kbd> - Bold</li>
                <li><kbd>Ctrl+I</kbd> - Italic</li>
                <li><kbd>Ctrl+K</kbd> - Link</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="editor-container">
        <div className="editor-header">
          <span className="editor-title">
            {currentFile.metadata.title || currentFile.path.split('/').pop()}
          </span>
          {isDirty && <span className="editor-dirty-indicator">•</span>}
        </div>

        <Toolbar
          onFormat={format}
          onSave={save}
          onProcessWithAI={handleProcessWithAI}
          isDirty={isDirty}
          isSaving={isSaving}
        />

        <div className="editor-content">
          <MarkdownEditor
            initialContent={currentFile.content}
            onChange={handleContentChange}
          />
        </div>
      </div>

      <Modal
        isOpen={showReloadModal}
        title="File Changed"
        message="This file has been modified externally. Do you want to reload it? Your unsaved changes will be lost."
        onConfirm={handleReloadFile}
        onCancel={handleCancelReload}
        confirmText="Reload"
        cancelText="Keep My Changes"
      />
    </>
  );
};

export default Editor;
