const BASE_URL = '/api/v1'

export class ApiError extends Error {
  constructor(public status: number, public data: any) {
    super(`API Error: ${status}`)
  }
}

export async function apiClient<T>(
  endpoint: string,
  options: RequestInit & { timeout?: number } = {},
): Promise<T> {
  const { timeout = 8000, ...customConfig } = options

  const controller = new AbortController()
  const id = setTimeout(() => controller.abort(), timeout)

  const config = {
    ...customConfig,
    headers: {
      'Content-Type': 'application/json',
      ...customConfig.headers,
    },
    signal: controller.signal,
  }

  try {
    const response = await fetch(`${BASE_URL}${endpoint}`, config)
    clearTimeout(id)

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}))
      throw new ApiError(response.status, errorData)
    }

    return response.json()
  } catch (error) {
    clearTimeout(id)
    throw error
  }
}
