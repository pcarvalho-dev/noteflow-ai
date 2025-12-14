import React, { useState } from 'react';
import { OnboardingData } from './OnboardingWizard';
import { LLMProvider } from '@shared/types/llm.types';

interface LLMConfigStepProps {
  data: OnboardingData;
  onNext: (data: Partial<OnboardingData>) => void;
  onBack: () => void;
  isFirstStep: boolean;
}

const LLMConfigStep: React.FC<LLMConfigStepProps> = ({
  data,
  onNext,
  onBack,
  isFirstStep
}) => {
  const [provider, setProvider] = useState<LLMProvider>(data.llmProvider);
  const [apiKey, setApiKey] = useState(data.apiKey);
  const [model, setModel] = useState(data.model);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<'success' | 'error' | null>(null);
  const [errorMessage, setErrorMessage] = useState('');

  const modelOptions = {
    openai: [
      { value: 'gpt-4', label: 'GPT-4' },
      { value: 'gpt-4-turbo-preview', label: 'GPT-4 Turbo' },
      { value: 'gpt-3.5-turbo', label: 'GPT-3.5 Turbo' },
    ],
    anthropic: [
      { value: 'claude-3-5-sonnet-20241022', label: 'Claude 3.5 Sonnet' },
      { value: 'claude-3-opus-20240229', label: 'Claude 3 Opus' },
      { value: 'claude-3-sonnet-20240229', label: 'Claude 3 Sonnet' },
    ],
    openrouter: [
      { value: 'anthropic/claude-3.5-sonnet', label: 'Claude 3.5 Sonnet (via OpenRouter)' },
      { value: 'openai/gpt-4-turbo', label: 'GPT-4 Turbo (via OpenRouter)' },
    ],
  };

  const handleProviderChange = (newProvider: LLMProvider) => {
    setProvider(newProvider);
    setTestResult(null);

    // Set default model for provider
    if (newProvider === 'openai') {
      setModel('gpt-4');
    } else if (newProvider === 'anthropic') {
      setModel('claude-3-5-sonnet-20241022');
    } else {
      setModel('anthropic/claude-3.5-sonnet');
    }
  };

  const handleTestConnection = async () => {
    if (!apiKey) {
      setTestResult('error');
      setErrorMessage('Please enter an API key');
      return;
    }

    setTesting(true);
    setTestResult(null);
    setErrorMessage('');

    try {
      // Temporarily save config to test
      await window.api.config.update({
        llm: {
          provider,
          openai: {
            apiKey: provider === 'openai' ? apiKey : '',
            model: provider === 'openai' ? model : 'gpt-4',
          },
          anthropic: {
            apiKey: provider === 'anthropic' ? apiKey : '',
            model: provider === 'anthropic' ? model : 'claude-3-5-sonnet-20241022',
          },
          openrouter: {
            apiKey: provider === 'openrouter' ? apiKey : '',
            model: provider === 'openrouter' ? model : 'anthropic/claude-3.5-sonnet',
          },
        },
      });

      // Clear cache and test
      await window.api.llm.clearCache();
      const result = await window.api.llm.testConnection();

      if (result) {
        setTestResult('success');
      } else {
        setTestResult('error');
        setErrorMessage('Connection test failed. Please check your API key.');
      }
    } catch (error: any) {
      setTestResult('error');
      setErrorMessage(error.message || 'Failed to test connection');
    } finally {
      setTesting(false);
    }
  };

  const handleNext = () => {
    if (apiKey && testResult === 'success') {
      onNext({ llmProvider: provider, apiKey, model });
    }
  };

  const getPlaceholder = () => {
    switch (provider) {
      case 'openai':
        return 'sk-...';
      case 'anthropic':
        return 'sk-ant-...';
      case 'openrouter':
        return 'sk-or-...';
      default:
        return '';
    }
  };

  const getApiKeyHint = () => {
    switch (provider) {
      case 'openai':
        return 'Get your API key from platform.openai.com/api-keys';
      case 'anthropic':
        return 'Get your API key from console.anthropic.com';
      case 'openrouter':
        return 'Get your API key from openrouter.ai/keys';
      default:
        return '';
    }
  };

  return (
    <div className="step-container">
      <div className="step-header">
        <h2 className="step-heading">Configure Your LLM</h2>
        <p className="step-description">
          Choose an LLM provider and enter your API key. This will be used to power the
          intelligent organization features. Your API key is encrypted and stored securely.
        </p>
      </div>

      <div className="step-body">
        <div className="form-field">
          <label className="form-label">LLM Provider</label>
          <select
            className="form-select"
            value={provider}
            onChange={(e) => handleProviderChange(e.target.value as LLMProvider)}
          >
            <option value="openai">OpenAI (GPT-4, GPT-3.5)</option>
            <option value="anthropic">Anthropic (Claude)</option>
            <option value="openrouter">OpenRouter (Multiple Models)</option>
          </select>
        </div>

        <div className="form-field">
          <label className="form-label">Model</label>
          <select
            className="form-select"
            value={model}
            onChange={(e) => setModel(e.target.value)}
          >
            {modelOptions[provider].map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <div className="form-field">
          <label className="form-label">API Key</label>
          <input
            type="password"
            className="form-input"
            value={apiKey}
            onChange={(e) => {
              setApiKey(e.target.value);
              setTestResult(null);
            }}
            placeholder={getPlaceholder()}
          />
          <p className="form-hint">{getApiKeyHint()}</p>
        </div>

        <button
          className="test-connection-button"
          onClick={handleTestConnection}
          disabled={!apiKey || testing}
        >
          {testing ? 'Testing...' : 'Test Connection'}
        </button>

        {testResult === 'success' && (
          <div className="status-message success">
            Connection successful! Your API key is valid.
          </div>
        )}

        {testResult === 'error' && (
          <div className="status-message error">
            {errorMessage}
          </div>
        )}
      </div>

      <div className="step-actions">
        <button className="step-button step-button-back" onClick={onBack}>
          Back
        </button>
        <button
          className="step-button step-button-next"
          onClick={handleNext}
          disabled={!apiKey || testResult !== 'success'}
        >
          Continue
        </button>
      </div>
    </div>
  );
};

export default LLMConfigStep;
