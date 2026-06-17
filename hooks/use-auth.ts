'use client'

import { useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { useAuthStore } from '@/store/auth-store'
import { loginApi, signupApi, getMeApi, logoutApi } from '@/lib/api'
import type { LoginRequest, SignupRequest } from '@/types/auth'

export function useAuth() {
  const { user, accessToken, isAuthenticated, isLoading, setAuth, clearAuth, setLoading } = useAuthStore()
  const router = useRouter()

  const checkAuth = useCallback(async () => {
    try {
      setLoading(true)
      const res = await fetch('/api/auth/refresh', { method: 'POST' })
      if (!res.ok) throw new Error('Not authenticated')
      const json = await res.json()
      const token = json.data?.accessToken
      if (!token) throw new Error('No token')
      const meRes = await getMeApi(token)
      setAuth(meRes.data!.user, token)
    } catch {
      clearAuth()
    }
  }, [setAuth, clearAuth, setLoading])

  useEffect(() => {
    checkAuth()
  }, [checkAuth])

  const login = useCallback(async (data: LoginRequest) => {
    const res = await loginApi(data)
    await checkAuth()
    router.push('/dashboard')
    return res
  }, [checkAuth, router])

  const signup = useCallback(async (data: SignupRequest) => {
    const res = await signupApi(data)
    await checkAuth()
    router.push('/dashboard')
    return res
  }, [checkAuth, router])

  const logout = useCallback(async () => {
    await logoutApi()
    clearAuth()
    router.push('/login')
  }, [clearAuth, router])

  return { user, accessToken, isAuthenticated, isLoading, login, signup, logout, checkAuth }
}
