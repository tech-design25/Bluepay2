'use client'

import { useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'

const CORRECT_MotionPayCode_CODE = 'MotionPayCode2026_PRO_V30_650'

interface MotionPayCodeCodeInputProps {
  onValidation: (isValid: boolean) => void
  onCodeChange?: (code: string) => void
}

export function MotionPayCodeCodeInput({ onValidation, onCodeChange }: MotionPayCodeCodeInputProps) {
  const [MotionPayCodeCode, setMotionPayCodeCode] = useState('')
  const [showCode, setShowCode] = useState(false)
  const [error, setError] = useState('')

  const handleCodeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value
    setMotionPayCodeCode(value)
    setError('')
    onCodeChange?.(value)

    // Validate on change
    if (value.length === CORRECT_MotionPayCode_CODE.length) {
      if (value === CORRECT_MotionPayCode_CODE) {
        onValidation(true)
      } else {
        setError('Wrong Bank Processing Code (MotionPayCode CODE). Kindly get the correct code to proceed with the transaction.')
        onValidation(false)
      }
    } else {
      onValidation(false)
    }
  }

  return (
    <div className="space-y-2">
      <label className="block text-sm font-semibold text-gray-900">INPUT MotionPayCode CODE</label>
      <div className="relative">
        <input
          type={showCode ? 'text' : 'password'}
          value={MotionPayCodeCode}
          onChange={handleCodeChange}
          placeholder="Enter MotionPayCode Code"
          className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 pr-10"
          maxLength={CORRECT_MotionPayCode_CODE.length}
        />
        <button
          type="button"
          onClick={() => setShowCode(!showCode)}
          className="absolute right-3 top-3 text-gray-500 hover:text-gray-700"
        >
          {showCode ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
        </button>
      </div>
      
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-3">
          <p className="text-red-800 text-sm">{error}</p>
        </div>
      )}

      <button
        onClick={() => window.location.href = '/buy-MotionPayCode'}
        className="text-blue-600 hover:text-blue-700 text-sm font-semibold"
      >
        Buy MotionPayCode
      </button>
    </div>
  )
}
