import { authService } from "./auth-service"

interface ApiResponse<T = any> {
  data?: T
  error?: string
  status: number
}

class ApiClient {
  private baseUrl = ""

  async request<T = any>(url: string, options: RequestInit = {}): Promise<ApiResponse<T>> {
    try {
      // Get access token
      const token = authService.getAccessToken()

      // Prepare headers
      const headers: HeadersInit = {
        "Content-Type": "application/json",
        ...options.headers,
      }

      // Add authorization header if token exists
      if (token) {
        headers.Authorization = `Bearer ${token}`
      }

      // Make the request
      const response = await fetch(url, {
        ...options,
        headers,
      })

      // Handle 401 Unauthorized
      if (response.status === 401) {
        console.warn("Unauthorized request, redirecting to login")

        // Clear stored tokens
        authService.signOut()

        // Redirect to login page
        if (typeof window !== "undefined") {
          window.location.href = "/auth/signin"
        }

        return {
          status: 401,
          error: "Unauthorized - redirecting to login",
        }
      }

      // Handle other error status codes
      if (!response.ok) {
        const errorText = await response.text()
        return {
          status: response.status,
          error: errorText || `HTTP ${response.status}: ${response.statusText}`,
        }
      }

      // Parse JSON response
      const data = await response.json()

      return {
        status: response.status,
        data,
      }
    } catch (error) {
      console.error("API request failed:", error)
      return {
        status: 0,
        error: error instanceof Error ? error.message : "Network error",
      }
    }
  }

  // Convenience methods
  async get<T = any>(url: string, options?: RequestInit): Promise<ApiResponse<T>> {
    return this.request<T>(url, { ...options, method: "GET" })
  }

  async post<T = any>(url: string, data?: any, options?: RequestInit): Promise<ApiResponse<T>> {
    return this.request<T>(url, {
      ...options,
      method: "POST",
      body: data ? JSON.stringify(data) : undefined,
    })
  }

  async put<T = any>(url: string, data?: any, options?: RequestInit): Promise<ApiResponse<T>> {
    return this.request<T>(url, {
      ...options,
      method: "PUT",
      body: data ? JSON.stringify(data) : undefined,
    })
  }

  async delete<T = any>(url: string, options?: RequestInit): Promise<ApiResponse<T>> {
    return this.request<T>(url, { ...options, method: "DELETE" })
  }
}

export const apiClient = new ApiClient()
