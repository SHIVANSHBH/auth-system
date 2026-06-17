import { NextResponse } from 'next/server'
import { signAccessToken, signRefreshToken, setAuthCookies } from '@/lib/auth'
import { findUserByEmail, addUser } from '@/lib/mock-db'

export async function POST(req: Request) {
  try {
    const { name, email, password } = await req.json()

    if (!name || !email || !password) {
      return NextResponse.json(
        { success: false, message: 'Name, email, and password are required' },
        { status: 400 }
      )
    }

    if (password.length < 6) {
      return NextResponse.json(
        { success: false, message: 'Password must be at least 6 characters' },
        { status: 400 }
      )
    }

    // TODO: Use Zod for validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { success: false, message: 'Invalid email format' },
        { status: 400 }
      )
    }

    // TODO: db.user.findUnique({ where: { email } })
    const existingUser = findUserByEmail(email)
    if (existingUser) {
      return NextResponse.json(
        { success: false, message: 'Email already registered' },
        { status: 409 }
      )
    }

    // TODO: Hash password with bcrypt (await bcrypt.hash(password, 12))
    const newUser = {
      id: crypto.randomUUID(),
      name,
      email,
      password,
      createdAt: new Date().toISOString(),
    }
    addUser(newUser)

    const { password: _, ...userWithoutPassword } = newUser
    const accessToken = await signAccessToken(userWithoutPassword)
    const refreshToken = await signRefreshToken(newUser.id)
    await setAuthCookies(accessToken, refreshToken)

    return NextResponse.json(
      { success: true, message: 'Account created successfully', data: { user: userWithoutPassword } },
      { status: 201 }
    )
  } catch {
    return NextResponse.json(
      { success: false, message: 'Internal server error' },
      { status: 500 }
    )
  }
}
