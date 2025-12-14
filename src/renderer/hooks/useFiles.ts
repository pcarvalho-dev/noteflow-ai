import { useCallback, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../store';
import { setFileTree, setCurrentFile, setLoading, setError } from '../store/slices/fileSlice';

export const useFiles = () => {
  const dispatch = useDispatch();
  const { currentFile, fileTree, isLoading, error } = useSelector(
    (state: RootState) => state.file
  );

  /**
   * Load directory tree
   */
  const loadDirectory = useCallback(async (dirPath: string) => {
    dispatch(setLoading(true));
    dispatch(setError(null));

    try {
      const files = await window.api.folder.list(dirPath);
      dispatch(setFileTree(files));
    } catch (err: any) {
      dispatch(setError(err.message || 'Failed to load directory'));
      console.error('Error loading directory:', err);
    } finally {
      dispatch(setLoading(false));
    }
  }, [dispatch]);

  /**
   * Open a file
   */
  const openFile = useCallback(async (filePath: string) => {
    dispatch(setLoading(true));
    dispatch(setError(null));

    try {
      const file = await window.api.file.read(filePath);
      dispatch(setCurrentFile(file));
    } catch (err: any) {
      dispatch(setError(err.message || 'Failed to open file'));
      console.error('Error opening file:', err);
    } finally {
      dispatch(setLoading(false));
    }
  }, [dispatch]);

  /**
   * Create a new file
   */
  const createFile = useCallback(async (filePath: string, content: string = '') => {
    try {
      await window.api.file.create(filePath, content);
      return true;
    } catch (err: any) {
      dispatch(setError(err.message || 'Failed to create file'));
      console.error('Error creating file:', err);
      return false;
    }
  }, [dispatch]);

  /**
   * Update current file
   */
  const updateFile = useCallback(async (filePath: string, content: string, metadata?: any) => {
    try {
      await window.api.file.update(filePath, content, metadata);
      return true;
    } catch (err: any) {
      dispatch(setError(err.message || 'Failed to update file'));
      console.error('Error updating file:', err);
      return false;
    }
  }, [dispatch]);

  /**
   * Delete a file
   */
  const deleteFile = useCallback(async (filePath: string) => {
    try {
      await window.api.file.delete(filePath);
      return true;
    } catch (err: any) {
      dispatch(setError(err.message || 'Failed to delete file'));
      console.error('Error deleting file:', err);
      return false;
    }
  }, [dispatch]);

  /**
   * Create a new folder
   */
  const createFolder = useCallback(async (folderPath: string) => {
    try {
      await window.api.folder.create(folderPath);
      return true;
    } catch (err: any) {
      dispatch(setError(err.message || 'Failed to create folder'));
      console.error('Error creating folder:', err);
      return false;
    }
  }, [dispatch]);

  /**
   * Delete a folder
   */
  const deleteFolder = useCallback(async (folderPath: string) => {
    try {
      await window.api.folder.delete(folderPath);
      return true;
    } catch (err: any) {
      dispatch(setError(err.message || 'Failed to delete folder'));
      console.error('Error deleting folder:', err);
      return false;
    }
  }, [dispatch]);

  /**
   * Move/rename a file
   */
  const moveFile = useCallback(async (oldPath: string, newPath: string) => {
    try {
      await window.api.file.move(oldPath, newPath);
      return true;
    } catch (err: any) {
      dispatch(setError(err.message || 'Failed to move file'));
      console.error('Error moving file:', err);
      return false;
    }
  }, [dispatch]);

  /**
   * Listen to file changes
   */
  useEffect(() => {
    const unsubscribe = window.api.file.onChanged((data: any) => {
      console.log('File changed:', data);
      // Optionally reload the file tree or specific file
    });

    return () => {
      if (unsubscribe) unsubscribe();
    };
  }, []);

  return {
    currentFile,
    fileTree,
    isLoading,
    error,
    loadDirectory,
    openFile,
    createFile,
    updateFile,
    deleteFile,
    createFolder,
    deleteFolder,
    moveFile,
  };
};
