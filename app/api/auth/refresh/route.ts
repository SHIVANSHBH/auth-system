import { NextResponse } from 'next/server'
import { verifyRefreshToken, signAccessToken, setAuthCookies } from '@/lib/auth'
import { cookies } from 'next/headers'
import { findUserById } from '@/lib/mock-db'

export async function POST() {
  try {
    const cookieStore = cookies()
    const refreshToken = cookieStore.get('refreshToken')?.value

    if (!refreshToken) {
      return NextResponse.json(
        { success: false, message: 'No refresh token' },
        { status: 401 }
      )
    }

    const payload = await verifyRefreshToken(refreshToken)
    if (!payload?.sub) {
      return NextResponse.json(
        { success: false, message: 'Invalid or expired refresh token' },
        { status: 401 }
      )
    }

    // TODO: Verify refresh token exists in database
    // TODO: db.user.findUnique({ where: { id: payload.sub } })
    const user = findUserById(payload.sub as string)
    if (!user) {
      return NextResponse.json(
        { success: false, message: 'User not found' },
        { status: 404 }
      )
    }

    const { password: _, ...userWithoutPassword } = user
    const newAccessToken = await signAccessToken(userWithoutPassword)
    await setAuthCookies(newAccessToken, refreshToken)

    return NextResponse.json({
      success: true,
      message: 'Token refreshed',
      data: { accessToken: newAccessToken },
    })
  } catch {
    return NextResponse.json(
      { success: false, message: 'Internal server error' },
      { status: 500 }
    )
  }
}
