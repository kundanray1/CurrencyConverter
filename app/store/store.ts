import { configureStore } from "@reduxjs/toolkit"

import appMeta from "./slices/appMetaSlice"
import auth from "./slices/authSlice"
import converter from "./slices/converterSlice"
import episodes from "./slices/episodesSlice"

export const store = configureStore({
  reducer: {
    auth,
    episodes,
    converter,
    appMeta,
  },
})

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
