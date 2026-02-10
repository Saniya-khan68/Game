// app/games/[id]/page.tsx
"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Loader2, 
  Gamepad2, 
  Clock, 
  Trophy, 
  BarChart3,
  Calendar,
  TrendingUp,
  ArrowLeft,
  PlusCircle,
  CalendarDays,
  Target,
  Award,
  History,
  Zap
} from "lucide-react";
import { Progress } from "@/components/ui/progress";
import Link from "next/link";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

interface GameData {
  id: number;
  title: string;
  description: string;
  created_at: string;
}

interface Statistics {
  total_results: number;
  total_playtime_minutes: number;
  avg_session_duration: number;
  first_played: string | null;
  last_played: string | null;
  active_days: number;
}

interface RecentResult {
  id: number;
  result: string;
  start_time: string;
  end_time: string;
  duration: number;
  date: string;
}

interface MonthlyStat {
  month: string;
  session_count: number;
  total_duration: number;
  avg_duration: number;
}

interface BestSession {
  id: number;
  result: string;
  start_time: string;
  end_time: string;
  duration: number;
}

export default function GameResultPage() {
  const params = useParams();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [gameData, setGameData] = useState<{
    game: GameData;
    statistics: Statistics;
    recent_results: RecentResult[];
    monthly_stats: MonthlyStat[];
    best_session: BestSession | null;
  } | null>(null);

  useEffect(() => {
    if (params.id) {
      fetchGameData();
    }
  }, [params.id]);

  const fetchGameData = async () => {
    setLoading(true);
    setError("");
    
    try {
      const response = await fetch(`/api/games/${params.id}`);
      const data = await response.json();
      
      if (data.success) {
        setGameData(data.data);
      } else {
        setError(data.error || 'Game not found');
      }
    } catch (err) {
      setError('Failed to load game data. Please try again.');
      console.error('Error:', err);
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

  const formatDateTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString();
  };

  const getAchievements = () => {
    if (!gameData) return [];
    
    const achievements = [];
    
    if (gameData.statistics.total_results >= 50) {
      achievements.push({ title: 'Veteran Player', icon: <Trophy className="h-4 w-4" />, color: 'bg-yellow-500' });
    } else if (gameData.statistics.total_results >= 20) {
      achievements.push({ title: 'Regular Player', icon: <Award className="h-4 w-4" />, color: 'bg-blue-500' });
    } else if (gameData.statistics.total_results >= 10) {
      achievements.push({ title: 'Active Player', icon: <Zap className="h-4 w-4" />, color: 'bg-green-500' });
    }
    
    if (gameData.statistics.total_playtime_minutes >= 1000) {
      achievements.push({ title: 'Time Master', icon: <Clock className="h-4 w-4" />, color: 'bg-purple-500' });
    } else if (gameData.statistics.total_playtime_minutes >= 500) {
      achievements.push({ title: 'Time Enthusiast', icon: <Clock className="h-4 w-4" />, color: 'bg-indigo-500' });
    }
    
    if (gameData.statistics.active_days >= 30) {
      achievements.push({ title: 'Daily Player', icon: <CalendarDays className="h-4 w-4" />, color: 'bg-red-500' });
    } else if (gameData.statistics.active_days >= 15) {
      achievements.push({ title: 'Frequent Player', icon: <Calendar className="h-4 w-4" />, color: 'bg-orange-500' });
    }
    
    return achievements;
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-center min-h-[400px]">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <span className="ml-2">Loading game data...</span>
        </div>
      </div>
    );
  }

  if (error || !gameData) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Card>
          <CardContent className="flex flex-col items-center justify-center min-h-[300px]">
            <Gamepad2 className="h-16 w-16 text-muted-foreground mb-4" />
            <h3 className="text-xl font-semibold mb-2">{error || 'Game not found'}</h3>
            <div className="flex gap-4 mt-4">
              <Button variant="outline" onClick={() => router.back()}>
                <ArrowLeft className="h-4 w-4 mr-2" />
                Go Back
              </Button>
              <Button onClick={() => router.push('/')}>
                View All Games
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-4">
          <Button variant="outline" size="icon" onClick={() => router.back()}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-2">
              <Gamepad2 className="h-8 w-8 text-primary" />
              {gameData.game.title}
            </h1>
            <p className="text-muted-foreground">
              {gameData.game.description || "No description available"}
            </p>
          </div>
        </div>
        
        <div className="flex items-center gap-3">
          <Link href={`/add-result?game=${gameData.game.id}`}>
            <Button>
              <PlusCircle className="h-4 w-4 mr-2" />
              Add Result
            </Button>
          </Link>
          <Link href={`/game-calendar?gameId=${gameData.game.id}`}>
            <Button variant="outline">
              <CalendarDays className="h-4 w-4 mr-2" />
              View Calendar
            </Button>
          </Link>
        </div>
      </div>

      {/* Main Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <Card>
          <CardContent className="pt-6">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-muted-foreground">
                <Trophy className="h-4 w-4" />
                <span className="text-sm">Total Results</span>
              </div>
              <div className="text-3xl font-bold">
                {gameData.statistics.total_results}
              </div>
              <Progress 
                value={Math.min(gameData.statistics.total_results * 10, 100)} 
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
                <span className="text-sm">Total Playtime</span>
              </div>
              <div className="text-3xl font-bold">
                {formatDuration(gameData.statistics.total_playtime_minutes)}
              </div>
              <Progress 
                value={Math.min(gameData.statistics.total_playtime_minutes / 1000 * 100, 100)} 
                className="h-2"
              />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="pt-6">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-muted-foreground">
                <BarChart3 className="h-4 w-4" />
                <span className="text-sm">Avg Session</span>
              </div>
              <div className="text-3xl font-bold">
                {formatDuration(gameData.statistics.avg_session_duration)}
              </div>
              <Progress 
                value={Math.min(gameData.statistics.avg_session_duration / 120 * 100, 100)} 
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
                {gameData.statistics.active_days}
              </div>
              <Progress 
                value={Math.min((gameData.statistics.active_days / 30) * 100, 100)} 
                className="h-2"
              />
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Recent Results */}
        <div className="lg:col-span-2 space-y-6">
          {/* Recent Results Table */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <History className="h-5 w-5" />
                Recent Results
              </CardTitle>
              <CardDescription>
                Latest gaming sessions for {gameData.game.title}
              </CardDescription>
            </CardHeader>
            
            <CardContent>
              {gameData.recent_results.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  No results recorded yet. Add your first result!
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Date</TableHead>
                        <TableHead>Result</TableHead>
                        <TableHead>Duration</TableHead>
                        <TableHead>Time</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {gameData.recent_results.map((result) => (
                        <TableRow key={result.id} className="cursor-pointer hover:bg-muted/50" onClick={() => router.push(`/results/${result.id}`)}>
                          <TableCell className="font-medium">
                            {formatDate(result.date)}
                          </TableCell>
                          <TableCell className="max-w-[200px] truncate">
                            {result.result}
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline">
                              {formatDuration(result.duration)}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-muted-foreground">
                            {new Date(result.start_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
              
              {gameData.recent_results.length > 0 && (
                <div className="mt-4 flex justify-end">
                  <Button variant="outline" onClick={() => router.push(`/game-calendar?gameId=${gameData.game.id}`)}>
                    View All Results
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Monthly Statistics */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5" />
                Monthly Activity
              </CardTitle>
              <CardDescription>
                Last 6 months of gaming activity
              </CardDescription>
            </CardHeader>
            
            <CardContent>
              {gameData.monthly_stats.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  No monthly data available
                </div>
              ) : (
                <div className="space-y-4">
                  {gameData.monthly_stats.map((month) => (
                    <div key={month.month} className="space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="font-medium">
                          {new Date(month.month + '-01').toLocaleDateString('en-US', { year: 'numeric', month: 'long' })}
                        </div>
                        <div className="flex items-center gap-4">
                          <Badge variant="secondary">
                            {month.session_count} sessions
                          </Badge>
                          <span className="text-sm font-medium">
                            {formatDuration(month.total_duration)}
                          </span>
                        </div>
                      </div>
                      <Progress 
                        value={Math.min((month.total_duration / 1000) * 100, 100)} 
                        className="h-2"
                      />
                      <div className="text-xs text-muted-foreground flex justify-between">
                        <span>Avg: {formatDuration(month.avg_duration)} per session</span>
                        <span>{Math.round(month.total_duration / 60)} hours total</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right Column - Info and Achievements */}
        <div className="space-y-6">
          {/* Game Info */}
          <Card>
            <CardHeader>
              <CardTitle>Game Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <div className="text-sm text-muted-foreground">Added On</div>
                <div className="font-medium">
                  {formatDateTime(gameData.game.created_at)}
                </div>
              </div>
              
              <div className="space-y-2">
                <div className="text-sm text-muted-foreground">First Played</div>
                <div className="font-medium">
                  {gameData.statistics.first_played 
                    ? formatDateTime(gameData.statistics.first_played)
                    : 'Never played'
                  }
                </div>
              </div>
              
              <div className="space-y-2">
                <div className="text-sm text-muted-foreground">Last Played</div>
                <div className="font-medium">
                  {gameData.statistics.last_played 
                    ? formatDateTime(gameData.statistics.last_played)
                    : 'Never played'
                  }
                </div>
              </div>
              
              <div className="space-y-2">
                <div className="text-sm text-muted-foreground">Average Play Frequency</div>
                <div className="font-medium">
                  {gameData.statistics.active_days > 0
                    ? `Every ${Math.round(30 / gameData.statistics.active_days)} days`
                    : 'Not enough data'
                  }
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Best Session */}
          {gameData.best_session && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Award className="h-5 w-5 text-yellow-500" />
                  Best Session
                </CardTitle>
                <CardDescription>
                  Longest gaming session recorded
                </CardDescription>
              </CardHeader>
              
              <CardContent className="space-y-4">
                <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                  <div className="text-lg font-bold text-yellow-800">
                    {formatDuration(gameData.best_session.duration)}
                  </div>
                  <p className="text-sm text-yellow-700 mt-1">
                    {gameData.best_session.result}
                  </p>
                </div>
                
                <div className="text-sm space-y-2">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Date:</span>
                    <span className="font-medium">
                      {formatDate(gameData.best_session.start_time)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Started:</span>
                    <span className="font-medium">
                      {new Date(gameData.best_session.start_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Ended:</span>
                    <span className="font-medium">
                      {new Date(gameData.best_session.end_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Achievements */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="h-5 w-5" />
                Achievements
              </CardTitle>
            </CardHeader>
            
            <CardContent>
              {getAchievements().length === 0 ? (
                <div className="text-center py-4 text-muted-foreground">
                  Keep playing to unlock achievements!
                </div>
              ) : (
                <div className="space-y-3">
                  {getAchievements().map((achievement, index) => (
                    <div key={index} className="flex items-center gap-3 p-3 bg-muted/30 rounded-lg">
                      <div className={`p-2 rounded-lg ${achievement.color} text-white`}>
                        {achievement.icon}
                      </div>
                      <div>
                        <div className="font-semibold">{achievement.title}</div>
                        <div className="text-xs text-muted-foreground">
                          Earned through consistent gameplay
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
              
              <div className="mt-4 pt-4 border-t">
                <div className="text-sm text-muted-foreground mb-2">Next Achievement</div>
                {gameData.statistics.total_results < 10 ? (
                  <div className="text-sm">
                    Play <Badge variant="outline">10</Badge> more times to unlock "Active Player"
                  </div>
                ) : gameData.statistics.total_results < 20 ? (
                  <div className="text-sm">
                    Play <Badge variant="outline">20</Badge> more times to unlock "Regular Player"
                  </div>
                ) : gameData.statistics.total_results < 50 ? (
                  <div className="text-sm">
                    Play <Badge variant="outline">50</Badge> more times to unlock "Veteran Player"
                  </div>
                ) : (
                  <div className="text-sm text-green-600">
                    All achievements unlocked! 🎉
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}