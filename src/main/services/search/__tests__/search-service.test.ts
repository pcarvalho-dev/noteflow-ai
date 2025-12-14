import { SearchService } from '../search-service';
import { FileManager } from '../../file-system/file-manager';

// Mock FileManager
jest.mock('../../file-system/file-manager');

describe('SearchService', () => {
  let searchService: SearchService;
  let mockFileManager: jest.Mocked<FileManager>;

  beforeEach(() => {
    mockFileManager = new FileManager() as jest.Mocked<FileManager>;
    searchService = new SearchService(mockFileManager);
  });

  describe('search', () => {
    it('should return empty array for empty query', async () => {
      const results = await searchService.search('/test/dir', '');
      expect(results).toEqual([]);
    });

    it('should search in file content', async () => {
      const mockFile = {
        path: '/test/file.md',
        content: 'This is a test file with some content',
        metadata: { title: 'Test File', tags: [] },
      };

      mockFileManager.listDirectory = jest.fn().mockResolvedValue([
        { type: 'file', name: 'file.md', path: '/test/file.md' },
      ]);

      mockFileManager.readFile = jest.fn().mockResolvedValue(mockFile);

      const results = await searchService.search('/test/dir', 'test', {
        includeContent: true,
      });

      expect(results.length).toBeGreaterThan(0);
      expect(results[0].filePath).toBe('/test/file.md');
    });

    it('should search case-insensitively by default', async () => {
      const mockFile = {
        path: '/test/file.md',
        content: 'HELLO world',
        metadata: { title: 'Test', tags: [] },
      };

      mockFileManager.listDirectory = jest.fn().mockResolvedValue([
        { type: 'file', name: 'file.md', path: '/test/file.md' },
      ]);

      mockFileManager.readFile = jest.fn().mockResolvedValue(mockFile);

      const results = await searchService.search('/test/dir', 'hello');

      expect(results.length).toBeGreaterThan(0);
    });

    it('should search case-sensitively when specified', async () => {
      const mockFile = {
        path: '/test/file.md',
        content: 'HELLO world',
        metadata: { title: 'Test', tags: [] },
      };

      mockFileManager.listDirectory = jest.fn().mockResolvedValue([
        { type: 'file', name: 'file.md', path: '/test/file.md' },
      ]);

      mockFileManager.readFile = jest.fn().mockResolvedValue(mockFile);

      const results = await searchService.search('/test/dir', 'hello', {
        caseSensitive: true,
      });

      expect(results.length).toBe(0);
    });

    it('should prioritize title matches over content', async () => {
      const mockFile = {
        path: '/test/file.md',
        content: 'Some content',
        metadata: { title: 'Important Title', tags: [] },
      };

      mockFileManager.listDirectory = jest.fn().mockResolvedValue([
        { type: 'file', name: 'file.md', path: '/test/file.md' },
      ]);

      mockFileManager.readFile = jest.fn().mockResolvedValue(mockFile);

      const results = await searchService.search('/test/dir', 'important');

      expect(results[0].score).toBeGreaterThanOrEqual(10);
    });
  });

  describe('filterFiles', () => {
    it('should filter by tags', async () => {
      const mockFile1 = {
        path: '/test/file1.md',
        content: 'Content 1',
        metadata: { tags: ['work', 'urgent'] },
      };

      const mockFile2 = {
        path: '/test/file2.md',
        content: 'Content 2',
        metadata: { tags: ['personal'] },
      };

      mockFileManager.listDirectory = jest.fn().mockResolvedValue([
        { type: 'file', name: 'file1.md', path: '/test/file1.md' },
        { type: 'file', name: 'file2.md', path: '/test/file2.md' },
      ]);

      let callCount = 0;
      mockFileManager.readFile = jest.fn().mockImplementation(() => {
        return Promise.resolve(callCount++ === 0 ? mockFile1 : mockFile2);
      });

      const results = await searchService.filterFiles('/test/dir', {
        tags: ['work'],
      });

      expect(results).toContain('/test/file1.md');
      expect(results).not.toContain('/test/file2.md');
    });

    it('should filter by category', async () => {
      const mockFile1 = {
        path: '/test/file1.md',
        content: 'Content 1',
        metadata: { category: 'project' },
      };

      const mockFile2 = {
        path: '/test/file2.md',
        content: 'Content 2',
        metadata: { category: 'note' },
      };

      mockFileManager.listDirectory = jest.fn().mockResolvedValue([
        { type: 'file', name: 'file1.md', path: '/test/file1.md' },
        { type: 'file', name: 'file2.md', path: '/test/file2.md' },
      ]);

      let callCount = 0;
      mockFileManager.readFile = jest.fn().mockImplementation(() => {
        return Promise.resolve(callCount++ === 0 ? mockFile1 : mockFile2);
      });

      const results = await searchService.filterFiles('/test/dir', {
        category: 'project',
      });

      expect(results).toContain('/test/file1.md');
      expect(results).not.toContain('/test/file2.md');
    });
  });
});
