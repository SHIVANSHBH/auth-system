import { NextResponse } from 'next/server'
import { verifyAccessToken } from '@/lib/auth'
import { findUserById } from '@/lib/mock-db'

export async function GET(req: Request) {
  try {
    const authHeader = req.headers.get('authorization')
    if (!authHeader?.startsWith('Bearer ')) {
      return NextResponse.json(
        { success: false, message: 'Unauthorized' },
        { status: 401 }
      )
    }

    const token = authHeader.split(' ')[1]
    const payload = await verifyAccessToken(token)
    if (!payload?.sub) {
      return NextResponse.json(
        { success: false, message: 'Invalid or expired token' },
        { status: 401 }
      )
    }

    // TODO: db.user.findUnique({ where: { id: payload.sub } })
    const user = findUserById(payload.sub as string)
    if (!user) {
      return NextResponse.json(
        { success: false, message: 'User not found' },
        { status: 404 }
      )
    }

    const { password: _, ...userWithoutPassword } = user
    return NextResponse.json({
      success: true,
      message: 'User fetched',
      data: { user: userWithoutPassword },
    })
  } catch {
    return NextResponse.json(
      { success: false, message: 'Internal server error' },
      { status: 500 }
    )
  }
}
