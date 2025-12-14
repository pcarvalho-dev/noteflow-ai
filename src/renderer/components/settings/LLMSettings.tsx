import React, { useState, useEffect } from 'react';
import { useConfig } from '../../hooks/useConfig';
import { LLMProvider } from '@shared/types/llm.types';
import './SettingsPanel.css';

const LLMSettings: React.FC = () => {
  const { config, updateConfig } = useConfig();
  const [provider, setProvider] = useState<LLMProvider>(config.llm?.provider || 'openai');
  const [openaiKey, setOpenaiKey] = useState('');
  const [openaiModel, setOpenaiModel] = useState('gpt-4');
  const [anthropicKey, setAnthropicKey] = useState('');
  const [anthropicModel, setAnthropicModel] = useState('claude-3-5-sonnet-20241022');
  const [openrouterKey, setOpenrouterKey] = useState('');
  const [openrouterModel, setOpenrouterModel] = useState('anthropic/claude-3.5-sonnet');
  const [isSaving, setIsSaving] = useState(false);
  const [testingConnection, setTestingConnection] = useState(false);

  useEffect(() => {
    if (config.llm) {
      setProvider(config.llm.provider);
      setOpenaiKey(config.llm.openai?.apiKey || '');
      setOpenaiModel(config.llm.openai?.model || 'gpt-4');
      setAnthropicKey(config.llm.anthropic?.apiKey || '');
      setAnthropicModel(config.llm.anthropic?.model || 'claude-3-5-sonnet-20241022');
      setOpenrouterKey(config.llm.openrouter?.apiKey || '');
      setOpenrouterModel(config.llm.openrouter?.model || 'anthropic/claude-3.5-sonnet');
    }
  }, [config.llm]);

  const handleSave = async () => {
    setIsSaving(true);

    try {
      await updateConfig({
        llm: {
          provider,
          openai: {
            apiKey: openaiKey,
            model: openaiModel,
          },
          anthropic: {
            apiKey: anthropicKey,
            model: anthropicModel,
          },
          openrouter: {
            apiKey: openrouterKey,
            model: openrouterModel,
          },
        },
      });

      // Clear LLM cache to force service recreation
      await window.api.llm.clearCache();

      alert('LLM settings saved successfully!');
    } catch (error) {
      alert('Failed to save LLM settings');
      console.error('Error saving LLM settings:', error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleTestConnection = async () => {
    // First save current settings
    await handleSave();

    setTestingConnection(true);

    try {
      const result = await window.api.llm.testConnection();
      if (result) {
        alert('✅ Connection test successful! API key is valid.');
      } else {
        alert('❌ Connection test failed. Please check your API key.');
      }
    } catch (error: any) {
      alert(`❌ Connection test failed: ${error.message || 'Unknown error'}`);
      console.error('Error testing connection:', error);
    } finally {
      setTestingConnection(false);
    }
  };

  return (
    <div className="settings-section">
      <h3 className="settings-section-title">LLM Configuration</h3>

      <div className="settings-field">
        <label className="settings-label">LLM Provider</label>
        <p className="settings-description">
          Choose which LLM provider to use for note processing
        </p>
        <select
          className="settings-select"
          value={provider}
          onChange={(e) => setProvider(e.target.value as LLMProvider)}
        >
          <option value="openai">OpenAI (GPT-4, GPT-3.5)</option>
          <option value="anthropic">Anthropic (Claude)</option>
          <option value="openrouter">OpenRouter (Multiple Models)</option>
        </select>
      </div>

      {/* OpenAI Settings */}
      <div className="settings-subsection">
        <h4 className="settings-subsection-title">OpenAI Configuration</h4>

        <div className="settings-field">
          <label className="settings-label">API Key</label>
          <input
            type="password"
            className="settings-input"
            value={openaiKey}
            onChange={(e) => setOpenaiKey(e.target.value)}
            placeholder="sk-..."
          />
        </div>

        <div className="settings-field">
          <label className="settings-label">Model</label>
          <select
            className="settings-select"
            value={openaiModel}
            onChange={(e) => setOpenaiModel(e.target.value)}
          >
            <option value="gpt-4">GPT-4</option>
            <option value="gpt-4-turbo-preview">GPT-4 Turbo</option>
            <option value="gpt-3.5-turbo">GPT-3.5 Turbo</option>
          </select>
        </div>
      </div>

      {/* Anthropic Settings */}
      <div className="settings-subsection">
        <h4 className="settings-subsection-title">Anthropic Configuration</h4>

        <div className="settings-field">
          <label className="settings-label">API Key</label>
          <input
            type="password"
            className="settings-input"
            value={anthropicKey}
            onChange={(e) => setAnthropicKey(e.target.value)}
            placeholder="sk-ant-..."
          />
        </div>

        <div className="settings-field">
          <label className="settings-label">Model</label>
          <select
            className="settings-select"
            value={anthropicModel}
            onChange={(e) => setAnthropicModel(e.target.value)}
          >
            <option value="claude-3-5-sonnet-20241022">Claude 3.5 Sonnet</option>
            <option value="claude-3-opus-20240229">Claude 3 Opus</option>
            <option value="claude-3-sonnet-20240229">Claude 3 Sonnet</option>
          </select>
        </div>
      </div>

      {/* OpenRouter Settings */}
      <div className="settings-subsection">
        <h4 className="settings-subsection-title">OpenRouter Configuration</h4>

        <div className="settings-field">
          <label className="settings-label">API Key</label>
          <input
            type="password"
            className="settings-input"
            value={openrouterKey}
            onChange={(e) => setOpenrouterKey(e.target.value)}
            placeholder="sk-or-..."
          />
        </div>

        <div className="settings-field">
          <label className="settings-label">Model</label>
          <input
            type="text"
            className="settings-input"
            value={openrouterModel}
            onChange={(e) => setOpenrouterModel(e.target.value)}
            placeholder="anthropic/claude-3.5-sonnet"
          />
          <p className="settings-hint">
            Check{' '}
            <a
              href="https://openrouter.ai/docs#models"
              target="_blank"
              rel="noopener noreferrer"
            >
              OpenRouter docs
            </a>{' '}
            for available models
          </p>
        </div>
      </div>

      <div className="settings-actions">
        <button
          className="settings-button-secondary"
          onClick={handleTestConnection}
          disabled={testingConnection}
        >
          {testingConnection ? 'Testing...' : 'Test Connection'}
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

export default LLMSettings;
