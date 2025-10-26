import { Platform } from "react-native"
import axios from "axios"

import Config from "@/config"
import { logout } from "@/store/slices/authSlice"
import { store } from "@/store/store"
import { showErrorToast } from "@/utils/toast"

const api = axios.create({
  baseURL: Config.API_URL,
})

api.interceptors.request.use(async (config: any) => {
  const { auth } = store.getState()
  if (auth.authToken) {
    config.headers = config.headers ?? {}
    config.headers.Authorization = `Bearer ${auth.authToken}`
  }
  config.headers = config.headers ?? {}
  config.headers.Platform = Platform.OS
  return config
})

api.interceptors.response.use(
  (response: any) => response,
  async (error: any) => {
    const err = error as any
    if (err.response?.status === 401) {
      try {
        store.dispatch(logout())
      } catch {
        // no-op if logout slice/action is absent
      }
      showErrorToast("Session expired. Please log in again.")
    }
    return Promise.reject(error)
  },
)

export default api
