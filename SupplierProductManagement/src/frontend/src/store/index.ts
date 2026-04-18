import { configureStore } from '@reduxjs/toolkit';
import { productsApi } from './api/productsApi';
import { suppliersApi } from './api/suppliersApi';
import { authApi } from './api/authApi';
import { authSlice } from './slices/authSlice';
import { unsavedChangesSlice } from './slices/unsavedChangesSlice';

export const store = configureStore({
  reducer: {
    [productsApi.reducerPath]: productsApi.reducer,
    [suppliersApi.reducerPath]: suppliersApi.reducer,
    [authApi.reducerPath]: authApi.reducer,
    unsavedChanges: unsavedChangesSlice.reducer,
    auth: authSlice.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware()
      .concat(productsApi.middleware)
      .concat(suppliersApi.middleware)
      .concat(authApi.middleware),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
