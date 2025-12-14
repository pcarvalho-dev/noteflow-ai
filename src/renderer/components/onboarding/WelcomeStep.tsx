import React, { useState } from 'react';
import { OnboardingData } from './OnboardingWizard';

interface WelcomeStepProps {
  data: OnboardingData;
  onNext: (data: Partial<OnboardingData>) => void;
  isFirstStep: boolean;
}

const WelcomeStep: React.FC<WelcomeStepProps> = ({ data, onNext, isFirstStep }) => {
  const [notesDirectory, setNotesDirectory] = useState(data.notesDirectory);

  const handleBrowse = async () => {
    try {
      // Use Electron's dialog to select directory
      const result = await window.api.dialog.openDirectory();

      if (result && !result.canceled && result.filePaths.length > 0) {
        setNotesDirectory(result.filePaths[0]);
      }
    } catch (error) {
      console.error('Error selecting directory:', error);
    }
  };

  const handleNext = () => {
    if (notesDirectory) {
      onNext({ notesDirectory });
    }
  };

  return (
    <div className="step-container">
      <div className="step-header">
        <h2 className="step-heading">Welcome to NoteFlow AI</h2>
        <p className="step-description">
          An intelligent note-taking app that automatically organizes your notes using AI.
          Let's get started by setting up your notes directory.
        </p>
      </div>

      <div className="step-body">
        <div className="form-field">
          <label className="form-label">Notes Directory</label>
          <div className="directory-picker">
            <input
              type="text"
              className="form-input"
              value={notesDirectory}
              onChange={(e) => setNotesDirectory(e.target.value)}
              placeholder="/home/user/Documents/Notes"
            />
            <button className="browse-button" onClick={handleBrowse}>
              Browse
            </button>
          </div>
          <p className="form-hint">
            Choose where your notes will be stored. All notes are saved as Markdown files
            on your local computer - your data stays private and portable.
          </p>
        </div>

        <div className="example-box">
          <h4 className="example-title">What you'll get:</h4>
          <ul style={{ margin: '8px 0 0 0', paddingLeft: '20px', color: 'var(--text-secondary)', fontSize: '13px', lineHeight: '1.6' }}>
            <li>AI-powered automatic organization and categorization</li>
            <li>Smart task extraction from your notes</li>
            <li>Intelligent link suggestions between related notes</li>
            <li>Powerful Markdown editor with live preview</li>
            <li>Full-text search and filtering</li>
          </ul>
        </div>
      </div>

      <div className="step-actions">
        <button
          className="step-button step-button-next"
          onClick={handleNext}
          disabled={!notesDirectory}
        >
          Continue
        </button>
      </div>
    </div>
  );
};

export default WelcomeStep;
