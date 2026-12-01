import { createSlice, PayloadAction } from "@reduxjs/toolkit";

export interface User {
  name: string;
  role: string;
  email?: string;
  _id?: string;
  projectNames?: string[];
  [key: string]: any;
}

interface AuthState {
  user: User | null;
  accessRights?: any[];
  isAuthenticated: boolean;
  isInitialized: boolean;
  loading: boolean;
  error: string | null;
}

const initialState: AuthState = {
  user: null,
  accessRights: [],
  isAuthenticated: false,
  isInitialized: false,
  loading: false,
  error: null,
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload;
    },
    setCredentials: (state, action: PayloadAction<{ user: User | null }>) => {
      if (action.payload.user) {
        state.user = {
          name: action.payload.user.name,
          role: action.payload.user.role,
          email: action.payload.user.email,
          _id: action.payload.user._id,
          projectNames: action.payload.user.projectNames || [],
        };
        state.isAuthenticated = true;
      } else {
        state.user = null;
        state.isAuthenticated = false;
      }
      state.isInitialized = true;
      state.loading = false;
      state.error = null;
    },
    updateUser: (state, action: PayloadAction<Partial<User>>) => {
      if (state.user) {
        state.user = {
          ...state.user,
          ...action.payload,
        };
      }
    },
    setAccessRights(state, action: PayloadAction<any[]>) {
      state.accessRights = action.payload;
    },
    logout: (state) => {
      state.user = null;
      state.accessRights = [];
      state.isAuthenticated = false;
      state.loading = false;
      state.error = null;
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
      state.loading = false;
    },
    setInitialized: (state, action: PayloadAction<boolean>) => {
      state.isInitialized = action.payload;
    },
  },
});

export const {
  setLoading,
  setCredentials,
  updateUser,
  setAccessRights,
  logout,
  setError,
  setInitialized,
} = authSlice.actions;
export default authSlice.reducer;
