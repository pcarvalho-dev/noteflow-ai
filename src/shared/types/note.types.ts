export interface OrganizationSuggestion {
  folder: string;
  tags: string[];
  category: string;
  confidence?: number;
  reason?: string;
}

export interface LinkSuggestion {
  targetNote: string;
  reason: string;
  confidence?: number;
}

export interface Task {
  text: string;
  completed: boolean;
  line?: number;
}

export interface ProcessingResult {
  organization?: OrganizationSuggestion;
  links?: LinkSuggestion[];
  tasks?: Task[];
}
