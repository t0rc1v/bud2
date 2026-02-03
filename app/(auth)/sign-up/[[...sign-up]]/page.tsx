'use client'

import { SignUp } from '@clerk/nextjs'
import { useSearchParams } from 'next/navigation'

export default function Page() {
  const searchParams = useSearchParams()
  const role = searchParams.get('role') || 'learner'

  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center bg-zinc-50 dark:bg-zinc-950 px-4">
      <div className="mb-6 text-center">
        <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">
          Create your account
        </h1>
        <p className="mt-2 text-zinc-600 dark:text-zinc-400">
          Signing up as a <span className="font-semibold capitalize">{role}</span>
        </p>
      </div>
      <SignUp 
        unsafeMetadata={{ role }}
        redirectUrl="/"
      />
    </div>
  )
}