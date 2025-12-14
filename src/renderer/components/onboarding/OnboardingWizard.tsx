import React, { useState, useEffect } from 'react';
import { useConfig } from '../../hooks/useConfig';
import WelcomeStep from './WelcomeStep';
import OrgPreferenceStep from './OrgPreferenceStep';
import LLMConfigStep from './LLMConfigStep';
import ConfirmStep from './ConfirmStep';
import './OnboardingWizard.css';

export interface OnboardingData {
  notesDirectory: string;
  orgPreference: string;
  llmProvider: 'openai' | 'anthropic' | 'openrouter';
  apiKey: string;
  model: string;
  generatedPrompt: string;
}

const OnboardingWizard: React.FC = () => {
  const { updateConfig } = useConfig();
  const [currentStep, setCurrentStep] = useState(0);
  const [data, setData] = useState<OnboardingData>({
    notesDirectory: '',
    orgPreference: '',
    llmProvider: 'openai',
    apiKey: '',
    model: 'gpt-4',
    generatedPrompt: '',
  });

  const steps = [
    { component: WelcomeStep, title: 'Welcome to NoteFlow AI' },
    { component: OrgPreferenceStep, title: 'Organization Preferences' },
    { component: LLMConfigStep, title: 'LLM Configuration' },
    { component: ConfirmStep, title: 'Review & Confirm' },
  ];

  const handleNext = (stepData: Partial<OnboardingData>) => {
    setData({ ...data, ...stepData });
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleComplete = async (finalData: Partial<OnboardingData>) => {
    const completeData = { ...data, ...finalData };

    try {
      // Save configuration
      await updateConfig({
        general: {
          theme: 'dark',
          notesDirectory: completeData.notesDirectory,
        },
        llm: {
          provider: completeData.llmProvider,
          openai: {
            apiKey: completeData.llmProvider === 'openai' ? completeData.apiKey : '',
            model: completeData.llmProvider === 'openai' ? completeData.model : 'gpt-4',
          },
          anthropic: {
            apiKey: completeData.llmProvider === 'anthropic' ? completeData.apiKey : '',
            model: completeData.llmProvider === 'anthropic' ? completeData.model : 'claude-3-5-sonnet-20241022',
          },
          openrouter: {
            apiKey: completeData.llmProvider === 'openrouter' ? completeData.apiKey : '',
            model: completeData.llmProvider === 'openrouter' ? completeData.model : 'anthropic/claude-3.5-sonnet',
          },
        },
        organization: {
          systemPrompt: completeData.generatedPrompt,
          autoProcess: true,
        },
      });

      // Mark onboarding as completed
      await window.api.config.completeOnboarding();

      // Reload the app
      window.location.reload();
    } catch (error) {
      console.error('Error completing onboarding:', error);
      alert('Failed to save configuration. Please try again.');
    }
  };

  const CurrentStepComponent = steps[currentStep].component;

  return (
    <div className="onboarding-overlay">
      <div className="onboarding-container">
        <div className="onboarding-header">
          <h1 className="onboarding-logo">NoteFlow AI</h1>
          <div className="onboarding-steps">
            {steps.map((step, index) => (
              <div
                key={index}
                className={`step-indicator ${index === currentStep ? 'active' : ''} ${
                  index < currentStep ? 'completed' : ''
                }`}
              >
                <div className="step-number">{index + 1}</div>
                <div className="step-title">{step.title}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="onboarding-content">
          <CurrentStepComponent
            data={data}
            onNext={handleNext}
            onBack={handleBack}
            onComplete={handleComplete}
            isFirstStep={currentStep === 0}
            isLastStep={currentStep === steps.length - 1}
          />
        </div>
      </div>
    </div>
  );
};

export default OnboardingWizard;
