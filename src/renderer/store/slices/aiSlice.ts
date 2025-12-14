import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { ProcessingResult } from '@shared/types/note.types';

interface AIState {
  isProcessing: boolean;
  suggestions: ProcessingResult | null;
  error: string | null;
}

const initialState: AIState = {
  isProcessing: false,
  suggestions: null,
  error: null,
};

const aiSlice = createSlice({
  name: 'ai',
  initialState,
  reducers: {
    setProcessing: (state, action: PayloadAction<boolean>) => {
      state.isProcessing = action.payload;
    },
    setSuggestions: (state, action: PayloadAction<ProcessingResult | null>) => {
      state.suggestions = action.payload;
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },
  },
});

export const { setProcessing, setSuggestions, setError } = aiSlice.actions;
export default aiSlice.reducer;
