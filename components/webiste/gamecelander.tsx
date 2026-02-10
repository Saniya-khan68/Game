// components/game-calendar.tsx
"use client";

import { useState, useEffect } from "react";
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
  Target
} from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface Game {
  id: number;
  title: string;
}

interface GameSession {
  id: number;
  result: string;
  start_time: string;
  end_time: string;
  start_time_only: string;
  end_time_only: string;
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

export default function GameCalendar() {
  const [games, setGames] = useState<Game[]>([]);
  const [selectedGame, setSelectedGame] = useState<string>("");
  const [currentMonth, setCurrentMonth] = useState(new Date().getMonth() + 1);
  const [currentYear, setCurrentYear] = useState(new Date().getFullYear());
  const [calendarData, setCalendarData] = useState<GameCalendarData | null>(null);
  const [loading, setLoading] = useState(false);
  const [loadingGames, setLoadingGames] = useState(true);
  const [selectedDay, setSelectedDay] = useState<string | null>(null);

  // Fetch games list
  useEffect(() => {
    fetchGames();
  }, []);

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
        setSelectedGame(data.data[0].id.toString());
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
    if (minutes < 60) return `${minutes}m`;
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
  };

  const formatTime = (timeStr: string) => {
    return timeStr.slice(0, 5); // HH:MM format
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

  // Generate calendar days for the month
  const generateCalendarDays = () => {
    if (!calendarData) return [];

    const daysInMonth = new Date(currentYear, currentMonth, 0).getDate();
    const days = [];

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

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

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
      {/* Game Selection and Navigation */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Gamepad2 className="h-6 w-6 text-primary" />
            Game Activity Calendar
          </CardTitle>
          <CardDescription>
            Select a game to view its monthly activity calendar
          </CardDescription>
        </CardHeader>
        
        <CardContent className="space-y-4">
          {/* Game Selection */}
          <div className="flex flex-col md:flex-row gap-4 items-start md:items-center">
            <div className="flex-1">
              <Label>Select Game</Label>
              <Select
                value={selectedGame}
                onValueChange={setSelectedGame}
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
            </div>

            {/* Year Navigation */}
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

            {/* Month Navigation */}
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

          {/* Current Selection Display */}
          {selectedGame && (
            <div className="p-4 bg-primary/5 rounded-lg">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-lg">
                    {games.find(g => g.id.toString() === selectedGame)?.title}
                  </h3>
                  <p className="text-muted-foreground">
                    {monthNames[currentMonth - 1]} {currentYear}
                  </p>
                </div>
                <Button
                  variant="outline"
                  onClick={() => {
                    setCurrentMonth(new Date().getMonth() + 1);
                    setCurrentYear(new Date().getFullYear());
                  }}
                >
                  Go to Current Month
                </Button>
              </div>
            </div>
          )}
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
          </CardContent>
        </Card>
      ) : calendarData ? (
        <Tabs defaultValue="calendar" className="space-y-6">
          <TabsList className="grid w-full md:w-[400px] grid-cols-2">
            <TabsTrigger value="calendar" className="flex items-center gap-2">
              <CalendarDays className="h-4 w-4" />
              Calendar View
            </TabsTrigger>
            <TabsTrigger value="stats" className="flex items-center gap-2">
              <BarChart3 className="h-4 w-4" />
              Statistics
            </TabsTrigger>
          </TabsList>

          {/* Calendar View */}
          <TabsContent value="calendar">
            <Card>
              <CardHeader>
                <CardTitle>Monthly Activity</CardTitle>
                <CardDescription>
                  Click on any day to view session details
                </CardDescription>
              </CardHeader>
              
              <CardContent>
                {/* Calendar Grid */}
                <div className="space-y-4">
                  {/* Day Headers */}
                  <div className="grid grid-cols-7 gap-1 mb-2">
                    {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
                      <div key={day} className="text-center font-semibold text-sm py-2">
                        {day}
                      </div>
                    ))}
                  </div>

                  {/* Calendar Days */}
                  <div className="grid grid-cols-7 gap-1">
                    {generateCalendarDays().map((day) => {
                      // Calculate color intensity based on session duration
                      let bgColor = "bg-gray-50";
                      let borderColor = "border-gray-200";
                      let textColor = "text-gray-800";
                      let intensity = 0;
                      
                      if (day.hasSessions) {
                        // Scale intensity based on duration (0-4 hours = light to dark blue)
                        intensity = Math.min(day.totalDuration / 240, 1); // 240 minutes = 4 hours
                        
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
                        <Dialog key={day.date}>
                          <DialogTrigger asChild>
                            <Button
                              variant="outline"
                              className={`
                                h-20 p-1 flex flex-col items-center justify-start
                                ${bgColor} ${borderColor} ${textColor}
                                border ${day.isToday ? 'ring-2 ring-primary ring-offset-1' : ''}
                                ${day.isWeekend ? 'opacity-90' : ''}
                                transition-all hover:scale-105 cursor-pointer
                              `}
                              onClick={() => setSelectedDay(day.date)}
                            >
                              <div className="flex items-center justify-between w-full px-1">
                                <div className={`text-xs font-semibold ${day.isWeekend ? 'text-red-600' : ''}`}>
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
                                <div className="mt-1 text-xs">
                                  <div className="flex items-center gap-1">
                                    <Clock className="h-3 w-3" />
                                    {formatDuration(day.totalDuration)}
                                  </div>
                                </div>
                              )}
                            </Button>
                          </DialogTrigger>
                          
                          {day.data && (
                            <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
                              <DialogHeader>
                                <DialogTitle className="flex items-center gap-2">
                                  <Calendar className="h-5 w-5" />
                                  {new Date(day.date).toLocaleDateString('en-US', {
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
                                    <span className="font-semibold">{calendarData.game.title}</span>
                                  </div>
                                  <div className="flex items-center gap-4">
                                    <div className="text-sm">
                                      <span className="text-muted-foreground">Sessions:</span>
                                      <span className="font-semibold ml-2">{day.sessionCount}</span>
                                    </div>
                                    <div className="text-sm">
                                      <span className="text-muted-foreground">Total:</span>
                                      <span className="font-semibold ml-2">
                                        {formatDuration(day.totalDuration)}
                                      </span>
                                    </div>
                                  </div>
                                </div>
                                
                                {day.data.results.map((session, idx) => (
                                  <Card key={session.id} className="border-l-4 border-l-blue-500">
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
                                              {formatTime(session.start_time_only)}
                                            </div>
                                          </div>
                                          
                                          <div className="space-y-1">
                                            <div className="flex items-center gap-2 text-muted-foreground">
                                              <Clock className="h-3 w-3" />
                                              <span>End</span>
                                            </div>
                                            <div className="font-medium">
                                              {formatTime(session.end_time_only)}
                                            </div>
                                          </div>
                                        </div>
                                      </div>
                                    </CardContent>
                                  </Card>
                                ))}
                              </div>
                            </DialogContent>
                          )}
                        </Dialog>
                      );
                    })}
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
                  
                  <div className="pt-4 border-t space-y-2">
                    <div className="text-sm text-muted-foreground">First Session</div>
                    <div className="font-medium">
                      {calendarData.statistics.month.first_session 
                        ? new Date(calendarData.statistics.month.first_session).toLocaleDateString()
                        : 'No sessions'
                      }
                    </div>
                    
                    <div className="text-sm text-muted-foreground">Last Session</div>
                    <div className="font-medium">
                      {calendarData.statistics.month.last_session 
                        ? new Date(calendarData.statistics.month.last_session).toLocaleDateString()
                        : 'No sessions'
                      }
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
                  
                  <div className="pt-4 border-t space-y-2">
                    <div className="text-sm text-muted-foreground">First Session Ever</div>
                    <div className="font-medium">
                      {calendarData.statistics.all_time.first_session 
                        ? new Date(calendarData.statistics.all_time.first_session).toLocaleDateString()
                        : 'No sessions'
                      }
                    </div>
                    
                    <div className="text-sm text-muted-foreground">Last Session Ever</div>
                    <div className="font-medium">
                      {calendarData.statistics.all_time.last_session 
                        ? new Date(calendarData.statistics.all_time.last_session).toLocaleDateString()
                        : 'No sessions'
                      }
                    </div>
                  </div>
                  
                  {/* Achievement Badges */}
                  <div className="pt-4 border-t">
                    <h4 className="font-semibold mb-3">Achievements</h4>
                    <div className="flex flex-wrap gap-2">
                      {calendarData.statistics.month.active_days >= 20 && (
                        <Badge className="bg-green-500">
                          <Target className="h-3 w-3 mr-1" />
                          Dedicated Player
                        </Badge>
                      )}
                      {calendarData.statistics.month.total_duration_minutes >= 1000 && (
                        <Badge className="bg-blue-500">
                          <Clock className="h-3 w-3 mr-1" />
                          Time Master
                        </Badge>
                      )}
                      {calendarData.statistics.all_time.total_sessions >= 50 && (
                        <Badge className="bg-purple-500">
                          <Trophy className="h-3 w-3 mr-1" />
                          Veteran
                        </Badge>
                      )}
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
    </div>
  );
}