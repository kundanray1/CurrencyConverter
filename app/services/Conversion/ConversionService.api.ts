import Config from "@/config"

export interface RequestOptions {
  method?: "GET" | "POST" | "PUT" | "DELETE"
  headers?: Record<string, string>
  body?: unknown
}

export class ConversionService {
  baseUrl: string

  constructor(baseUrl: string = Config.API_URL) {
    this.baseUrl = baseUrl
  }

  private async request<T>(path: string, options: RequestOptions = {}): Promise<T> {
    const url = `${this.baseUrl.replace(/\/$/, "")}/${path.replace(/^\//, "")}`
    const { method = "GET", headers = {}, body } = options

    const response = await fetch(url, {
      method,
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        ...headers,
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    })

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`)
    }

    // Attempt to parse JSON; allow empty responses
    const text = await response.text()
    return text ? (JSON.parse(text) as T) : (undefined as unknown as T)
  }

  // Example method – wire real params/paths later
  async convert<TInput, TOutput>(payload: TInput): Promise<TOutput> {
    return this.request<TOutput>("convert", { method: "POST", body: payload })
  }
}

export const conversionService = new ConversionService()


