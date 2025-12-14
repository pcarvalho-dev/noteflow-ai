import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { MarkdownFile, FileNode } from '@shared/types/file.types';

interface FileState {
  currentFile: MarkdownFile | null;
  fileTree: FileNode[];
  isLoading: boolean;
  error: string | null;
}

const initialState: FileState = {
  currentFile: null,
  fileTree: [],
  isLoading: false,
  error: null,
};

const fileSlice = createSlice({
  name: 'file',
  initialState,
  reducers: {
    setCurrentFile: (state, action: PayloadAction<MarkdownFile | null>) => {
      state.currentFile = action.payload;
    },
    setFileTree: (state, action: PayloadAction<FileNode[]>) => {
      state.fileTree = action.payload;
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },
  },
});

export const { setCurrentFile, setFileTree, setLoading, setError } = fileSlice.actions;
export default fileSlice.reducer;
