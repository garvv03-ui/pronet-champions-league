import { Suspense } from 'react'
import type { Metadata } from 'next'
import { LoginForm } from '@/components/auth/LoginForm'
import { APP_NAME } from '@/constants'

export const metadata: Metadata = {
  title: `Sign In | ${APP_NAME}`,
  description: 'Sign in to your ProNet Champions League account',
}

export default function LoginPage() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  )
}