// app/page.tsx
"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Gamepad2, 
  Trophy, 
  Clock, 
  BarChart3,
  ArrowUpRight,
  ArrowDownRight,
  PlusCircle,
  CalendarDays,
  Award,
  Zap,
  Loader2
} from "lucide-react";
import Link from "next/link";
import { Progress } from "@/components/ui/progress";

interface Game {
  id: number;
  title: string;
  description: string;
  total_results: number;
  total_playtime_minutes: number;
  last_played: string | null;
}

interface Result {
  id: number;
  game_id: number;
  game_title: string;
  result: string;
  start_time: string;
  end_time: string;
  duration: number;
}

export default function DashboardPage() {
  const [games, setGames] = useState<Game[]>([]);
  const [recentResults, setRecentResults] = useState<Result[]>([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalGames: 0,
    totalResults: 0,
    totalPlaytime: 0,
    thisWeekResults: 0,
    lastWeekResults: 0,
  });

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      // Fetch games with stats
      const gamesResponse = await fetch('/api/games/with-stats');
      const gamesData = await gamesResponse.json();
      
      if (gamesData.success) {
        setGames(gamesData.data);
        
        // Calculate total stats
        const totalGames = gamesData.data.length;
        const totalResults = gamesData.data.reduce((sum: number, game: Game) => sum + (game.total_results || 0), 0);
        const totalPlaytime = gamesData.data.reduce((sum: number, game: Game) => sum + (game.total_playtime_minutes || 0), 0);
        
        setStats({
          totalGames,
          totalResults,
          totalPlaytime,
          thisWeekResults: 0, // You'll need to implement this
          lastWeekResults: 0, // You'll need to implement this
        });
      }

      // Fetch recent results
      const resultsResponse = await fetch('/api/results?limit=5');
      const resultsData = await resultsResponse.json();
      
      if (resultsData.success) {
        setRecentResults(resultsData.data);
      }

    } catch (error) {
      console.error('Error fetching dashboard data:', error);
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

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / (1000 * 60));
    
    if (diffMins < 60) return `${diffMins} minutes ago`;
    if (diffMins < 1440) return `${Math.floor(diffMins / 60)} hours ago`;
    return `${Math.floor(diffMins / 1440)} days ago`;
  };

  const getTopGames = () => {
    return games
      .sort((a, b) => (b.total_results || 0) - (a.total_results || 0))
      .slice(0, 5);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <span className="ml-2">Loading dashboard data...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <Card className="border-primary/20 bg-gradient-to-r from-primary/5 to-primary/10">
        <CardContent className="pt-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold">GameTracker Dashboard 🎮</h1>
              <p className="text-muted-foreground">
                Track and manage your gaming statistics
              </p>
            </div>
            <div className="flex items-center gap-3">
              <Badge variant="outline" className="text-sm">
                <CalendarDays className="h-3 w-3 mr-1" />
                {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
              </Badge>
              <Link href="/admin/add-result">
                <Button size="sm">
                  <PlusCircle className="h-4 w-4 mr-2" />
                  Add Result
                </Button>
              </Link>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Stats Grid - Real Data */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Games</CardTitle>
            <Gamepad2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalGames}</div>
            <p className="text-xs text-muted-foreground">
              {games.filter(g => g.total_results > 0).length} with results
            </p>
            <Progress 
              value={games.length > 0 ? (games.filter(g => g.total_results > 0).length / games.length) * 100 : 0} 
              className="h-2 mt-2" 
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Results</CardTitle>
            <Trophy className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalResults}</div>
            <div className="flex items-center text-xs">
              {stats.totalResults > 0 ? (
                <>
                  <ArrowUpRight className="h-3 w-3 text-green-500 mr-1" />
                  <span className="text-green-500">Active</span>
                </>
              ) : (
                <>
                  <ArrowDownRight className="h-3 w-3 text-red-500 mr-1" />
                  <span className="text-red-500">No results</span>
                </>
              )}
              <span className="text-muted-foreground ml-1">total recorded</span>
            </div>
            <Progress 
              value={Math.min(stats.totalResults * 2, 100)} 
              className="h-2 mt-2" 
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Playtime</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatDuration(stats.totalPlaytime)}</div>
            <p className="text-xs text-muted-foreground">
              ≈ {Math.round(stats.totalPlaytime / 60)} hours
            </p>
            <Progress 
              value={Math.min((stats.totalPlaytime / 1000) * 100, 100)} 
              className="h-2 mt-2" 
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Avg per Game</CardTitle>
            <BarChart3 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {stats.totalGames > 0 
                ? Math.round(stats.totalResults / stats.totalGames) 
                : 0
              }
            </div>
            <p className="text-xs text-muted-foreground">
              results per game
            </p>
            <Progress 
              value={stats.totalGames > 0 
                ? Math.min((stats.totalResults / stats.totalGames) * 10, 100) 
                : 0
              } 
              className="h-2 mt-2" 
            />
          </CardContent>
        </Card>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Recent Results */}
        <div className="lg:col-span-2 space-y-6">
          {/* Recent Results */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Zap className="h-5 w-5" />
                Recent Results
              </CardTitle>
              <CardDescription>
                Latest gaming sessions recorded
              </CardDescription>
            </CardHeader>
            <CardContent>
              {recentResults.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  No results recorded yet. Add your first result!
                </div>
              ) : (
                <div className="space-y-4">
                  {recentResults.map((result) => (
                    <div key={result.id} className="flex items-start gap-4 p-3 rounded-lg border hover:bg-accent/50 transition-colors">
                      <div className="p-2 bg-primary/10 rounded-lg">
                        <Gamepad2 className="h-4 w-4 text-primary" />
                      </div>
                      <div className="flex-1 space-y-1">
                        <div className="flex items-center justify-between">
                          <p className="text-sm font-medium">{result.game_title}</p>
                          <span className="text-xs text-muted-foreground">
                            {formatTime(result.start_time)}
                          </span>
                        </div>
                        <p className="text-sm text-muted-foreground">{result.result}</p>
                        <div className="flex items-center gap-3 text-xs">
                          <span className="text-muted-foreground">
                            {new Date(result.start_time).toLocaleDateString()}
                          </span>
                          <Badge variant="outline" className="text-xs">
                            {formatDuration(result.duration)}
                          </Badge>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
              <div className="mt-4">
                <Link href="/admin/add-result">
                  <Button variant="outline" className="w-full">
                    <PlusCircle className="h-4 w-4 mr-2" />
                    Add New Result
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>

          {/* Games List */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Gamepad2 className="h-5 w-5" />
                All Games
              </CardTitle>
              <CardDescription>
                Your game library with statistics
              </CardDescription>
            </CardHeader>
            <CardContent>
              {games.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  No games added yet. Add your first game!
                </div>
              ) : (
                <div className="space-y-3">
                  {games.map((game) => (
                    <div key={game.id} className="flex items-center justify-between p-3 rounded-lg border hover:bg-accent/50 transition-colors">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-primary/10 rounded-lg">
                          <Gamepad2 className="h-4 w-4 text-primary" />
                        </div>
                        <div>
                          <Link href={`/games/${game.id}`} className="text-sm font-medium hover:text-primary">
                            {game.title}
                          </Link>
                          <p className="text-xs text-muted-foreground line-clamp-1">
                            {game.description || "No description"}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="text-right">
                          <div className="text-sm font-medium">{game.total_results || 0}</div>
                          <div className="text-xs text-muted-foreground">results</div>
                        </div>
                        <div className="text-right">
                          <div className="text-sm font-medium">{formatDuration(game.total_playtime_minutes || 0)}</div>
                          <div className="text-xs text-muted-foreground">playtime</div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
              <div className="mt-4">
                <Link href="/games">
                  <Button variant="outline" className="w-full">
                    View All Games
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Column - Top Games & Quick Actions */}
        <div className="space-y-6">
          {/* Top Games */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Award className="h-5 w-5" />
                Most Played Games
              </CardTitle>
              <CardDescription>
                By number of results
              </CardDescription>
            </CardHeader>
            <CardContent>
              {getTopGames().length === 0 ? (
                <div className="text-center py-4 text-muted-foreground">
                  No game data available
                </div>
              ) : (
                <div className="space-y-4">
                  {getTopGames().map((game, index) => (
                    <div key={game.id} className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <Badge variant="outline" className="h-6 w-6 p-0 flex items-center justify-center">
                          {index + 1}
                        </Badge>
                        <div>
                          <Link href={`/games/${game.id}`} className="text-sm font-medium hover:text-primary">
                            {game.title}
                          </Link>
                          <p className="text-xs text-muted-foreground">
                            {game.total_results || 0} results
                          </p>
                        </div>
                      </div>
                      <div className="text-sm font-medium">
                        {formatDuration(game.total_playtime_minutes || 0)}
                      </div>
                    </div>
                  ))}
                </div>
              )}
              <div className="mt-4">
                <Link href="/game-calendar">
                  <Button variant="outline" className="w-full">
                    <CalendarDays className="h-4 w-4 mr-2" />
                    View Game Calendar
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>

          {/* Quick Actions */}
          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
              <CardDescription>
                Quickly access common tasks
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <Link href="/add-game">
                <Button variant="outline" className="w-full justify-start">
                  <PlusCircle className="h-4 w-4 mr-2" />
                  Create New Game
                </Button>
              </Link>
              <Link href="/admin/add-result">
                <Button variant="outline" className="w-full justify-start">
                  <Trophy className="h-4 w-4 mr-2" />
                  Add Game Result
                </Button>
              </Link>
              <Link href="/calendar">
                <Button variant="outline" className="w-full justify-start">
                  <CalendarDays className="h-4 w-4 mr-2" />
                  View Full Calendar
                </Button>
              </Link>
              <Link href="/games">
                <Button variant="outline" className="w-full justify-start">
                  <Gamepad2 className="h-4 w-4 mr-2" />
                  Browse All Games
                </Button>
              </Link>
            </CardContent>
          </Card>

          {/* Game Status */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm">Game Status</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm">Active Games</span>
                <Badge variant="outline">
                  {games.filter(g => g.total_results > 0).length} / {games.length}
                </Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">Recently Played</span>
                <span className="text-sm text-muted-foreground">
                  {games.filter(g => g.last_played).length > 0 
                    ? new Date(games.filter(g => g.last_played)[0].last_played!).toLocaleDateString()
                    : 'Never'
                  }
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">Avg Results/Game</span>
                <span className="text-sm font-medium">
                  {games.length > 0 
                    ? Math.round(games.reduce((sum, g) => sum + (g.total_results || 0), 0) / games.length)
                    : 0
                  }
                </span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Empty State - If no data */}
      {games.length === 0 && (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Gamepad2 className="h-16 w-16 text-muted-foreground mb-4" />
            <h3 className="text-xl font-semibold mb-2">No Games Added Yet</h3>
            <p className="text-muted-foreground text-center mb-6 max-w-md">
              Start tracking your gaming statistics by adding your first game and recording results.
            </p>
            <div className="flex gap-3">
              <Link href="/add-game">
                <Button>
                  <PlusCircle className="h-4 w-4 mr-2" />
                  Add First Game
                </Button>
              </Link>
              <Link href="/admin/add-result">
                <Button variant="outline">
                  <Trophy className="h-4 w-4 mr-2" />
                  Add Result
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}