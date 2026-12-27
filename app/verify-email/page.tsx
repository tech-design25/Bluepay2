'use client'

import { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { AlertCircle, CheckCircle } from 'lucide-react'

export default function VerifyEmailPage() {
  const router = useRouter()
  const [otp, setOtp] = useState(['', '', '', '', '', ''])
  const [timeLeft, setTimeLeft] = useState(300) // 5 minutes
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)
  const [successMessage, setSuccessMessage] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [canResend, setCanResend] = useState(false)
  const [email, setEmail] = useState('')
  const inputRefs = useRef<(HTMLInputElement | null)[]>([])

  useEffect(() => {
    const storedEmail = sessionStorage.getItem('signupEmail')
    if (!storedEmail) {
      router.push('/signup')
      return
    }
    setEmail(storedEmail)
  }, [router])

  // Countdown timer
  useEffect(() => {
    if (timeLeft <= 0) {
      setCanResend(true)
      return
    }

    const timer = setInterval(() => {
      setTimeLeft((prev) => prev - 1)
    }, 1000)

    return () => clearInterval(timer)
  }, [timeLeft])

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  }

  const handleOtpChange = (index: number, value: string) => {
    // Strictly allow only single numbers (0-9)
    if (!/^\d*$/.test(value)) return

    const newOtp = [...otp]
    newOtp[index] = value.slice(-1)
    setOtp(newOtp)
    setError('') // Clear error on typing

    // Auto focus next input
    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus()
    }
  }

  const handleKeyDown = (
    index: number,
    e: React.KeyboardEvent<HTMLInputElement>
  ) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus()
    }
  }

  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault()
    const pastedData = e.clipboardData.getData('text').trim()

    // Ensure pasted text is strictly a 6-digit number
    if (!/^\d{6}$/.test(pastedData)) {
      setError('Please paste a valid 6-digit code')
      return
    }

    setError('')
    setOtp(pastedData.split(''))
    inputRefs.current[5]?.focus()
  }

  const handleVerifyOtp = async () => {
    const otpCode = otp.join('')

    if (otpCode.length !== 6 || !/^\d{6}$/.test(otpCode)) {
      setError('Please enter a valid 6-digit code')
      return
    }

    setIsLoading(true)
    setError('')

    try {
      const response = await fetch('/api/auth/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email,
          code: otpCode,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        setError(data.error || 'Verification failed')
        return
      }

      setSuccessMessage('Email verified successfully!')
      setSuccess(true)
      setTimeout(() => {
        router.push('/dashboard')
      }, 1500)
    } catch (err) {
      console.error('[v0] Verification error:', err)
      setError('An error occurred. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  const handleResendOtp = async () => {
    setCanResend(false)
    setTimeLeft(300)
    setError('')
    setSuccess(false)
    setSuccessMessage('')
    setOtp(['', '', '', '', '', ''])

    try {
      const response = await fetch('/api/auth/send-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, type: 'signup' }),
      })

      const data = await response.json().catch(() => ({}))

      if (!response.ok) {
        setError(data.error || 'Failed to resend OTP')
        return
      }

      setSuccessMessage(
        data.message ||
          'Check Spam or promotions if you cannot find the code in your email inbox'
      )
      setSuccess(true)
      setTimeout(() => {
        setSuccess(false)
        setSuccessMessage('')
      }, 6000)
    } catch (err) {
      console.error('[v0] Resend error:', err)
      setError('Failed to resend OTP')
    }
  }

  return (
    <div className="min-h-screen bg-black flex flex-col items-center justify-center px-3 py-6 sm:px-4 sm:py-8">
      <div className="w-full max-w-md flex flex-col">
        {/* Title */}
        <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-white text-center mb-2 sm:mb-3 drop-shadow-lg">
          Verify Your Email
        </h1>

        {/* Subtitle with email and instructions */}
        <p className="text-white text-center text-xs sm:text-sm mb-5 sm:mb-8 leading-relaxed drop-shadow-lg">
          A verification code has been sent to{' '}
          <span className="font-bold break-all">{email}</span>. Check Spam or promotions if you cannot find the code in your email inbox.
        </p>

        {/* OTP Container Card */}
        <div className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-2xl sm:rounded-3xl p-4 sm:p-8 mb-4 sm:mb-8">
          {/* OTP Label */}
          <label className="text-white text-sm font-semibold block mb-4">Enter 6-digit code</label>

          {/* OTP Input Boxes - Fintech Style */}
          <div className="flex gap-2 sm:gap-3 justify-center mb-5 sm:mb-8">
            {otp.map((digit, index) => (
              <input
                key={index}
                ref={(el) => {
                  inputRefs.current[index] = el
                }}
                type="tel"
                maxLength={1}
                value={digit}
                onChange={(e) => handleOtpChange(index, e.target.value)}
                onKeyDown={(e) => handleKeyDown(index, e)}
                onPaste={handlePaste}
                placeholder=""
                className="w-10 h-10 sm:w-12 sm:h-12 text-center text-lg sm:text-2xl md:text-3xl font-bold border-2 border-white/40 rounded-lg sm:rounded-xl bg-white text-gray-900 placeholder-gray-400 focus:border-white focus:outline-none focus:ring-2 focus:ring-white transition-all opacity-100 shadow-inner"
                style={{
                  color: '#111827',
                  backgroundColor: '#FFFFFF',
                  caretColor: '#000000',
                  WebkitTextFillColor: '#111827',
                }}
                autoComplete="off"
                inputMode="numeric"
              />
            ))}
          </div>

          {/* Verify Button */}
          <button
            onClick={handleVerifyOtp}
            disabled={isLoading || otp.some((d) => !d)}
            className="w-full bg-white text-black font-bold text-sm sm:text-lg py-3 sm:py-4 rounded-xl sm:rounded-2xl shadow-2xl hover:shadow-xl hover:scale-105 disabled:opacity-70 disabled:cursor-not-allowed transition-all duration-300 active:scale-95 mb-4 sm:mb-6"
          >
            {isLoading ? 'Verifying...' : 'VERIFY CODE'}
          </button>

          {/* Timer */}
          <div className="text-center">
            <p className="text-white text-sm sm:text-lg">
              Code expires in{' '}
              <span className="font-bold">{formatTime(timeLeft)}</span>
            </p>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-4 bg-red-500/20 border border-red-500/50 rounded-lg p-3 flex items-start gap-2">
            <AlertCircle className="w-4 sm:w-5 h-4 sm:h-5 text-red-300 flex-shrink-0 mt-0.5" />
            <p className="text-red-200 text-xs sm:text-sm">{error}</p>
          </div>
        )}

        {/* Success Message */}
        {success && (
          <div className="mb-4 bg-green-500/20 border border-green-500/50 rounded-lg p-3 flex items-start gap-2">
            <CheckCircle className="w-4 sm:w-5 h-4 sm:h-5 text-green-300 flex-shrink-0 mt-0.5" />
            <p className="text-green-200 text-xs sm:text-sm">
              {successMessage || 'Email verified successfully!'}
            </p>
          </div>
        )}

        {/* Footer */}
        <p className="text-white text-center text-xs sm:text-sm mb-3 sm:mb-4 drop-shadow-lg">
          Check Spam or promotions if you cannot find the code in your email inbox
        </p>

        {/* Resend OTP */}
        {canResend && (
          <button
            onClick={handleResendOtp}
            className="w-full px-4 sm:px-6 py-3 sm:py-4 bg-white text-black font-bold text-sm sm:text-base rounded-xl sm:rounded-2xl hover:scale-105 shadow-xl transition-all"
          >
            Resend Code
          </button>
        )}

        {!canResend && (
          <p className="text-white text-center text-xs sm:text-sm opacity-70">
            Resend available in {formatTime(timeLeft)}
          </p>
        )}
      </div>
    </div>
  )
}
