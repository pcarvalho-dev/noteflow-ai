import React, { useState, useEffect } from 'react';
import { OnboardingData } from './OnboardingWizard';

interface ConfirmStepProps {
  data: OnboardingData;
  onBack: () => void;
  onComplete: (data: Partial<OnboardingData>) => void;
  isLastStep: boolean;
}

// Meta-prompt for generating organization system prompts
const META_PROMPT = `You are an AI assistant helping users set up their note organization system. Based on the user's description of how they want their notes organized, generate a clear and detailed system prompt that will be used to automatically organize their notes.

The system prompt should:
1. Define how to categorize and organize notes into folders
2. Specify tagging conventions
3. Explain how to extract and handle tasks
4. Describe how to identify and suggest links between related notes
5. Be specific and actionable

User's organization preference:
{{user_preference}}

Generate a system prompt (200-400 words) that can be used to organize notes according to the user's preferences. Write it in second person (addressing the AI that will use this prompt). Be specific and include examples where helpful.`;

const ConfirmStep: React.FC<ConfirmStepProps> = ({
  data,
  onBack,
  onComplete,
  isLastStep
}) => {
  const [generatedPrompt, setGeneratedPrompt] = useState(data.generatedPrompt);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationError, setGenerationError] = useState('');
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    if (!generatedPrompt) {
      generatePrompt();
    }
  }, []);

  const generatePrompt = async () => {
    setIsGenerating(true);
    setGenerationError('');

    try {
      const metaPrompt = META_PROMPT.replace('{{user_preference}}', data.orgPreference);
      const response = await window.api.llm.generateCompletion(metaPrompt, {
        temperature: 0.7,
        maxTokens: 1000,
      });

      setGeneratedPrompt(response);
    } catch (error: any) {
      console.error('Error generating prompt:', error);
      setGenerationError(error.message || 'Failed to generate organization prompt');

      // Fallback to a default prompt if generation fails
      setGeneratedPrompt(`You are an AI assistant that helps organize notes based on the following preferences:

${data.orgPreference}

When analyzing a note:
1. Suggest an appropriate folder location based on the content and topic
2. Add relevant tags for easy categorization and search
3. Extract any tasks, TODOs, or action items
4. Identify potential links to other related notes

Always provide specific, actionable suggestions that align with the user's organization preferences.`);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleComplete = () => {
    onComplete({ generatedPrompt });
  };

  return (
    <div className="step-container">
      <div className="step-header">
        <h2 className="step-heading">Review Your Organization System</h2>
        <p className="step-description">
          Based on your preferences, we've generated a custom organization prompt.
          Review it below and make any adjustments you'd like.
        </p>
      </div>

      <div className="step-body">
        {isGenerating && (
          <div className="status-message loading">
            Generating your personalized organization prompt...
          </div>
        )}

        {generationError && (
          <div className="status-message error">
            {generationError}
            <br />
            <small>Using a default prompt based on your preferences.</small>
          </div>
        )}

        {generatedPrompt && !isEditing && (
          <>
            <div className="prompt-preview">
              <div className="prompt-preview-title">Generated Organization Prompt</div>
              <div className="prompt-preview-content">{generatedPrompt}</div>
            </div>
            <button
              className="test-connection-button"
              onClick={() => setIsEditing(true)}
              style={{ marginBottom: '16px' }}
            >
              Edit Prompt
            </button>
          </>
        )}

        {isEditing && (
          <div className="form-field">
            <label className="form-label">Organization System Prompt</label>
            <textarea
              className="form-textarea"
              value={generatedPrompt}
              onChange={(e) => setGeneratedPrompt(e.target.value)}
              style={{ minHeight: '250px' }}
            />
            <button
              className="test-connection-button"
              onClick={() => setIsEditing(false)}
              style={{ marginTop: '8px' }}
            >
              Done Editing
            </button>
          </div>
        )}

        <div style={{
          background: 'var(--bg-tertiary)',
          padding: '16px',
          borderRadius: '8px',
          fontSize: '13px',
          color: 'var(--text-secondary)',
          lineHeight: '1.6',
          marginTop: '20px'
        }}>
          <strong style={{ color: 'var(--text-primary)' }}>What happens next:</strong>
          <ul style={{ margin: '8px 0 0 0', paddingLeft: '20px' }}>
            <li>This prompt will be used to automatically organize new notes</li>
            <li>You can always modify it later in Settings → Prompts</li>
            <li>The AI will suggest folders, tags, and links based on this system</li>
            <li>You can accept or reject any AI suggestions</li>
          </ul>
        </div>
      </div>

      <div className="step-actions">
        <button className="step-button step-button-back" onClick={onBack}>
          Back
        </button>
        <button
          className="step-button step-button-next"
          onClick={handleComplete}
          disabled={!generatedPrompt || isGenerating}
        >
          Complete Setup
        </button>
      </div>
    </div>
  );
};

export default ConfirmStep;
