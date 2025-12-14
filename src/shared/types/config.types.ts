import { LLMProvider } from './llm.types';

export interface AppConfig {
  general: {
    theme: 'dark' | 'light';
    notesDirectory: string;
    language: string;
  };
  llm: {
    provider: LLMProvider;
    openai: {
      apiKey: string;
      model: string;
    };
    anthropic: {
      apiKey: string;
      model: string;
    };
    openrouter: {
      apiKey: string;
      model: string;
    };
  };
  organization: {
    systemPrompt: string;
    autoProcess: boolean;
    processOnSave: boolean;
  };
  prompts: {
    organize: string;
    categorize: string;
    extractTasks: string;
    suggestLinks: string;
  };
  onboardingCompleted: boolean;
}
