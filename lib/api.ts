import type { LoginRequest, SignupRequest, ApiResponse, User, AuthTokens } from '@/types/auth'

const BASE_URL = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'

async function fetchApi<T>(
  endpoint: string,
  options?: RequestInit & { token?: string }
): Promise<ApiResponse<T>> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  }
  if (options?.token) {
    headers['Authorization'] = `Bearer ${options.token}`
  }

  const res = await fetch(`${BASE_URL}${endpoint}`, {
    ...options,
    headers: { ...headers, ...options?.headers },
  })

  if (!res.ok) {
    const error = await res.json().catch(() => ({ message: 'Network error' }))
    throw new Error(error.message || `HTTP ${res.status}`)
  }

  return res.json()
}

export async function loginApi(data: LoginRequest): Promise<ApiResponse<{ user: User }>> {
  return fetchApi('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify(data),
  })
}

export async function signupApi(data: SignupRequest): Promise<ApiResponse<{ user: User }>> {
  return fetchApi('/api/auth/signup', {
    method: 'POST',
    body: JSON.stringify(data),
  })
}

export async function getMeApi(token: string): Promise<ApiResponse<{ user: User }>> {
  return fetchApi('/api/auth/me', { token })
}

export async function refreshApi(): Promise<ApiResponse<AuthTokens>> {
  return fetchApi('/api/auth/refresh', { method: 'POST' })
}

export async function logoutApi(): Promise<ApiResponse<void>> {
  return fetchApi('/api/auth/logout', { method: 'POST' })
}
