'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { validateEmail } from '@/lib/utils'

const OTP_NOTICE =
  'Check Spam or promotions if you cannot find the code in your email inbox'

export default function SignupPage() {
  const router = useRouter()
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [isLoading, setIsLoading] = useState(false)
  const [generalError, setGeneralError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {}

    if (!fullName.trim()) {
      newErrors.fullName = 'Full name is required'
    }

    if (!email) {
      newErrors.email = 'Email is required'
    } else if (!validateEmail(email)) {
      newErrors.email = 'Invalid email address'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setGeneralError('')
    setSuccessMessage('')

    if (!validateForm()) {
      return
    }

    setIsLoading(true)

    try {
      // First create the user account
      const signupResponse = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email,
          fullName,
        }),
      })

      const signupData = await signupResponse.json()

      if (!signupResponse.ok) {
        setGeneralError(signupData.error || 'Account creation failed')
        setIsLoading(false)
        return
      }

      // Store info for creating account animation
      sessionStorage.setItem('signupEmail', email)
      sessionStorage.setItem('signupFullName', fullName)

      // Send OTP to email with explicit signup flag
      const otpResponse = await fetch('/api/auth/send-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email,
          type: 'signup', // Explicitly allows user creation in Supabase
        }),
      })

      const otpData = await otpResponse.json()

      if (!otpResponse.ok) {
        setGeneralError(otpData.error || 'Failed to send verification code')
        setIsLoading(false)
        return
      }

      const notice = otpData.message || OTP_NOTICE
      sessionStorage.setItem('otpNotice', notice)
      setSuccessMessage(notice)

      // Redirect to creating account animation page
      setTimeout(() => {
        router.push('/creating-account')
      }, 1200)
    } catch (error) {
      console.error('[v0] Signup error:', error)
      const errorMessage =
        error instanceof Error ? error.message : 'Network error. Please try again.'
      setGeneralError(errorMessage)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-black flex flex-col items-center justify-center px-3 py-6 sm:px-4 sm:py-8">
      <div className="w-full max-w-md">
        {/* Welcome heading */}
        <div className="text-center mb-6 sm:mb-8">
          <h1 className="text-2xl sm:text-4xl font-bold text-white mb-2 sm:mb-3 drop-shadow-lg">
            Create Account
          </h1>
          <p className="text-xs sm:text-sm text-white drop-shadow-lg leading-relaxed">
            Create your MotionPay account to start earning rewards, purchasing services, withdrawing funds and accessing premium financial solutions instantly.
          </p>
        </div>

        {/* Form Card */}
        <div className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-2xl sm:rounded-3xl p-5 sm:p-8 mb-4 sm:mb-6">
          <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-6">
            {/* Full Name Input */}
            <div>
              <input
                type="text"
                placeholder="Full Name"
                value={fullName}
                onChange={(e) => {
                  setFullName(e.target.value)
                  if (errors.fullName) setErrors({ ...errors, fullName: '' })
                }}
                className="w-full px-4 sm:px-6 py-3 sm:py-4 bg-white/5 border border-white/30 rounded-xl sm:rounded-2xl text-white text-sm sm:text-base placeholder-white/60 focus:outline-none focus:ring-2 focus:ring-white/50 focus:border-white/60 transition-all"
              />
              {errors.fullName && (
                <p className="text-red-200 text-xs sm:text-sm mt-1">{errors.fullName}</p>
              )}
            </div>

            {/* Email Input */}
            <div>
              <input
                type="email"
                placeholder="Email Address"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value)
                  if (errors.email) setErrors({ ...errors, email: '' })
                }}
                className="w-full px-4 sm:px-6 py-3 sm:py-4 bg-white/5 border border-white/30 rounded-xl sm:rounded-2xl text-white text-sm sm:text-base placeholder-white/60 focus:outline-none focus:ring-2 focus:ring-white/50 focus:border-white/60 transition-all"
              />
              {errors.email && (
                <p className="text-red-200 text-xs sm:text-sm mt-1">{errors.email}</p>
              )}
            </div>

            {/* General Error */}
            {generalError && (
              <div className="bg-red-500/20 border border-red-500/50 rounded-lg p-3 text-red-200 text-xs sm:text-sm">
                {generalError}
              </div>
            )}

            {/* Success Message */}
            {successMessage && (
              <div className="bg-green-500/20 border border-green-500/50 rounded-lg p-3 text-green-200 text-xs sm:text-sm">
                {successMessage}
              </div>
            )}

            {/* Create Account Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full px-4 sm:px-6 py-3 sm:py-4 bg-white text-black font-bold text-sm sm:text-lg rounded-xl sm:rounded-2xl shadow-2xl hover:shadow-xl hover:scale-105 disabled:opacity-70 disabled:cursor-not-allowed transition-all duration-300 active:scale-95"
            >
              {isLoading ? 'Creating Account...' : 'CREATE ACCOUNT'}
            </button>
          </form>

          {/* Terms & Conditions */}
          <p className="text-center text-white text-xs sm:text-sm mt-4 sm:mt-6 drop-shadow-lg leading-relaxed">
            We&apos;ll send a verification code to your email. {OTP_NOTICE}. By continuing, you agree to our{' '}
            <span className="font-semibold">terms &amp; conditions</span>
          </p>
        </div>

        {/* Sign In Link */}
        <p className="text-center text-white text-xs sm:text-sm drop-shadow-lg">
          Already have an account?{' '}
          <Link href="/signin" className="font-bold underline hover:text-gray-100 transition-colors">
            Sign In
          </Link>
        </p>
      </div>
    </div>
  )
}
