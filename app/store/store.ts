import { configureStore } from "@reduxjs/toolkit"
import auth from "./slices/authSlice"
import episodes from "./slices/episodesSlice"

export const store = configureStore({
  reducer: {
    auth,
    episodes,
  },
})

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch


