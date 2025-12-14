import Anthropic from '@anthropic-ai/sdk';
import { ILLMService } from './llm-service';
import { CompletionOptions, LLMResponse } from '@shared/types/llm.types';

export class AnthropicService implements ILLMService {
  private client: Anthropic;
  private defaultModel: string;

  constructor(apiKey: string, defaultModel: string = 'claude-3-5-sonnet-20241022') {
    this.client = new Anthropic({ apiKey });
    this.defaultModel = defaultModel;
  }

  async generateCompletion(
    prompt: string,
    options?: CompletionOptions
  ): Promise<LLMResponse> {
    try {
      const response = await this.client.messages.create({
        model: options?.model || this.defaultModel,
        max_tokens: options?.maxTokens || 2000,
        temperature: options?.temperature || 0.7,
        messages: [{ role: 'user', content: prompt }],
      });

      const content = response.content[0]?.type === 'text'
        ? response.content[0].text
        : '';

      const usage = {
        promptTokens: response.usage.input_tokens,
        completionTokens: response.usage.output_tokens,
      };

      return { content, usage };
    } catch (error: any) {
      console.error('Anthropic API error:', error);
      throw new Error(`Anthropic API error: ${error.message}`);
    }
  }

  async streamCompletion(
    prompt: string,
    onChunk: (chunk: string) => void,
    options?: CompletionOptions
  ): Promise<void> {
    try {
      const stream = await this.client.messages.create({
        model: options?.model || this.defaultModel,
        max_tokens: options?.maxTokens || 2000,
        temperature: options?.temperature || 0.7,
        messages: [{ role: 'user', content: prompt }],
        stream: true,
      });

      for await (const event of stream) {
        if (event.type === 'content_block_delta' && event.delta.type === 'text_delta') {
          onChunk(event.delta.text);
        }
      }
    } catch (error: any) {
      console.error('Anthropic streaming error:', error);
      throw new Error(`Anthropic streaming error: ${error.message}`);
    }
  }

  async testConnection(): Promise<boolean> {
    try {
      // Try a minimal request to test the API key
      await this.client.messages.create({
        model: this.defaultModel,
        max_tokens: 10,
        messages: [{ role: 'user', content: 'test' }],
      });
      return true;
    } catch (error) {
      console.error('Anthropic connection test failed:', error);
      return false;
    }
  }

  async getAvailableModels(): Promise<string[]> {
    // Anthropic doesn't have a models endpoint, return known models
    return [
      'claude-3-5-sonnet-20241022',
      'claude-3-opus-20240229',
      'claude-3-sonnet-20240229',
      'claude-3-haiku-20240307',
    ];
  }
}
