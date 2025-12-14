import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface EditorState {
  content: string;
  isDirty: boolean;
  isSaving: boolean;
}

const initialState: EditorState = {
  content: '',
  isDirty: false,
  isSaving: false,
};

const editorSlice = createSlice({
  name: 'editor',
  initialState,
  reducers: {
    setContent: (state, action: PayloadAction<string>) => {
      state.content = action.payload;
      state.isDirty = true;
    },
    resetDirty: (state) => {
      state.isDirty = false;
    },
    setSaving: (state, action: PayloadAction<boolean>) => {
      state.isSaving = action.payload;
    },
  },
});

export const { setContent, resetDirty, setSaving } = editorSlice.actions;
export default editorSlice.reducer;
