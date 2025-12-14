import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { AppConfig } from '@shared/types/config.types';

interface ConfigState {
  config: Partial<AppConfig>;
  isLoading: boolean;
}

const initialState: ConfigState = {
  config: {},
  isLoading: false,
};

const configSlice = createSlice({
  name: 'config',
  initialState,
  reducers: {
    setConfig: (state, action: PayloadAction<Partial<AppConfig>>) => {
      state.config = { ...state.config, ...action.payload };
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },
  },
});

export const { setConfig, setLoading } = configSlice.actions;
export default configSlice.reducer;
