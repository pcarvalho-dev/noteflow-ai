import { EventEmitter } from 'events';
import { AutoOrganizer } from './auto-organizer';
import { ProcessingResult } from '@shared/types/note.types';

interface QueueItem {
  notePath: string;
  priority: 'high' | 'normal';
  addedAt: Date;
}

export class ProcessingQueue extends EventEmitter {
  private queue: QueueItem[] = [];
  private processing: boolean = false;
  private autoOrganizer: AutoOrganizer;
  private maxConcurrent: number = 1; // Process one at a time to avoid rate limits
  private processingPaths: Set<string> = new Set();

  constructor(autoOrganizer: AutoOrganizer) {
    super();
    this.autoOrganizer = autoOrganizer;
  }

  /**
   * Add a note to the processing queue
   */
  add(notePath: string, priority: 'high' | 'normal' = 'normal'): void {
    // Don't add if already in queue or being processed
    if (this.processingPaths.has(notePath) || this.queue.some(item => item.notePath === notePath)) {
      return;
    }

    const item: QueueItem = {
      notePath,
      priority,
      addedAt: new Date(),
    };

    if (priority === 'high') {
      // Add high priority items to the front
      this.queue.unshift(item);
    } else {
      // Add normal priority to the end
      this.queue.push(item);
    }

    this.emit('queue-updated', this.queue.length);
    this.processNext();
  }

  /**
   * Process the next item in the queue
   */
  private async processNext(): Promise<void> {
    if (this.processing || this.queue.length === 0) {
      return;
    }

    this.processing = true;
    const item = this.queue.shift();

    if (!item) {
      this.processing = false;
      return;
    }

    this.processingPaths.add(item.notePath);

    try {
      this.emit('processing-started', { path: item.notePath });

      const result = await this.autoOrganizer.processNote(item.notePath);

      this.emit('processing-completed', result);
    } catch (error: any) {
      console.error(`Error processing ${item.notePath}:`, error);
      this.emit('processing-error', {
        path: item.notePath,
        error: error.message,
      });
    } finally {
      this.processingPaths.delete(item.notePath);
      this.processing = false;
      this.emit('queue-updated', this.queue.length);

      // Process next item if queue not empty
      if (this.queue.length > 0) {
        // Small delay to avoid rate limiting
        setTimeout(() => this.processNext(), 1000);
      }
    }
  }

  /**
   * Clear the queue
   */
  clear(): void {
    this.queue = [];
    this.emit('queue-updated', 0);
  }

  /**
   * Get current queue length
   */
  getQueueLength(): number {
    return this.queue.length;
  }

  /**
   * Check if a note is being processed or queued
   */
  isQueued(notePath: string): boolean {
    return this.processingPaths.has(notePath) || this.queue.some(item => item.notePath === notePath);
  }

  /**
   * Get queue status
   */
  getStatus(): { queueLength: number; processing: boolean; currentPaths: string[] } {
    return {
      queueLength: this.queue.length,
      processing: this.processing,
      currentPaths: Array.from(this.processingPaths),
    };
  }
}
