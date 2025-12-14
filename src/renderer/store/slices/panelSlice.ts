import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface PanelState {
  leftSidebar: {
    visible: boolean;
    width: number;
  };
  rightSidebar: {
    visible: boolean;
    width: number;
  };
  metadataPanel: {
    visible: boolean;
    width: number;
  };
  aiPanel: {
    visible: boolean;
    width: number;
  };
}

const initialState: PanelState = {
  leftSidebar: {
    visible: true,
    width: 280,
  },
  rightSidebar: {
    visible: true,
    width: 320,
  },
  metadataPanel: {
    visible: true,
    width: 280,
  },
  aiPanel: {
    visible: true,
    width: 320,
  },
};

const panelSlice = createSlice({
  name: 'panel',
  initialState,
  reducers: {
    toggleLeftSidebar: (state) => {
      state.leftSidebar.visible = !state.leftSidebar.visible;
    },
    toggleRightSidebar: (state) => {
      state.rightSidebar.visible = !state.rightSidebar.visible;
    },
    toggleMetadataPanel: (state) => {
      state.metadataPanel.visible = !state.metadataPanel.visible;
    },
    toggleAIPanel: (state) => {
      state.aiPanel.visible = !state.aiPanel.visible;
    },
    setLeftSidebarWidth: (state, action: PayloadAction<number>) => {
      state.leftSidebar.width = Math.max(200, Math.min(600, action.payload));
    },
    setRightSidebarWidth: (state, action: PayloadAction<number>) => {
      state.rightSidebar.width = Math.max(200, Math.min(600, action.payload));
    },
    setMetadataPanelWidth: (state, action: PayloadAction<number>) => {
      state.metadataPanel.width = Math.max(200, Math.min(600, action.payload));
    },
    setAIPanelWidth: (state, action: PayloadAction<number>) => {
      state.aiPanel.width = Math.max(200, Math.min(600, action.payload));
    },
  },
});

export const {
  toggleLeftSidebar,
  toggleRightSidebar,
  toggleMetadataPanel,
  toggleAIPanel,
  setLeftSidebarWidth,
  setRightSidebarWidth,
  setMetadataPanelWidth,
  setAIPanelWidth,
} = panelSlice.actions;

export default panelSlice.reducer;
