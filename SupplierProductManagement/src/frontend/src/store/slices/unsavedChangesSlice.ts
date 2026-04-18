import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { UnsavedChangesState } from '@/types';

const initialState: UnsavedChangesState = {
  hasChanges: false,
  pendingNavigation: null,
};

export const unsavedChangesSlice = createSlice({
  name: 'unsavedChanges',
  initialState,
  reducers: {
    setHasChanges(state, action: PayloadAction<boolean>) {
      state.hasChanges = action.payload;
    },
    setPendingNavigation(state, action: PayloadAction<string | null>) {
      state.pendingNavigation = action.payload;
    },
    clearChanges(state) {
      state.hasChanges = false;
      state.pendingNavigation = null;
    },
  },
});

export const { setHasChanges, setPendingNavigation, clearChanges } = unsavedChangesSlice.actions;
