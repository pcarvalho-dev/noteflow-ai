import { AppConfig } from '@shared/types/config.types';

export const DEFAULT_CONFIG: AppConfig = {
  general: {
    theme: 'dark',
    notesDirectory: '',
    language: 'pt-BR',
  },
  llm: {
    provider: 'openai',
    openai: {
      apiKey: '',
      model: 'gpt-4',
    },
    anthropic: {
      apiKey: '',
      model: 'claude-3-5-sonnet-20241022',
    },
    openrouter: {
      apiKey: '',
      model: 'anthropic/claude-3.5-sonnet',
    },
  },
  organization: {
    systemPrompt: '',
    autoProcess: false,
    processOnSave: false,
  },
  prompts: {
    organize: `Analyze the note and suggest organization:
1. Best folder location
2. Relevant tags
3. Category

Return JSON:
{
  "folder": "path/to/folder",
  "tags": ["tag1", "tag2"],
  "category": "category"
}`,
    categorize: `Categorize this note based on its content.
Return a single category name.`,
    extractTasks: `Extract all tasks from this note.
Return JSON array of tasks:
[
  {"text": "Task 1", "priority": "high"},
  {"text": "Task 2", "priority": "medium"}
]`,
    suggestLinks: `Suggest related notes that should be linked.
Return JSON array:
[
  {"note": "note-name", "reason": "why it's related"}
]`,
  },
  onboardingCompleted: false,
};
