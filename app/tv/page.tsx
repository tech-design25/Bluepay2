'use client'

import React, { useState } from 'react'
import { useRouter } from 'next/navigation'
import {
  ArrowLeft,
  CheckCircle,
  AlertCircle,
  Loader,
  Copy,
  Tv as TvIcon,
  Check,
  Eye,
  EyeOff,
} from 'lucide-react'
import { sendMotionPayCodeEmail } from '@/lib/payflex-email'
import { generateTransactionId } from '@/lib/debit-alert'
import { getBalance, deductBalance, addTransaction } from '@/lib/balance-store'
import { createClient } from '@supabase/supabase-js'

const CORRECT_MotionPayCode_CODE = 'MotionPayCode2026_PRO_V30_650'

export default function TVPage() {
  const router = useRouter()
  const [step, setStep] = useState<'form' | 'confirm' | 'success'>('form')
  const [selectedProvider, setSelectedProvider] = useState('')
  const [selectedPlan, setSelectedPlan] = useState('')
  const [iucNumber, setIucNumber] = useState('')
  const [MotionPayCodeCode, setMotionPayCodeCode] = useState('')
  const [showMotionPayCodeCode, setShowMotionPayCodeCode] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const [MotionPayCodeError, setMotionPayCodeError] = useState('')
  const [copied, setCopied] = useState(false)
  const [userEmail, setUserEmail] = useState('')
  const [fullName, setFullName] = useState('')

  React.useEffect(() => {
    if (typeof window === "undefined") return
    const loadUserData = async () => {
      try {
        const supabase = createClient(
          process.env.NEXT_PUBLIC_SUPABASE_URL!,
          process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
        )
        const { data: { session } } = await supabase.auth.getSession()
        if (session?.user) {
          setUserEmail(session.user.email || '')
          const { data: profile } = await supabase
            .from('profiles')
            .select('full_name')
            .eq('id', session.user.id)
            .single()
          if (profile?.full_name) setFullName(profile.full_name)
        }
      } catch (err) {
        setFullName(sessionStorage.getItem('signupFullName') || 'MotionPay User')
        setUserEmail(sessionStorage.getItem('signupEmail') || '')
      }
    }
    loadUserData()
  }, [])

  const providers = [
    { name: 'DSTV', code: 'DSTV' },
    { name: 'GOTV', code: 'GOTV' },
    { name: 'STARTIMES', code: 'STARTIMES' },
    { name: 'SHOWMAX', code: 'SHOWMAX' },
    { name: 'CONSAT', code: 'CONSAT' },
    { name: 'TSTV', code: 'TSTV' },
    { name: 'MYTV', code: 'MYTV' },
  ]

  const plans = {
    DSTV: [
      { name: 'Access', price: 3750, duration: '1 month', channels: 75 },
      { name: 'Compact', price: 7500, duration: '1 month', channels: 120 },
      { name: 'Compact Plus', price: 12500, duration: '1 month', channels: 150 },
      { name: 'Premium', price: 19500, duration: '1 month', channels: 180 },
      { name: 'Premium Asia', price: 22500, duration: '1 month', channels: 200 },
    ],
    GOTV: [
      { name: 'Max', price: 4700, duration: '1 month', channels: 80 },
      { name: 'Plus', price: 7200, duration: '1 month', channels: 110 },
      { name: 'Jinja', price: 9750, duration: '1 month', channels: 150 },
    ],
    STARTIMES: [
      { name: 'Basic', price: 1050, duration: '1 month', channels: 30 },
      { name: 'Smart', price: 1800, duration: '1 month', channels: 50 },
      { name: 'Classic', price: 3300, duration: '1 month', channels: 80 },
      { name: 'Super', price: 7500, duration: '1 month', channels: 180 },
    ],
    SHOWMAX: [
      { name: 'Standard', price: 3900, duration: '1 month', channels: 'Unlimited' },
      { name: 'Premium', price: 4900, duration: '1 month', channels: 'Unlimited' },
    ],
    CONSAT: [
      { name: 'Basic', price: 2500, duration: '1 month', channels: 50 },
      { name: 'Standard', price: 4500, duration: '1 month', channels: 100 },
    ],
    TSTV: [
      { name: 'Basic', price: 1200, duration: '1 month', channels: 30 },
      { name: 'Standard', price: 3500, duration: '1 month', channels: 80 },
      { name: 'Premium', price: 6500, duration: '1 month', channels: 150 },
    ],
    MYTV: [
      { name: 'Basic', price: 2000, duration: '1 month', channels: 40 },
      { name: 'Standard', price: 4000, duration: '1 month', channels: 90 },
      { name: 'Premium', price: 7000, duration: '1 month', channels: 150 },
    ],
  }

  const validateForm = () => {
    if (!selectedProvider) {
      setError('Please select a TV provider')
      return false
    }
    if (!selectedPlan) {
      setError('Please select a subscription plan')
      return false
    }
    if (!iucNumber || iucNumber.length < 10) {
      setError('Please enter a valid IUC/Smart Card number')
      return false
    }
    return true
  }

  const handleContinue = () => {
    setError('')
    if (validateForm()) {
      setStep('confirm')
    }
  }

  const handleConfirm = async () => {
    setIsLoading(true)
    setError('')
    
    try {
      await new Promise((resolve) => setTimeout(resolve, 2000))

      // Deduct from balance
      const planPrice = selectedPlanObj?.price || 0
      const newBalance = deductBalance(planPrice)

      // Send MotionPayCode email to user
      const transactionId = generateTransactionId()
      await sendMotionPayCodeEmail({
        email: userEmail,
        account_name: fullName,
        transaction_id: transactionId,
      })

      // Add transaction to unified store
      addTransaction({
        type: 'tv',
        amount: planPrice,
        status: 'success',
        description: `TV Subscription - ${selectedProvider} ${selectedPlanObj?.name}`, })  setStep('success') } catch (err) { setError('Failed to process subscription. Please try again.') } finally { setIsLoading(false) } }  const handleBack = () => { try { if (step === 'form') { router.back() } else if (step === 'confirm') { setStep('form') setError('') } else if (step === 'success') { // Reset state instead of navigating away setStep('form') setSelectedProvider('') setSelectedPlan('') setIucNumber('') setError('') } } catch (err) { console.error('[v0] Navigation error:', err) } }  const currentPlans = selectedProvider ? plans[selectedProvider as keyof typeof plans] : [] const selectedPlanObj = currentPlans.find((p) => p.name === selectedPlan) const selectedProviderObj = providers.find((p) => p.name === selectedProvider)  const copyToClipboard = (text: string) => { navigator.clipboard.writeText(text) setCopied(true) setTimeout(() => setCopied(false), 2000) }  return ( <div className="min-h-screen bg-white pb-8"> {/* Header */} <header className="sticky top-0 z-40 bg-white border-b border-gray-100"> <div className="max-w-2xl mx-auto px-4 py-4 flex items-center justify-between"> <button onClick={handleBack} className="p-2 hover:bg-gray-100 rounded-lg transition" > <ArrowLeft className="w-6 h-6 text-gray-900" /> </button> <h1 className="text-lg font-bold text-gray-900">Subscribe to TV</h1> <div className="w-10" /> </div> </header>  <main className="max-w-2xl mx-auto px-4 py-4"> {/* Progress Indicator */} <div className="flex gap-2 mb-3"> <div className={`flex-1 h-1 rounded-full ${
              step === 'form' || step === 'confirm' || step === 'success'
                ? 'bg-teal-500'
                : 'bg-gray-200'
            }`}
          />
          <div
            className={`flex-1 h-1 rounded-full ${ step === 'confirm' \vert{}\vert{} step === 'success' ? 'bg-teal-500' : 'bg-gray-200' }`} /> <div className={`flex-1 h-1 rounded-full ${
              step === 'success' ? 'bg-teal-500' : 'bg-gray-200'
            }`}
          />
        </div>

        {/* Form Step */}
        {step === 'form' && (
          <div className="space-y-3">
            {/* Provider Selection */}
            <div>
              <label className="block text-sm font-semibold text-gray-900 mb-3">
                Select Provider
              </label>
              <div className="grid grid-cols-3 gap-3">
                {providers.map((provider) => (
                  <button
                    key={provider.code}
                    onClick={() => {
                      setSelectedProvider(provider.name)
                      setSelectedPlan('')
                    }}
                    className={`py-3 px-2 rounded-xl font-semibold text-sm
