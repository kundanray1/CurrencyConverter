import api from "@/services/api/api"

import type { ConvertRequest, ConvertResponse } from "./types"

export class ConversionService {
  async convert<TInput, TOutput>(payload: TInput) {
    const body: ConvertRequest<TInput> = { payload }
    const response = await api.post<ConvertResponse<TOutput>>("/convert", body)
    return response.data
  }
}

export const conversionService = new ConversionService()
