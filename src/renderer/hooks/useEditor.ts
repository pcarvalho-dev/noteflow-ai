import { useCallback, useEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../store';
import { setContent, resetDirty, setSaving } from '../store/slices/editorSlice';
import { useFiles } from './useFiles';

const AUTO_SAVE_DELAY = 2000; // 2 seconds

export const useEditor = () => {
  const dispatch = useDispatch();
  const { content, isDirty, isSaving } = useSelector((state: RootState) => state.editor);
  const { currentFile } = useSelector((state: RootState) => state.file);
  const { updateFile } = useFiles();
  const autoSaveTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  /**
   * Save the current file
   */
  const save = useCallback(async () => {
    if (!currentFile || !isDirty) return;

    dispatch(setSaving(true));

    try {
      await updateFile(currentFile.path, content, currentFile.metadata);
      dispatch(resetDirty());
    } catch (error) {
      console.error('Failed to save file:', error);
    } finally {
      dispatch(setSaving(false));
    }
  }, [currentFile, content, isDirty, dispatch, updateFile]);

  /**
   * Auto-save with debounce
   */
  useEffect(() => {
    if (isDirty && currentFile) {
      // Clear existing timeout
      if (autoSaveTimeoutRef.current) {
        clearTimeout(autoSaveTimeoutRef.current);
      }

      // Set new timeout
      autoSaveTimeoutRef.current = setTimeout(() => {
        save();
      }, AUTO_SAVE_DELAY);
    }

    // Cleanup
    return () => {
      if (autoSaveTimeoutRef.current) {
        clearTimeout(autoSaveTimeoutRef.current);
      }
    };
  }, [isDirty, currentFile, content, save]);

  /**
   * Format text with markdown
   */
  const format = useCallback((formatType: string) => {
    // This will be implemented to insert markdown syntax
    // For now, just log
    console.log('Format:', formatType);

    // TODO: Implement actual formatting logic
    // Will need to interact with CodeMirror selection
  }, []);

  /**
   * Insert markdown syntax
   */
  const insertMarkdown = useCallback((before: string, after: string = '') => {
    // This will insert markdown around selection or at cursor
    console.log('Insert markdown:', before, after);
  }, []);

  /**
   * Keyboard shortcuts
   */
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ctrl+S or Cmd+S to save
      if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        e.preventDefault();
        save();
      }

      // Ctrl+B or Cmd+B for bold
      if ((e.ctrlKey || e.metaKey) && e.key === 'b') {
        e.preventDefault();
        format('bold');
      }

      // Ctrl+I or Cmd+I for italic
      if ((e.ctrlKey || e.metaKey) && e.key === 'i') {
        e.preventDefault();
        format('italic');
      }

      // Ctrl+K or Cmd+K for link
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        format('link');
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [save, format]);

  return {
    content,
    isDirty,
    isSaving,
    save,
    format,
    insertMarkdown,
  };
};
