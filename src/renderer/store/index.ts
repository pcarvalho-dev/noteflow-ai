import { configureStore } from '@reduxjs/toolkit';
import fileReducer from './slices/fileSlice';
import editorReducer from './slices/editorSlice';
import configReducer from './slices/configSlice';
import aiReducer from './slices/aiSlice';
import panelReducer from './slices/panelSlice';

export const store = configureStore({
  reducer: {
    file: fileReducer,
    editor: editorReducer,
    config: configReducer,
    ai: aiReducer,
    panel: panelReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
