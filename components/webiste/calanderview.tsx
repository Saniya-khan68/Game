// components/calendar-view.tsx
"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Loader2, Calendar, ChevronLeft, ChevronRight, Trophy, Clock, Gamepad2, BarChart3 } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";

interface Result {
  id: number;
  game_title: string;
  game_id: number;
  result: string;
  start_time: string;
  end_time: string;
  duration: number;
}

interface DayData {
  count: number;
  results: Result[];
  info: string[];
}

interface CalendarData {
  year: number;
  calendar: Record<string, DayData>;
  statistics: {
    total_results: number;
    games_played: number;
    avg_duration_minutes: number;
    first_result_date: string;
    last_result_date: string;
  };
}

interface CalendarDay {
  date: string;
  day: number;
  month: number;
  isToday: boolean;
  hasResults: boolean;
  resultCount: number;
  data?: DayData;
}

export default function CalendarView() {
  const [currentYear, setCurrentYear] = useState(new Date().getFullYear());
  const [calendarData, setCalendarData] = useState<CalendarData | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [selectedDayData, setSelectedDayData] = useState<DayData | null>(null);
  const [viewMode, setViewMode] = useState<'calendar' | 'stats'>('calendar');

  // Fetch calendar data
  useEffect(() => {
    fetchCalendarData();
  }, [currentYear]);

  const fetchCalendarData = async () => {
    setLoading(true);
    try {
      const response = await fetch(`/api/results/calendar?year=${currentYear}`);
      const data = await response.json();
      
      if (data.success) {
        setCalendarData(data.data);
      } else {
        console.error('Error:', data.error);
      }
    } catch (error) {
      console.error('Failed to fetch calendar data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDateClick = (date: string) => {
    if (calendarData?.calendar[date]) {
      setSelectedDate(date);
      setSelectedDayData(calendarData.calendar[date]);
    }
  };

  const formatDuration = (minutes: number) => {
    if (minutes < 60) return `${minutes}m`;
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
  };

  const formatTime = (dateTime: string) => {
    return new Date(dateTime).toLocaleTimeString([], { 
      hour: '2-digit' as const, 
      minute: '2-digit' as const 
    });
  };

  // Generate calendar days
  const generateCalendarDays = (): CalendarDay[] => {
    if (!calendarData) return [];
    
    const days: CalendarDay[] = [];
    const year = currentYear;
    
    // Create array for all days of the year
    const startDate = new Date(year, 0, 1);
    const endDate = new Date(year, 11, 31);
    
    const currentDate = new Date(startDate);
    
    while (currentDate <= endDate) {
      const dateStr = currentDate.toISOString().split('T')[0];
      const dayData = calendarData.calendar[dateStr];
      
      days.push({
        date: dateStr,
        day: currentDate.getDate(),
        month: currentDate.getMonth(),
        isToday: dateStr === new Date().toISOString().split('T')[0],
        hasResults: !!dayData,
        resultCount: dayData?.count || 0,
        data: dayData
      });
      
      currentDate.setDate(currentDate.getDate() + 1);
    }
    
    return days;
  };

  // Group days by month
  const groupDaysByMonth = () => {
    const days = generateCalendarDays();
    const months: Record<number, CalendarDay[]> = {};
    
    days.forEach(day => {
      if (!months[day.month]) {
        months[day.month] = [];
      }
      months[day.month].push(day);
    });
    
    return months;
  };

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <span className="ml-2">Loading calendar data...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="text-3xl flex items-center gap-2">
              <Calendar className="h-8 w-8 text-primary" />
              Gaming Calendar {currentYear}
            </CardTitle>
            <CardDescription>
              Track your gaming results throughout the year
            </CardDescription>
          </div>
          
          <div className="flex items-center gap-4">
            <Button
              variant="outline"
              size="icon"
              onClick={() => setCurrentYear(prev => prev - 1)}
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            
            <span className="text-xl font-bold min-w-[100px] text-center">
              {currentYear}
            </span>
            
            <Button
              variant="outline"
              size="icon"
              onClick={() => setCurrentYear(prev => prev + 1)}
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </CardHeader>
        
        <CardContent>
          <Tabs value={viewMode} onValueChange={(v) => setViewMode(v as 'calendar' | 'stats')}>
            <TabsList className="grid w-full md:w-[400px] grid-cols-2">
              <TabsTrigger value="calendar" className="flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                Calendar View
              </TabsTrigger>
              <TabsTrigger value="stats" className="flex items-center gap-2">
                <BarChart3 className="h-4 w-4" />
                Statistics
              </TabsTrigger>
            </TabsList>
            
            <TabsContent value="calendar" className="space-y-6">
              {/* Legend */}
              <div className="flex flex-wrap gap-4 p-4 bg-muted/50 rounded-lg">
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded bg-green-100 border border-green-300" />
                  <span className="text-sm">No Results</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded bg-blue-100 border border-blue-300" />
                  <span className="text-sm">1-2 Results</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded bg-blue-300 border border-blue-500" />
                  <span className="text-sm">3-5 Results</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded bg-blue-500 border border-blue-700" />
                  <span className="text-sm text-white">6+ Results</span>
                </div>
              </div>

              {/* Calendar Grid */}
              <div className="space-y-8">
                {Object.entries(groupDaysByMonth()).map(([monthIndex, days]) => (
                  <div key={monthIndex} className="space-y-4">
                    <h3 className="text-xl font-bold sticky top-0 bg-background py-2">
                      {monthNames[parseInt(monthIndex)]}
                    </h3>
                    
                    <div className="grid grid-cols-7 md:grid-cols-14 lg:grid-cols-31 gap-1">
                      {days.map((day, index) => {
                        // Get color based on result count
                        let bgColor = "bg-green-50 hover:bg-green-100";
                        let borderColor = "border-green-200";
                        let textColor = "text-green-800";
                        
                        if (day.hasResults) {
                          if (day.resultCount <= 2) {
                            bgColor = "bg-blue-50 hover:bg-blue-100";
                            borderColor = "border-blue-200";
                            textColor = "text-blue-800";
                          } else if (day.resultCount <= 5) {
                            bgColor = "bg-blue-100 hover:bg-blue-200";
                            borderColor = "border-blue-300";
                            textColor = "text-blue-900";
                          } else {
                            bgColor = "bg-blue-500 hover:bg-blue-600";
                            borderColor = "border-blue-600";
                            textColor = "text-white";
                          }
                        }
                        
                        return (
                          <Dialog key={`${day.date}-${index}`}>
                            <DialogTrigger asChild>
                              <Button
                                variant="outline"
                                className={`
                                  h-12 p-1 flex flex-col items-center justify-center
                                  ${bgColor} ${borderColor} ${textColor}
                                  border ${day.isToday ? 'ring-2 ring-primary ring-offset-1' : ''}
                                  transition-all hover:scale-105 cursor-pointer
                                `}
                                onClick={() => handleDateClick(day.date)}
                              >
                                <div className="text-xs font-semibold">
                                  {day.day}
                                </div>
                                {day.hasResults && (
                                  <Badge 
                                    variant="secondary" 
                                    className="h-5 w-5 p-0 text-[10px] flex items-center justify-center mt-1"
                                  >
                                    {day.resultCount}
                                  </Badge>
                                )}
                              </Button>
                            </DialogTrigger>
                            
                            {day.data && (
                              <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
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
                                  <div className="flex items-center gap-2">
                                    <Trophy className="h-4 w-4 text-amber-500" />
                                    <span className="font-semibold">
                                      {day.data.count} result{day.data.count > 1 ? 's' : ''} recorded
                                    </span>
                                  </div>
                                  
                                  {day.data.results.map((result, idx) => (
                                    <Card key={result.id} className="border-l-4 border-l-primary">
                                      <CardContent className="p-4">
                                        <div className="space-y-3">
                                          <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-2">
                                              <Gamepad2 className="h-4 w-4 text-muted-foreground" />
                                              <span className="font-semibold">{result.game_title}</span>
                                            </div>
                                            <Badge variant="outline">
                                              #{idx + 1}
                                            </Badge>
                                          </div>
                                          
                                          <div className="bg-muted/50 p-3 rounded-lg">
                                            <p className="text-sm">{result.result}</p>
                                          </div>
                                          
                                          <div className="grid grid-cols-2 gap-4 text-sm">
                                            <div className="space-y-1">
                                              <div className="flex items-center gap-2 text-muted-foreground">
                                                <Clock className="h-3 w-3" />
                                                <span>Start</span>
                                              </div>
                                              <div className="font-medium">
                                                {formatTime(result.start_time)}
                                              </div>
                                            </div>
                                            
                                            <div className="space-y-1">
                                              <div className="flex items-center gap-2 text-muted-foreground">
                                                <Clock className="h-3 w-3" />
                                                <span>End</span>
                                              </div>
                                              <div className="font-medium">
                                                {formatTime(result.end_time)}
                                              </div>
                                            </div>
                                          </div>
                                          
                                          <div className="pt-2 border-t">
                                            <div className="flex justify-between items-center">
                                              <span className="text-sm text-muted-foreground">Duration:</span>
                                              <span className="font-semibold">
                                                {formatDuration(result.duration)}
                                              </span>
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
                ))}
              </div>
            </TabsContent>
            
            <TabsContent value="stats">
              {calendarData?.statistics && (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    <Card>
                      <CardContent className="pt-6">
                        <div className="space-y-2">
                          <div className="flex items-center gap-2 text-muted-foreground">
                            <Trophy className="h-4 w-4" />
                            <span className="text-sm">Total Results</span>
                          </div>
                          <div className="text-3xl font-bold">
                            {calendarData.statistics.total_results}
                          </div>
                          <Progress 
                            value={Math.min(calendarData.statistics.total_results, 100)} 
                            className="h-2"
                          />
                        </div>
                      </CardContent>
                    </Card>
                    
                    <Card>
                      <CardContent className="pt-6">
                        <div className="space-y-2">
                          <div className="flex items-center gap-2 text-muted-foreground">
                            <Gamepad2 className="h-4 w-4" />
                            <span className="text-sm">Games Played</span>
                          </div>
                          <div className="text-3xl font-bold">
                            {calendarData.statistics.games_played}
                          </div>
                          <Progress 
                            value={Math.min(calendarData.statistics.games_played * 20, 100)} 
                            className="h-2"
                          />
                        </div>
                      </CardContent>
                    </Card>
                    
                    <Card>
                      <CardContent className="pt-6">
                        <div className="space-y-2">
                          <div className="flex items-center gap-2 text-muted-foreground">
                            <Clock className="h-4 w-4" />
                            <span className="text-sm">Avg Duration</span>
                          </div>
                          <div className="text-3xl font-bold">
                            {formatDuration(Math.round(calendarData.statistics.avg_duration_minutes || 0))}
                          </div>
                          <Progress 
                            value={Math.min((calendarData.statistics.avg_duration_minutes || 0) / 120 * 100, 100)} 
                            className="h-2"
                          />
                        </div>
                      </CardContent>
                    </Card>
                    
                    <Card>
                      <CardContent className="pt-6">
                        <div className="space-y-2">
                          <div className="flex items-center gap-2 text-muted-foreground">
                            <Calendar className="h-4 w-4" />
                            <span className="text-sm">Active Days</span>
                          </div>
                          <div className="text-3xl font-bold">
                            {Object.keys(calendarData.calendar).length}
                          </div>
                          <Progress 
                            value={(Object.keys(calendarData.calendar).length / 365 * 100)} 
                            className="h-2"
                          />
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                  
                  <Card>
                    <CardHeader>
                      <CardTitle>Year Overview</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <h4 className="font-semibold mb-2">First Result</h4>
                          <p className="text-muted-foreground">
                            {calendarData.statistics.first_result_date 
                              ? new Date(calendarData.statistics.first_result_date).toLocaleDateString('en-US', {
                                  weekday: 'long',
                                  year: 'numeric',
                                  month: 'long',
                                  day: 'numeric'
                                })
                              : 'No results yet'
                            }
                          </p>
                        </div>
                        
                        <div>
                          <h4 className="font-semibold mb-2">Last Result</h4>
                          <p className="text-muted-foreground">
                            {calendarData.statistics.last_result_date 
                              ? new Date(calendarData.statistics.last_result_date).toLocaleDateString('en-US', {
                                  weekday: 'long',
                                  year: 'numeric',
                                  month: 'long',
                                  day: 'numeric'
                                })
                              : 'No results yet'
                            }
                          </p>
                        </div>
                      </div>
                      
                      <div>
                        <h4 className="font-semibold mb-2">Daily Average</h4>
                        <div className="flex items-center gap-4">
                          <div className="text-2xl font-bold">
                            {(calendarData.statistics.total_results / 365).toFixed(1)}
                          </div>
                          <span className="text-muted-foreground">
                            results per day (based on 365 days)
                          </span>
                        </div>
                      </div>
                      
                      <div>
                        <h4 className="font-semibold mb-2">Activity Heatmap</h4>
                        <div className="h-8 bg-gradient-to-r from-green-100 via-blue-100 to-blue-500 rounded-lg" />
                        <div className="flex justify-between text-sm text-muted-foreground mt-1">
                          <span>Low Activity</span>
                          <span>High Activity</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              )}
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}