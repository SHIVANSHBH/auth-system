'use client'

import { useAuth } from '@/hooks/use-auth'

export default function DashboardPage() {
  const { user, isLoading, logout } = useAuth()

  if (isLoading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <p>Loading...</p>
      </div>
    )
  }

  return (
    <div style={{ maxWidth: 600, margin: '100px auto', padding: 24, background: 'white', borderRadius: 8, boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
      <h1>Dashboard</h1>
      <p>Welcome, <strong>{user?.name}</strong>!</p>
      <p>Email: {user?.email}</p>
      <p>User ID: {user?.id}</p>
      <p>Member since: {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'N/A'}</p>
      <button
        onClick={logout}
        style={{ padding: '10px 20px', background: '#e00', color: 'white', border: 'none', borderRadius: 4, cursor: 'pointer', fontSize: 16, marginTop: 16 }}
      >
        Logout
      </button>
    </div>
  )
}
