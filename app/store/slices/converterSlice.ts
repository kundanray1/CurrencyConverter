import { createSlice, PayloadAction } from "@reduxjs/toolkit"

export interface ConverterState {
  baseCurrency: string
  amountAud: number
}

const initialState: ConverterState = {
  baseCurrency: "AUD",
  amountAud: 0,
}

const converterSlice = createSlice({
  name: "converter",
  initialState,
  reducers: {
    setAmountAud(state, action: PayloadAction<number>) {
      state.amountAud = action.payload
    },
    setPresetAmount(state, action: PayloadAction<number>) {
      state.amountAud = action.payload
    },
  },
})

export const { setAmountAud, setPresetAmount } = converterSlice.actions
export default converterSlice.reducer

export const selectAmountAud = (state: { converter: ConverterState }) => state.converter.amountAud
export const selectBaseCurrency = (state: { converter: ConverterState }) =>
  state.converter.baseCurrency


