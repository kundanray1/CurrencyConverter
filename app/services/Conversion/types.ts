export interface ConvertRequest<TInput = unknown> {
  payload: TInput
}

export interface ConvertResponse<TOutput = unknown> {
  result: TOutput
}


