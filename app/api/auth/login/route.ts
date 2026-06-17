import { NextResponse } from 'next/server'
import { signAccessToken, signRefreshToken, setAuthCookies } from '@/lib/auth'
import { findUserByEmail } from '@/lib/mock-db'

export async function POST(req: Request) {
  try {
    const { email, password } = await req.json()

    if (!email || !password) {
      return NextResponse.json(
        { success: false, message: 'Email and password are required' },
        { status: 400 }
      )
    }

    // TODO: db.user.findUnique({ where: { email } })
    const user = findUserByEmail(email)
    if (!user) {
      return NextResponse.json(
        { success: false, message: 'Invalid email or password' },
        { status: 401 }
      )
    }

    // TODO: bcrypt.compare(password, user.password)
    if (user.password !== password) {
      return NextResponse.json(
        { success: false, message: 'Invalid email or password' },
        { status: 401 }
      )
    }

    const { password: _, ...userWithoutPassword } = user
    const accessToken = await signAccessToken(userWithoutPassword)
    const refreshToken = await signRefreshToken(user.id)
    await setAuthCookies(accessToken, refreshToken)

    return NextResponse.json({
      success: true,
      message: 'Login successful',
      data: { user: userWithoutPassword },
    })
  } catch {
    return NextResponse.json(
      { success: false, message: 'Internal server error' },
      { status: 500 }
    )
  }
}
