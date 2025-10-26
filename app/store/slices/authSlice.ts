import { createSlice, PayloadAction } from "@reduxjs/toolkit"

export interface AuthState {
  authToken: string | null
  authEmail: string
}

const initialState: AuthState = {
  authToken: null,
  authEmail: "",
}

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setAuthEmail(state, action: PayloadAction<string>) {
      state.authEmail = action.payload
    }
    ,
    setAuthToken(state, action: PayloadAction<string | null | undefined>) {
      state.authToken = action.payload ?? null
    }
    ,
    logout(state) {
      state.authToken = null
      state.authEmail = ""
    }
    ,
  },
})

export const { setAuthEmail, setAuthToken, logout } = authSlice.actions

export default authSlice.reducer

// Selectors
export const selectAuthEmail = (state: { auth: AuthState }) => state.auth.authEmail
export const selectIsAuthenticated = (state: { auth: AuthState }) => !!state.auth.authToken
export const selectValidationError = (state: { auth: AuthState }) => {
  const email = state.auth.authEmail
  if (!email || email.length === 0) return "can't be blank"
  if (email.length < 6) return "must be at least 6 characters"
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return "must be a valid email address"
  return ""
}


