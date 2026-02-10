// app/components/simple-hero.tsx
"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Trophy, Users, Star, Clock, Gamepad2, Calendar, Loader2 } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import Link from "next/link"

interface GameResult {
  id: number;
  game_id: number;
  game_title: string;
  result: string;
  start_time: string;
  end_time: string;
  duration: number;
}

interface DayData {
  count: number;
  results: GameResult[];
}

interface CalendarData {
  year: number;
  calendar: Record<string, DayData>;
  statistics: {
    total_results: number;
    games_played: number;
    avg_duration_minutes: string;
    first_result_date: string;
    last_result_date: string;
    active_days: number;
  };
}

export default function HeroSection() {
  const [todayResults, setTodayResults] = useState<GameResult[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [todaysDate, setTodaysDate] = useState("")
  const [todaysDateFormatted, setTodaysDateFormatted] = useState("")

  useEffect(() => {
    // Set today's date in YYYY-MM-DD format
    const today = new Date()
    const year = today.getFullYear()
    const month = String(today.getMonth() + 1).padStart(2, '0')
    const day = String(today.getDate()).padStart(2, '0')
    const todayStr = `${year}-${month}-${day}`
    setTodaysDate(todayStr)
    
    // Format for display
    setTodaysDateFormatted(today.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    }))

    fetchTodayResults(todayStr)
  }, [])

  const fetchTodayResults = async (date: string) => {
    setLoading(true)
    setError("")
    
    try {
      // Instead of using calendar API, let's fetch results directly and filter by today
      const response = await fetch('/api/results?limit=20')
      const data = await response.json()
      
      if (data.success) {
        // Filter results for today
        const today = new Date(date + 'T00:00:00')
        const tomorrow = new Date(today)
        tomorrow.setDate(tomorrow.getDate() + 1)
        
        const todayResults = data.data.filter((result: GameResult) => {
          const resultDate = new Date(result.start_time)
          return resultDate >= today && resultDate < tomorrow
        })
        
        if (todayResults.length > 0) {
          setTodayResults(todayResults)
        } else {
          setTodayResults([])
          setError("No results recorded for today")
        }
      } else {
        setError(data.error || "Failed to load results")
      }
    } catch (err) {
      console.error('Error fetching results:', err)
      
      // Try alternative approach - fetch all results and filter client-side
      try {
        const alternativeResponse = await fetch('/api/results')
        const alternativeData = await alternativeResponse.json()
        
        if (alternativeData.success && alternativeData.data) {
          const today = new Date(date + 'T00:00:00')
          const tomorrow = new Date(today)
          tomorrow.setDate(tomorrow.getDate() + 1)
          
          const todayResults = alternativeData.data.filter((result: GameResult) => {
            try {
              const resultDate = new Date(result.start_time)
              return resultDate >= today && resultDate < tomorrow
            } catch {
              return false
            }
          })
          
          if (todayResults.length > 0) {
            setTodayResults(todayResults)
          } else {
            setTodayResults([])
            setError("No results recorded for today")
          }
        }
      } catch (fallbackErr) {
        setError("Failed to fetch today's results. Please try again later.")
      }
    } finally {
      setLoading(false)
    }
  }

  const formatDuration = (minutes: number) => {
    if (minutes < 60) return `${Math.round(minutes)}m`;
    const hours = Math.floor(minutes / 60);
    const mins = Math.round(minutes % 60);
    return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
  };

  const formatTime = (dateString: string) => {
    try {
      return new Date(dateString).toLocaleTimeString([], { 
        hour: '2-digit', 
        minute: '2-digit' 
      });
    } catch {
      return "Invalid time";
    }
  };

  const getEmojiForIndex = (index: number) => {
    const emojis = ["🥇", "🥈", "🥉", "🎯", "⚡", "🏆", "🎮", "✨", "🌟", "💫"];
    return emojis[index] || "✅";
  };

  // Get recent results (last 5) for fallback display
  const fetchRecentResults = async () => {
    try {
      const response = await fetch('/api/results?limit=5')
      const data = await response.json()
      
      if (data.success) {
        setTodayResults(data.data.slice(0, 3)) // Show only 3 recent results
        setError("Showing recent results (today's not available)")
      }
    } catch (err) {
      console.error('Error fetching recent results:', err)
    }
  };

  // If no today's results, show recent results
  useEffect(() => {
    if (!loading && todayResults.length === 0 && error.includes("No results")) {
      fetchRecentResults();
    }
  }, [loading, todayResults, error]);

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="container mx-auto">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          
          {/* Left Side - Content */}
          <div className="space-y-8">
            <h1 className="text-5xl md:text-6xl font-bold">
              Track Your{" "}
              <span className="text-primary">Gaming</span> Journey
            </h1>
            <p className="text-xl text-muted-foreground">
              Record, analyze, and improve your gaming performance. See your results and track your progress!
            </p>
            
            <div className="space-y-6">
              <div className="flex items-center gap-2">
                <Trophy className="h-6 w-6 text-primary" />
                <span className="text-lg">Record Game Results</span>
              </div>
              <div className="flex items-center gap-2">
                <Calendar className="h-6 w-6 text-primary" />
                <span className="text-lg">Calendar View</span>
              </div>
              <div className="flex items-center gap-2">
                <Gamepad2 className="h-6 w-6 text-primary" />
                <span className="text-lg">Game Analytics</span>
              </div>
            </div>

            <div className="flex gap-4">
              <Link href="/games">
                <Button size="lg" className="gap-2">
                  <Trophy className="h-5 w-5" />
                  All Games
                </Button>
              </Link>
              <Link href="/game-calendar">
                <Button size="lg" variant="outline" className="gap-2">
                  <Gamepad2 className="h-5 w-5" />
                  Game Calendar
                </Button>
              </Link>
            </div>
          </div>

          {/* Right Side - Image and Today's/Recent Results */}
          <div className="relative">
            {/* Image Placeholder */}
            <div className="aspect-square bg-gradient-to-br from-primary to-purple-600 rounded-3xl mb-8 flex items-center justify-center">
              <div className="text-white text-center p-8">
                <Calendar className="h-24 w-24 mx-auto mb-6" />
                <h3 className="text-3xl font-bold">
                  {error.includes("Showing recent") ? "Recent Activity" : "Today's Activity"}
                </h3>
                <p className="text-lg opacity-90 mt-2">
                  {error.includes("Showing recent") ? "Latest Results" : todaysDateFormatted}
                </p>
              </div>
            </div>

           
          </div>
        </div>
      </div>
    </div>
  )
}