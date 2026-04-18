import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { isAdminToken, getEmailFromToken } from '@/utils/authUtils';

const token = localStorage.getItem('authToken');
const isValidToken = token && token.split('.').length === 3; // Basic JWT check

interface AuthState {
  token: string | null;
  isAuthenticated: boolean;
  isAdmin: boolean;
  email: string | null;
}

if (token && !isValidToken) {
  localStorage.removeItem('authToken');
}

const initialState: AuthState = {
  token: isValidToken ? token : null,
  isAuthenticated: !!isValidToken,
  isAdmin: isValidToken ? isAdminToken(token) : false,
  email: isValidToken ? getEmailFromToken(token) : null,
};

export const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    loginSuccess: (state, action: PayloadAction<string>) => {
      const newToken = action.payload;
      state.token = newToken;
      state.isAuthenticated = true;
      state.isAdmin = isAdminToken(newToken);
      state.email = getEmailFromToken(newToken);
      localStorage.setItem('authToken', newToken);
    },
    logout: (state) => {
      state.token = null;
      state.isAuthenticated = false;
      state.isAdmin = false;
      state.email = null;
      localStorage.removeItem('authToken');
    },
  },
});

export const { loginSuccess, logout } = authSlice.actions;
export default authSlice.reducer;
