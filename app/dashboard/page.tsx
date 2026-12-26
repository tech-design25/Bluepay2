'use client'

import React, { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import {
  Bell,
  Eye,
  EyeOff,
  Headphones,
  Gamepad2,
  Zap,
  Calendar,
  Users,
  HelpCircle,
  User,
  Plus,
  CreditCard,
  Wifi,
  Play,
  CheckCircle2,
} from 'lucide-react'
import { createClient } from '@supabase/supabase-js'

export default function DashboardPage() {
  const router = useRouter()

  // Initialize balance immediately from localStorage to prevent resetting to 0 on reload
  const [balance, setBalance] = useState<number>(() => {
    if (typeof window === 'undefined') return 0
    const stored = localStorage.getItem('user_available_balance')
    return stored ? parseFloat(stored) : 0
  })

  const [showBalance, setShowBalance] = useState<boolean>(true)
  const [fullName, setFullName] = useState<string>('User')

  // Mining States
  const [isMining, setIsMining] = useState(false)
  const [minedAmount, setMinedAmount] = useState(0)
  const [isCompleted, setIsCompleted] = useState(false)
  const DAILY_LIMIT = 250000

  useEffect(() => {
    if (typeof window === 'undefined') return

    // Balance Initialization & Sync across tabs/actions
    const syncBalance = () => {
      const storedBalance = localStorage.getItem('user_available_balance')
      if (storedBalance === null || isNaN(parseFloat(storedBalance))) {
        localStorage.setItem('user_available_balance', '0')
        setBalance(0)
      } else {
        setBalance(parseFloat(storedBalance))
      }
    }
    syncBalance()

    // Listen for storage changes (e.g. when withdrawals subtract from balance)
    window.addEventListener('storage', syncBalance)

    // Check if it's a new day to reset mining
    const lastMiningDate = localStorage.getItem('lastMiningDate')
    const todayStr = new Date().toDateString()
    if (lastMiningDate !== todayStr) {
      localStorage.setItem('lastMiningDate', todayStr)
      localStorage.setItem('minedToday', '0')
      localStorage.setItem('miningCompleted', 'false')
    }

    // Load initial mining storage data
    const savedProgress = localStorage.getItem('minedToday')
    const savedStatus = localStorage.getItem('miningCompleted')
    if (savedProgress) setMinedAmount(parseFloat(savedProgress))
    if (savedStatus === 'true') setIsCompleted(true)

    // Load actual logged-in user profile from Supabase or session storage fallback
    const loadUser = async () => {
      try {
        const supabase = createClient(
          process.env.NEXT_PUBLIC_SUPABASE_URL!,
          process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
        )
        const {
          data: { session },
        } = await supabase.auth.getSession()
        if (session?.user) {
          const { data: profile } = await supabase
            .from('profiles')
            .select('full_name')
            .eq('id', session.user.id)
            .single()
          if (profile?.full_name) {
            setFullName(profile.full_name)
            return
          }
          if (session.user.email) {
            setFullName(session.user.email.split('@')[0])
            return
          }
        }
      } catch {
        // Fallback check
      }

      const storedName =
        sessionStorage.getItem('signupFullName') ||
        localStorage.getItem('signupFullName')
      if (storedName) {
        setFullName(storedName)
      }
    }
    loadUser()

    return () => {
      window.removeEventListener('storage', syncBalance)
    }
  }, [])

  // Mining increment effect updating local state and localStorage directly
  useEffect(() => {
    let interval: ReturnType<typeof setInterval>
    if (isMining && minedAmount < DAILY_LIMIT) {
      interval = setInterval(() => {
        setMinedAmount((prev) => {
          const increment = 2500 // Chunk size per tick
          const nextVal = prev + increment

          if (nextVal >= DAILY_LIMIT) {
            const finalChunk = DAILY_LIMIT - prev
            setIsMining(false)
            setIsCompleted(true)
            localStorage.setItem('miningCompleted', 'true')
            localStorage.setItem('minedToday', DAILY_LIMIT.toString())
            localStorage.setItem('lastMiningDate', new Date().toDateString())

            setBalance((currentBal) => {
              const newTotal = currentBal + finalChunk
              localStorage.setItem('user_available_balance', newTotal.toString())
              return newTotal
            })
            return DAILY_LIMIT
          }

          setBalance((currentBal) => {
            const newTotal = currentBal + increment
            localStorage.setItem('user_available_balance', newTotal.toString())
            return newTotal
          })

          localStorage.setItem('minedToday', nextVal.toString())
          return nextVal
        })
      }, 400)
    }
    return () => clearInterval(interval)
  }, [isMining, minedAmount])

  const startMining = () => {
    if (isCompleted) return
    setIsMining(true)
  }

  const progressPercentage = (minedAmount / DAILY_LIMIT) * 100

  return (
    <div className="min-h-screen bg-black pb-24 text-white">
      {/* Top Header */}
      <header className="bg-black border-b border-white/10 sticky top-0 z-40">
        <div className="max-w-md mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-white text-black flex items-center justify-center font-bold text-lg relative">
              {fullName.charAt(0).toUpperCase()}
              <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-black" />
            </div>
            <div>
              <p className="text-xs text-white/60">Good Day</p>
              <h1 className="text-sm font-bold text-white">{fullName}</h1>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button className="p-2 text-white/80 hover:bg-white/10 rounded-full relative transition">
              <Bell className="w-6 h-6" />
              <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full" />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-md mx-auto px-4 py-4 space-y-4">
        {/* Daily Mining Card */}
        <div className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-3xl p-4 shadow-xl">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <div className="p-2 bg-white/10 rounded-xl text-white">
                <Zap className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-white text-sm">Daily Allocation Mining</h3>
                <p className="text-xs text-white/60">Tap to mine your daily NGN 250,000</p>
              </div>
            </div>
            <span className="text-xs font-bold text-white bg-white/20 px-2.5 py-1 rounded-full">
              {progressPercentage.toFixed(0)}%
            </span>
          </div>

          <div className="w-full bg-white/10 h-2.5 rounded-full overflow-hidden mb-3">
            <div
              className="bg-white h-full transition-all duration-300"
              style={{ width: `${progressPercentage}%` }}
            />
          </div>

          <div className="flex items-center justify-between mb-3">
            <span className="text-xs text-white/60">Mined Value</span>
            <span className="font-bold text-white text-base">
              ₦{minedAmount.toLocaleString()}{' '}
              <span className="text-xs text-white/40 font-normal">/ ₦250,000</span>
            </span>
          </div>

          {!isCompleted ? (
            <button
              onClick={startMining}
              disabled={isMining}
              className="w-full bg-white text-black font-bold py-2.5 rounded-xl hover:scale-105 transition-all duration-300 flex items-center justify-center gap-2 text-sm disabled:opacity-70 shadow-2xl"
            >
              {isMining ? (
                <>
                  <div className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin" />
                  Mining in progress...
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 fill-black" />
                  Start Mining Today&apos;s Allocation
                </>
              )}
            </button>
          ) : (
            <div className="w-full bg-green-500/20 text-green-200 border border-green-500/50 font-bold py-2.5 rounded-xl flex items-center justify-center gap-2 text-sm">
              <CheckCircle2 className="w-4 h-4 text-green-300" />
              Mining Completed for Today (Resets Tomorrow)
            </div>
          )}
        </div>

        {/* Balance Card */}
        <div className="bg-[#0000ff] rounded-3xl p-5 text-white shadow-xl relative overflow-hidden">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div className="min-w-0 flex-1">
              <p className="text-xs text-blue-200 font-medium uppercase tracking-wider">
                Available Balance
              </p>
              <div className="flex items-center gap-2 mt-1 flex-wrap">
                <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight break-all">
                  {showBalance
                    ? `NGN ${balance.toLocaleString('en-NG', { minimumFractionDigits: 2 })}`
                    : '₦ *****'}
                </h2>
                <button
                  onClick={() => setShowBalance(!showBalance)}
                  className="text-blue-200 hover:text-white transition shrink-0"
                >
                  {showBalance ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>
            <button
              onClick={() => router.push('/withdraw')}
              className="bg-white text-[#0000ff] font-bold text-xs px-4 py-2.5 rounded-full shadow hover:bg-blue-50 transition self-start sm:self-center shrink-0"
            >
              Withdraw
            </button>
          </div>
        </div>

        {/* Primary Action Buttons */}
        <div className="grid grid-cols-3 gap-3">
          <button
            onClick={() => router.push('/buy-motionpay-code')}
            className="bg-amber-400 hover:bg-amber-500 text-gray-900 p-4 rounded-2xl flex flex-col items-center justify-center text-center shadow-md transition"
          >
            <CreditCard className="w-6 h-6 mb-2 text-gray-900" />
            <span className="text-xs font-bold leading-tight">
              BUY
              <br />
              MotionPayCode
            </span>
          </button>

          <button
            onClick={() => router.push('/airtime')}
            className="bg-emerald-500 hover:bg-emerald-600 text-white p-4 rounded-2xl flex flex-col items-center justify-center text-center shadow-md transition"
          >
            <PhoneIcon className="w-6 h-6 mb-2 text-white" />
            <span className="text-xs font-bold leading-tight mt-1">AIRTIME</span>
          </button>

          <button
            onClick={() => router.push('/data')}
            className="bg-slate-700 hover:bg-slate-800 text-white p-4 rounded-2xl flex flex-col items-center justify-center text
