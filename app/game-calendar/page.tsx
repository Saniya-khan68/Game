// components/game-calendar.tsx
"use client";

import { useState, useEffect, Suspense } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Loader2,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Gamepad2,
  Clock,
  Trophy,
  BarChart3,
  CalendarDays,
  Target,
  Home,
  Filter
} from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";

interface Game {
  id: number;
  title: string;
}

interface GameSession {
  id: number;
  result: string;
  start_time: string;
  end_time: string;
  duration: number;
}

interface DayData {
  date: string;
  day: number;
  dayName: string;
  results: GameSession[];
  totalDuration: number;
}

interface GameCalendarData {
  game: Game;
  month: number;
  year: number;
  calendar: Record<string, DayData>;
  statistics: {
    month: {
      total_sessions: number;
      total_duration_minutes: number;
      avg_duration_minutes: number;
      first_session: string | null;
      last_session: string | null;
      active_days: number;
    };
    all_time: {
      total_sessions: number;
      total_duration_minutes: number;
      first_session: string | null;
      last_session: string | null;
    };
  };
}

// Helper component that uses useSearchParams
function GameCalendarContent() {
  const [games, setGames] = useState<Game[]>([]);
  const [selectedGame, setSelectedGame] = useState<string>("");
  const [currentMonth, setCurrentMonth] = useState(new Date().getMonth() + 1);
  const [currentYear, setCurrentYear] = useState(new Date().getFullYear());
  const [calendarData, setCalendarData] = useState<GameCalendarData | null>(null);
  const [loading, setLoading] = useState(false);
  const [loadingGames, setLoadingGames] = useState(true);
  const [selectedDay, setSelectedDay] = useState<string | null>(null);
  const [selectedDayData, setSelectedDayData] = useState<DayData | null>(null);
  const [viewMode, setViewMode] = useState<'calendar' | 'stats'>('calendar');

  const router = useRouter();
  const searchParams = useSearchParams();
  const gameIdFromQuery = searchParams.get('gameId');

  // Fetch games list
  useEffect(() => {
    fetchGames();
  }, []);

  // Set selected game from query parameter if available
  useEffect(() => {
    if (gameIdFromQuery && games.length > 0) {
      const gameExists = games.find(g => g.id.toString() === gameIdFromQuery);
      if (gameExists) {
        setSelectedGame(gameIdFromQuery);
      }
    }
  }, [gameIdFromQuery, games]);

  // Fetch calendar data when game/month/year changes
  useEffect(() => {
    if (selectedGame) {
      fetchGameCalendarData();
    }
  }, [selectedGame, currentMonth, currentYear]);

  const fetchGames = async () => {
    try {
      const response = await fetch('/api/games/list');
      const data = await response.json();

      if (data.success && data.data.length > 0) {
        setGames(data.data);

        // If gameId is in query params, use it, otherwise use first game
        if (gameIdFromQuery) {
          const gameExists = data.data.find((g: Game) => g.id.toString() === gameIdFromQuery);
          if (gameExists) {
            setSelectedGame(gameIdFromQuery);
          } else {
            setSelectedGame(data.data[0].id.toString());
          }
        } else {
          setSelectedGame(data.data[0].id.toString());
        }
      }
    } catch (err) {
      console.error('Failed to load games:', err);
    } finally {
      setLoadingGames(false);
    }
  };

  const fetchGameCalendarData = async () => {
    if (!selectedGame) return;

    setLoading(true);
    try {
      const response = await fetch(
        `/api/results/game-calendar?gameId=${selectedGame}&year=${currentYear}&month=${currentMonth}`
      );
      const data = await response.json();

      if (data.success) {
        setCalendarData(data.data);
      } else {
        console.error('Error:', data.error);
      }
    } catch (error) {
      console.error('Failed to fetch game calendar:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatDuration = (minutes: number) => {
    if (minutes < 60) return `${Math.round(minutes)}m`;
    const hours = Math.floor(minutes / 60);
    const mins = Math.round(minutes % 60);
    return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
  };

  const formatTime = (timeStr: string) => {
    return new Date(timeStr).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const navigateMonth = (direction: 'prev' | 'next') => {
    if (direction === 'prev') {
      if (currentMonth === 1) {
        setCurrentMonth(12);
        setCurrentYear(prev => prev - 1);
      } else {
        setCurrentMonth(prev => prev - 1);
      }
    } else {
      if (currentMonth === 12) {
        setCurrentMonth(1);
        setCurrentYear(prev => prev + 1);
      } else {
        setCurrentMonth(prev => prev + 1);
      }
    }
  };

  const navigateYear = (direction: 'prev' | 'next') => {
    setCurrentYear(prev => direction === 'prev' ? prev - 1 : prev + 1);
  };

  const goToToday = () => {
    const today = new Date();
    setCurrentMonth(today.getMonth() + 1);
    setCurrentYear(today.getFullYear());
  };

  // Generate calendar days for the month
  const generateCalendarDays = () => {
    if (!calendarData) return [];

    const daysInMonth = new Date(currentYear, currentMonth, 0).getDate();
    const firstDayOfMonth = new Date(currentYear, currentMonth - 1, 1).getDay();
    const days = [];

    // Add empty days for the beginning of the month
    for (let i = 0; i < firstDayOfMonth; i++) {
      days.push({ isEmpty: true });
    }

    for (let day = 1; day <= daysInMonth; day++) {
      const dateStr = `${currentYear}-${currentMonth.toString().padStart(2, '0')}-${day.toString().padStart(2, '0')}`;
      const dayData = calendarData.calendar[dateStr];
      const date = new Date(currentYear, currentMonth - 1, day);
      const isToday = date.toDateString() === new Date().toDateString();
      const isWeekend = date.getDay() === 0 || date.getDay() === 6;

      days.push({
        date: dateStr,
        day: day,
        dateObj: date,
        dayName: date.toLocaleDateString('en-US', { weekday: 'short' }),
        hasSessions: !!dayData,
        sessionCount: dayData?.results.length || 0,
        totalDuration: dayData?.totalDuration || 0,
        isToday,
        isWeekend,
        data: dayData
      });
    }

    return days;
  };

  const handleDayClick = (date: string, data: DayData | undefined) => {
    if (data) {
      setSelectedDay(date);
      setSelectedDayData(data);
    }
  };

  const handleGameChange = (gameId: string) => {
    setSelectedGame(gameId);
    // Update URL with the new gameId
    const params = new URLSearchParams(searchParams.toString());
    params.set('gameId', gameId);
    router.push(`/game-calendar?${params.toString()}`);
  };

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  if (loadingGames) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <span className="ml-2">Loading games...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card>
        <CardHeader className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <CardTitle className="text-3xl flex items-center gap-2">
              <CalendarDays className="h-8 w-8 text-primary" />
              Game Calendar
            </CardTitle>
            <CardDescription>
              Track your gaming activity for specific games
            </CardDescription>
          </div>

          <div className="flex items-center gap-3">
            <Link href="/">
              <Button variant="outline" size="sm">
                <Home className="h-4 w-4 mr-2" />
                Dashboard
              </Button>
            </Link>
            <Link href="/add-result">
              <Button size="sm">
                <Trophy className="h-4 w-4 mr-2" />
                Add Result
              </Button>
            </Link>
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          {/* Game Selection */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label className="flex items-center gap-2">
                <Gamepad2 className="h-4 w-4" />
                Select Game
              </Label>
              <Select
                value={selectedGame}
                onValueChange={handleGameChange}
                disabled={loading || games.length === 0}
              >
                <SelectTrigger className="h-12">
                  <SelectValue placeholder="Select a game">
                    {games.find(g => g.id.toString() === selectedGame)?.title || "Select a game"}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {games.length === 0 ? (
                    <SelectItem value="nogames" disabled>
                      No games found
                    </SelectItem>
                  ) : (
                    games.map((game) => (
                      <SelectItem key={game.id} value={game.id.toString()}>
                        {game.title}
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>
              {gameIdFromQuery && !games.find(g => g.id.toString() === gameIdFromQuery) && (
                <p className="text-sm text-amber-600 mt-1">
                  Game ID {gameIdFromQuery} not found. Showing first available game.
                </p>
              )}
            </div>

            {/* Year Navigation */}
            <div className="space-y-2">
              <Label>Year</Label>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => navigateYear('prev')}
                  disabled={loading}
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>

                <Input
                  type="number"
                  value={currentYear}
                  onChange={(e) => setCurrentYear(parseInt(e.target.value) || currentYear)}
                  className="w-24 text-center"
                  disabled={loading}
                />

                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => navigateYear('next')}
                  disabled={loading}
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>

            {/* Month Navigation */}
            <div className="space-y-2">
              <Label>Month</Label>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => navigateMonth('prev')}
                  disabled={loading}
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>

                <Select
                  value={currentMonth.toString()}
                  onValueChange={(value) => setCurrentMonth(parseInt(value))}
                  disabled={loading}
                >
                  <SelectTrigger className="w-32">
                    <SelectValue>{monthNames[currentMonth - 1]}</SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {monthNames.map((month, index) => (
                      <SelectItem key={index} value={(index + 1).toString()}>
                        {month}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => navigateMonth('next')}
                  disabled={loading}
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" size="sm" onClick={goToToday} disabled={loading}>
              Go to Today
            </Button>
            <Button variant="outline" size="sm" onClick={() => setViewMode('calendar')} disabled={loading}>
              <Calendar className="h-4 w-4 mr-2" />
              Calendar View
            </Button>
            <Button variant="outline" size="sm" onClick={() => setViewMode('stats')} disabled={loading}>
              <BarChart3 className="h-4 w-4 mr-2" />
              Statistics View
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Main Content */}
      {loading ? (
        <div className="flex items-center justify-center min-h-[400px]">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <span className="ml-2">Loading calendar data...</span>
        </div>
      ) : !selectedGame || games.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center min-h-[300px]">
            <Gamepad2 className="h-16 w-16 text-muted-foreground mb-4" />
            <h3 className="text-xl font-semibold mb-2">No Games Available</h3>
            <p className="text-muted-foreground text-center mb-4">
              Please add games first to view their activity calendar
            </p>
            <Link href="/add-game">
              <Button>
                Add Your First Game
              </Button>
            </Link>
          </CardContent>
        </Card>
      ) : calendarData ? (
        <Tabs value={viewMode} onValueChange={(v: string) => setViewMode(v as 'calendar' | 'stats')}>
          <TabsList className="grid w-full md:w-[400px] grid-cols-2">
            <TabsTrigger value="calendar" className="flex items-center gap-2">
              <Calendar className="h-4 w-4" />
              Calendar
            </TabsTrigger>
            <TabsTrigger value="stats" className="flex items-center gap-2">
              <BarChart3 className="h-4 w-4" />
              Statistics
            </TabsTrigger>
          </TabsList>

          {/* Calendar View */}
          <TabsContent value="calendar" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    {calendarData.game.title}
                    <Badge variant="outline">
                      {monthNames[currentMonth - 1]} {currentYear}
                    </Badge>
                  </div>
                  <div className="text-sm text-muted-foreground">
                    {calendarData.statistics.month.active_days} active days
                  </div>
                </CardTitle>
              </CardHeader>

              <CardContent>
                {/* Day Headers */}
                <div className="grid grid-cols-7 gap-1 mb-2">
                  {dayNames.map((day) => (
                    <div key={day} className="text-center font-semibold text-sm py-2">
                      {day}
                    </div>
                  ))}
                </div>

                {/* Calendar Grid */}
                <div className="grid grid-cols-7 gap-1">
                  {generateCalendarDays().map((day, index) => {
                    if (day.isEmpty) {
                      return (
                        <div key={`empty-${index}`} className="h-24 p-1 border rounded-lg bg-muted/20" />
                      );
                    }

                    // Calculate color intensity based on session duration
                    let bgColor = "bg-gray-50";
                    let borderColor = "border-gray-200";
                    let textColor = "text-gray-800";
                    let intensity = 0;

                    if (day.hasSessions) {
                      intensity = Math.min(day.totalDuration / 240, 1); // Scale based on 4 hours

                      if (intensity < 0.3) {
                        bgColor = "bg-blue-50";
                        borderColor = "border-blue-100";
                        textColor = "text-blue-800";
                      } else if (intensity < 0.6) {
                        bgColor = "bg-blue-200";
                        borderColor = "border-blue-300";
                        textColor = "text-blue-900";
                      } else {
                        bgColor = "bg-blue-500";
                        borderColor = "border-blue-600";
                        textColor = "text-white";
                      }
                    }

                    return (
                      <button
                        key={day.date}
                        className={`
                          h-24 p-1 flex flex-col items-start justify-start
                          ${bgColor} ${borderColor} ${textColor}
                          border rounded-lg hover:shadow-md transition-all
                          ${day.isToday ? 'ring-2 ring-primary ring-offset-1' : ''}
                          ${day.isWeekend ? 'opacity-90' : ''}
                          ${day.hasSessions ? 'cursor-pointer hover:scale-[1.02]' : 'cursor-default'}
                        `}
                        onClick={() => {
                          if (!day.date) return;
                          handleDayClick(day.date, day.data);
                        }}
                      >
                        <div className="flex items-center justify-between w-full">
                          <div className={`text-sm font-medium ${day.isWeekend ? 'text-red-600' : ''}`}>
                            {day.day}
                          </div>
                          {day.hasSessions && (
                            <Badge
                              variant="secondary"
                              className="h-5 w-5 p-0 text-[10px] flex items-center justify-center"
                            >
                              {day.sessionCount}
                            </Badge>
                          )}
                        </div>

                        {day.hasSessions && (
                          <div className="mt-1 text-xs space-y-1">
                            <div className="flex items-center gap-1">
                              <Clock className="h-3 w-3" />
                              {formatDuration(day.totalDuration)}
                            </div>
                            {day.sessionCount > 1 && (
                              <div className="text-xs opacity-80">
                                {day.sessionCount} sessions
                              </div>
                            )}
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Legend */}
                <div className="mt-6 pt-6 border-t">
                  <div className="flex items-center gap-4 text-sm">
                    <span className="font-medium">Legend:</span>
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 rounded bg-gray-100 border border-gray-300" />
                      <span>No activity</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 rounded bg-blue-100 border border-blue-300" />
                      <span>Light activity</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 rounded bg-blue-300 border border-blue-500" />
                      <span>Moderate activity</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 rounded bg-blue-500 border border-blue-700" />
                      <span>Heavy activity</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Statistics View */}
          <TabsContent value="stats">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Monthly Stats */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Calendar className="h-5 w-5" />
                    {monthNames[currentMonth - 1]} {currentYear} Statistics
                  </CardTitle>
                </CardHeader>

                <CardContent className="space-y-4">
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-muted-foreground">Total Sessions</span>
                      <span className="text-2xl font-bold">
                        {calendarData.statistics.month.total_sessions}
                      </span>
                    </div>
                    <Progress
                      value={Math.min(calendarData.statistics.month.total_sessions * 10, 100)}
                      className="h-2"
                    />

                    <div className="flex justify-between items-center">
                      <span className="text-muted-foreground">Active Days</span>
                      <span className="text-2xl font-bold">
                        {calendarData.statistics.month.active_days}
                      </span>
                    </div>
                    <Progress
                      value={(calendarData.statistics.month.active_days / 30) * 100}
                      className="h-2"
                    />

                    <div className="flex justify-between items-center">
                      <span className="text-muted-foreground">Average Session</span>
                      <span className="text-2xl font-bold">
                        {formatDuration(Math.round(calendarData.statistics.month.avg_duration_minutes))}
                      </span>
                    </div>
                    <Progress
                      value={Math.min(calendarData.statistics.month.avg_duration_minutes / 120 * 100, 100)}
                      className="h-2"
                    />

                    <div className="flex justify-between items-center">
                      <span className="text-muted-foreground">Total Playtime</span>
                      <span className="text-2xl font-bold">
                        {formatDuration(calendarData.statistics.month.total_duration_minutes)}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* All Time Stats */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Trophy className="h-5 w-5" />
                    All Time Statistics
                  </CardTitle>
                </CardHeader>

                <CardContent className="space-y-4">
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-muted-foreground">Total Sessions</span>
                      <span className="text-2xl font-bold">
                        {calendarData.statistics.all_time.total_sessions}
                      </span>
                    </div>
                    <Progress
                      value={Math.min(calendarData.statistics.all_time.total_sessions, 100)}
                      className="h-2"
                    />

                    <div className="flex justify-between items-center">
                      <span className="text-muted-foreground">Total Playtime</span>
                      <span className="text-2xl font-bold">
                        {formatDuration(calendarData.statistics.all_time.total_duration_minutes)}
                      </span>
                    </div>
                    <Progress
                      value={Math.min(calendarData.statistics.all_time.total_duration_minutes / 10000 * 100, 100)}
                      className="h-2"
                    />

                    <div className="flex justify-between items-center">
                      <span className="text-muted-foreground">Daily Average (This Month)</span>
                      <span className="text-2xl font-bold">
                        {calendarData.statistics.month.active_days > 0
                          ? formatDuration(
                            Math.round(
                              calendarData.statistics.month.total_duration_minutes /
                              calendarData.statistics.month.active_days
                            )
                          )
                          : '0m'
                        }
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      ) : (
        <Card>
          <CardContent className="flex flex-col items-center justify-center min-h-[300px]">
            <CalendarDays className="h-16 w-16 text-muted-foreground mb-4" />
            <h3 className="text-xl font-semibold mb-2">No Activity Data</h3>
            <p className="text-muted-foreground text-center">
              No gaming sessions found for {monthNames[currentMonth - 1]} {currentYear}
            </p>
          </CardContent>
        </Card>
      )}

      {/* Day Details Dialog */}
      <Dialog open={!!selectedDay} onOpenChange={(open) => !open && setSelectedDay(null)}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          {selectedDay && selectedDayData && (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  <Calendar className="h-5 w-5" />
                  {new Date(selectedDay).toLocaleDateString('en-US', {
                    weekday: 'long',
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                  })}
                </DialogTitle>
              </DialogHeader>

              <div className="space-y-4">
                <div className="flex items-center justify-between p-3 bg-primary/5 rounded-lg">
                  <div className="flex items-center gap-2">
                    <Gamepad2 className="h-4 w-4" />
                    <span className="font-semibold">
                      {calendarData?.game.title}
                    </span>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-sm">
                      <span className="text-muted-foreground">Sessions:</span>
                      <span className="font-semibold ml-2">{selectedDayData.results.length}</span>
                    </div>
                    <div className="text-sm">
                      <span className="text-muted-foreground">Total:</span>
                      <span className="font-semibold ml-2">
                        {formatDuration(selectedDayData.totalDuration)}
                      </span>
                    </div>
                  </div>
                </div>

                {selectedDayData.results.map((session, idx) => (
                  <Card key={session.id} className="border-l-4 border-l-blue-500 hover:shadow-md transition-shadow cursor-pointer"
                    onClick={() => router.push(`/results/${session.id}`)}>
                    <CardContent className="p-4">
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <Badge variant="outline">
                            Session #{idx + 1}
                          </Badge>
                          <span className="text-sm font-medium">
                            {formatDuration(session.duration)}
                          </span>
                        </div>

                        <div className="bg-muted/30 p-3 rounded">
                          <p className="text-sm">{session.result}</p>
                        </div>

                        <div className="grid grid-cols-2 gap-4 text-sm">
                          <div className="space-y-1">
                            <div className="flex items-center gap-2 text-muted-foreground">
                              <Clock className="h-3 w-3" />
                              <span>Start</span>
                            </div>
                            <div className="font-medium">
                              {formatTime(session.start_time)}
                            </div>
                          </div>

                          <div className="space-y-1">
                            <div className="flex items-center gap-2 text-muted-foreground">
                              <Clock className="h-3 w-3" />
                              <span>End</span>
                            </div>
                            <div className="font-medium">
                              {formatTime(session.end_time)}
                            </div>
                          </div>
                        </div>

                        <div className="pt-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-xs"
                            onClick={(e) => {
                              e.stopPropagation();
                              router.push(`/results/${session.id}`);
                            }}
                          >
                            View Details →
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

// Main component with Suspense
export default function GameCalendar() {
  return (
    <Suspense fallback={
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <span className="ml-2">Loading calendar...</span>
      </div>
    }>
      <GameCalendarContent />
    </Suspense>
  );
}