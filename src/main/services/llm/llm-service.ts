import { CompletionOptions, LLMResponse } from '@shared/types/llm.types';

/**
 * Abstract interface for LLM services
 */
export interface ILLMService {
  /**
   * Generate a completion from a prompt
   */
  generateCompletion(
    prompt: string,
    options?: CompletionOptions
  ): Promise<LLMResponse>;

  /**
   * Stream a completion (yields chunks as they arrive)
   */
  streamCompletion(
    prompt: string,
    onChunk: (chunk: string) => void,
    options?: CompletionOptions
  ): Promise<void>;

  /**
   * Test the connection to the LLM service
   */
  testConnection(): Promise<boolean>;

  /**
   * Get available models for this service
   */
  getAvailableModels(): Promise<string[]>;
}
