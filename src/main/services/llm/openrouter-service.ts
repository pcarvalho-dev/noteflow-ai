import axios, { AxiosInstance } from 'axios';
import { ILLMService } from './llm-service';
import { CompletionOptions, LLMResponse } from '@shared/types/llm.types';

export class OpenRouterService implements ILLMService {
  private client: AxiosInstance;
  private defaultModel: string;

  constructor(apiKey: string, defaultModel: string = 'anthropic/claude-3.5-sonnet') {
    this.client = axios.create({
      baseURL: 'https://openrouter.ai/api/v1',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'HTTP-Referer': 'https://noteflow-ai.app',
        'X-Title': 'NoteFlow AI',
        'Content-Type': 'application/json',
      },
    });
    this.defaultModel = defaultModel;
  }

  async generateCompletion(
    prompt: string,
    options?: CompletionOptions
  ): Promise<LLMResponse> {
    try {
      const response = await this.client.post('/chat/completions', {
        model: options?.model || this.defaultModel,
        messages: [{ role: 'user', content: prompt }],
        temperature: options?.temperature || 0.7,
        max_tokens: options?.maxTokens || 2000,
      });

      const data = response.data;
      const content = data.choices[0]?.message?.content || '';
      const usage = {
        promptTokens: data.usage?.prompt_tokens || 0,
        completionTokens: data.usage?.completion_tokens || 0,
      };

      return { content, usage };
    } catch (error: any) {
      console.error('OpenRouter API error:', error.response?.data || error.message);
      throw new Error(`OpenRouter API error: ${error.response?.data?.error?.message || error.message}`);
    }
  }

  async streamCompletion(
    prompt: string,
    onChunk: (chunk: string) => void,
    options?: CompletionOptions
  ): Promise<void> {
    try {
      const response = await this.client.post(
        '/chat/completions',
        {
          model: options?.model || this.defaultModel,
          messages: [{ role: 'user', content: prompt }],
          temperature: options?.temperature || 0.7,
          max_tokens: options?.maxTokens || 2000,
          stream: true,
        },
        {
          responseType: 'stream',
        }
      );

      const stream = response.data;

      return new Promise((resolve, reject) => {
        stream.on('data', (chunk: Buffer) => {
          const lines = chunk.toString().split('\n').filter(line => line.trim() !== '');

          for (const line of lines) {
            if (line.startsWith('data: ')) {
              const data = line.slice(6);
              if (data === '[DONE]') {
                resolve();
                return;
              }

              try {
                const parsed = JSON.parse(data);
                const content = parsed.choices[0]?.delta?.content || '';
                if (content) {
                  onChunk(content);
                }
              } catch (e) {
                // Skip invalid JSON
              }
            }
          }
        });

        stream.on('end', () => resolve());
        stream.on('error', (error: Error) => reject(error));
      });
    } catch (error: any) {
      console.error('OpenRouter streaming error:', error);
      throw new Error(`OpenRouter streaming error: ${error.message}`);
    }
  }

  async testConnection(): Promise<boolean> {
    try {
      // Try to get models list to test API key
      await this.client.get('/models');
      return true;
    } catch (error) {
      console.error('OpenRouter connection test failed:', error);
      return false;
    }
  }

  async getAvailableModels(): Promise<string[]> {
    try {
      const response = await this.client.get('/models');
      return response.data.data.map((model: any) => model.id).sort();
    } catch (error) {
      console.error('Failed to get OpenRouter models:', error);
      // Return some popular models as fallback
      return [
        'anthropic/claude-3.5-sonnet',
        'anthropic/claude-3-opus',
        'openai/gpt-4-turbo',
        'openai/gpt-4',
        'openai/gpt-3.5-turbo',
        'google/gemini-pro',
        'meta-llama/llama-3-70b-instruct',
      ];
    }
  }
}
