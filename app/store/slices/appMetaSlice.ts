import { createSlice } from "@reduxjs/toolkit"

export interface AppMetaState {
  build: string
  api: string
}

const initialState: AppMetaState = {
  build: "v0.1",
  api: "OpenExchangeRates",
}

const appMetaSlice = createSlice({
  name: "appMeta",
  initialState,
  reducers: {},
})

export default appMetaSlice.reducer
export const selectAppMeta = (state: { appMeta: AppMetaState }) => state.appMeta
