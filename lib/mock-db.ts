export interface MockUser {
  id: string
  name: string
  email: string
  password: string
  createdAt: string
}

export const MOCK_USERS: MockUser[] = []

export function findUserByEmail(email: string) {
  return MOCK_USERS.find((u) => u.email === email)
}

export function findUserById(id: string) {
  return MOCK_USERS.find((u) => u.id === id)
}

export function addUser(user: MockUser) {
  MOCK_USERS.push(user)
}
