import React, { useState } from 'react';
import { OnboardingData } from './OnboardingWizard';

interface OrgPreferenceStepProps {
  data: OnboardingData;
  onNext: (data: Partial<OnboardingData>) => void;
  onBack: () => void;
  isFirstStep: boolean;
}

const OrgPreferenceStep: React.FC<OrgPreferenceStepProps> = ({
  data,
  onNext,
  onBack,
  isFirstStep
}) => {
  const [orgPreference, setOrgPreference] = useState(data.orgPreference);

  const handleNext = () => {
    if (orgPreference.trim()) {
      onNext({ orgPreference });
    }
  };

  return (
    <div className="step-container">
      <div className="step-header">
        <h2 className="step-heading">How do you want to organize your notes?</h2>
        <p className="step-description">
          Describe in your own words how you'd like NoteFlow AI to organize your notes.
          Our AI will use your description to create a custom organization system just for you.
        </p>
      </div>

      <div className="step-body">
        <div className="example-box">
          <h4 className="example-title">Example:</h4>
          <p className="example-text">
            "Organize my notes by project in separate folders. Use tags to mark priority levels
            (urgent, high, medium, low). Automatically extract tasks and deadlines. Group related
            meeting notes together and link them to their projects."
          </p>
        </div>

        <div className="form-field">
          <label className="form-label">Your Organization Preferences</label>
          <textarea
            className="form-textarea"
            value={orgPreference}
            onChange={(e) => setOrgPreference(e.target.value)}
            placeholder="Describe how you want your notes organized..."
            style={{ minHeight: '150px' }}
          />
          <p className="form-hint">
            Be as specific or general as you like. You can always refine this later in settings.
          </p>
        </div>

        <div style={{
          background: 'var(--bg-tertiary)',
          padding: '16px',
          borderRadius: '8px',
          fontSize: '13px',
          color: 'var(--text-secondary)',
          lineHeight: '1.6'
        }}>
          <strong style={{ color: 'var(--text-primary)' }}>Tips:</strong>
          <ul style={{ margin: '8px 0 0 0', paddingLeft: '20px' }}>
            <li>Mention how you want folders/categories structured</li>
            <li>Specify any tagging conventions you prefer</li>
            <li>Describe how you want tasks and TODOs handled</li>
            <li>Mention any special note types (meetings, ideas, research, etc.)</li>
          </ul>
        </div>
      </div>

      <div className="step-actions">
        <button className="step-button step-button-back" onClick={onBack}>
          Back
        </button>
        <button
          className="step-button step-button-next"
          onClick={handleNext}
          disabled={!orgPreference.trim()}
        >
          Continue
        </button>
      </div>
    </div>
  );
};

export default OrgPreferenceStep;
