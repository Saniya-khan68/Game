'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { Calendar, Clock, Trophy, Gamepad2, Filter, RefreshCw, AlertCircle, ChevronRight } from 'lucide-react';
import { format, formatDistance, formatDistanceToNow } from 'date-fns';
import {
  GlowingStarsBackgroundCard,
  GlowingStarsDescription,
  GlowingStarsTitle,
} from '@/components/ui/glowing-stars';

interface GameResult {
  id: number;
  game_id: number;
  game_title: string;
  result: string;
  start_time: string;
  end_time: string;
  created_at: string;
  updated_at: string;
}

interface Game {
  id: number;
  title: string;
}

export default function ResultsComponent() {
  const [results, setResults] = useState<GameResult[]>([]);
  const [games, setGames] = useState<Game[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingGames, setLoadingGames] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedGame, setSelectedGame] = useState<string>('all');
  const [refreshing, setRefreshing] = useState(false);

  // Fetch games for filter dropdown
  const fetchGames = async () => {
    try {
      setLoadingGames(true);
      const response = await fetch('/api/games');
      
      if (!response.ok) {
        throw new Error('Failed to fetch games');
      }
      
      const data = await response.json();
      setGames(data.games || []);
    } catch (err) {
      console.error('Error fetching games:', err);
    } finally {
      setLoadingGames(false);
    }
  };

  // Fetch results with optional game filter
  const fetchResults = async () => {
    try {
      setRefreshing(true);
      setError(null);
      
      const url = selectedGame !== 'all' 
        ? `/api/results?gameId=${selectedGame}`
        : '/api/results';
      
      const response = await fetch(url);
      
      if (!response.ok) {
        throw new Error('Failed to fetch results');
      }
      
      const data = await response.json();
      
      if (data.success) {
        setResults(data.data || []);
      } else {
        throw new Error(data.error || 'Failed to load results');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load results');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchGames();
  }, []);

  useEffect(() => {
    fetchResults();
  }, [selectedGame]);

  const handleRefresh = () => {
    fetchResults();
  };

  const handleGameFilter = (value: string) => {
    setSelectedGame(value);
    setLoading(true);
  };

  const getDuration = (start: string, end: string) => {
    const startTime = new Date(start);
    const endTime = new Date(end);
    const durationMs = endTime.getTime() - startTime.getTime();
    
    const hours = Math.floor(durationMs / (1000 * 60 * 60));
    const minutes = Math.floor((durationMs % (1000 * 60 * 60)) / (1000 * 60));
    
    if (hours > 0) {
      return `${hours}h ${minutes}m`;
    }
    return `${minutes}m`;
  };

  const formatResultText = (result: string) => {
    // Split by common separators and format
    return result
      .split(/[\n,;]/)
      .filter(item => item.trim())
      .map(item => `• ${item.trim()}`)
      .join('\n');
  };

  const getResultBadgeVariant = (result: string) => {
    const lowerResult = result.toLowerCase();
    if (lowerResult.includes('win') || lowerResult.includes('victory') || lowerResult.includes('completed')) {
      return 'default';
    } else if (lowerResult.includes('loss') || lowerResult.includes('defeat')) {
      return 'destructive';
    } else if (lowerResult.includes('draw') || lowerResult.includes('tie')) {
      return 'secondary';
    }
    return 'outline';
  };

  if (loading && !refreshing) {
    return (
      <div className="container mx-auto p-4">
        <div className="mb-8">
          <Skeleton className="h-8 w-64 mb-2" />
          <Skeleton className="h-4 w-96" />
        </div>
        
        <div className="mb-6">
          <Skeleton className="h-10 w-48" />
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="animate-pulse">
              <div className="h-full rounded-xl bg-gradient-to-br from-gray-900 to-gray-950 p-6 border border-gray-800">
                <div className="mb-4">
                  <Skeleton className="h-6 w-3/4 mb-2 bg-gray-800" />
                  <Skeleton className="h-4 w-1/2 bg-gray-800" />
                </div>
                <div className="mb-6">
                  <Skeleton className="h-4 w-full mb-2 bg-gray-800" />
                  <Skeleton className="h-4 w-5/6 mb-2 bg-gray-800" />
                  <Skeleton className="h-4 w-2/3 bg-gray-800" />
                </div>
                <div className="flex justify-between">
                  <Skeleton className="h-4 w-20 bg-gray-800" />
                  <Skeleton className="h-4 w-20 bg-gray-800" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-4">
      {/* Header with Glowing Stars Card */}
      <div className="mb-8">
        <GlowingStarsBackgroundCard className="mb-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex-1">
              <GlowingStarsTitle className="text-3xl font-bold mb-2 flex items-center gap-2">
                <Trophy className="w-8 h-8 text-yellow-500" />
                Game Results
              </GlowingStarsTitle>
              <GlowingStarsDescription className="text-gray-300">
                View match results, scores, and game outcomes in real-time
              </GlowingStarsDescription>
            </div>
            
            <div className="flex items-center gap-3">
              <Button
                onClick={handleRefresh}
                variant="outline"
                size="sm"
                disabled={refreshing}
                className="gap-2 bg-gray-900/50 border-gray-700 hover:bg-gray-800"
              >
                <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
                {refreshing ? 'Refreshing...' : 'Refresh'}
              </Button>
            </div>
          </div>
        </GlowingStarsBackgroundCard>

        {/* Filter Section */}
        <div className="bg-gray-900/50 p-4 rounded-lg mb-6 border border-gray-800">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-gray-400" />
              <span className="text-sm font-medium text-gray-300">Filter by:</span>
            </div>
            
            <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">
                  Game
                </label>
                <Select
                  value={selectedGame}
                  onValueChange={handleGameFilter}
                  disabled={loadingGames}
                >
                  <SelectTrigger className="w-full ">
                    <SelectValue placeholder="Select game" />
                  </SelectTrigger>
                  <SelectContent className="">
                    <SelectItem value="all" className="">All Games</SelectItem>
                    {games.map((game) => (
                      <SelectItem 
                        key={game.id} 
                        value={game.id.toString()}
                        className=""
                      >
                        {game.title}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              <div className="flex items-end">
                <Badge variant="secondary" className="text-sm bg-gray-800 text-gray-300">
                  {results.length} result{results.length !== 1 ? 's' : ''}
                  {selectedGame !== 'all' && ' filtered'}
                </Badge>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Error State */}
      {error && !loading && (
        <div className="mb-6">
          <GlowingStarsBackgroundCard className="border-red-900/50">
            <CardContent className="p-6">
              <div className="flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-red-400 mt-0.5 flex-shrink-0" />
                <div>
                  <h3 className="font-medium text-red-300 mb-1">Error Loading Results</h3>
                  <p className="text-red-400 text-sm">{error}</p>
                  <Button
                    onClick={handleRefresh}
                    variant="outline"
                    size="sm"
                    className="mt-3 border-red-800/50 text-red-300 hover:bg-red-900/20"
                  >
                    Try Again
                  </Button>
                </div>
              </div>
            </CardContent>
          </GlowingStarsBackgroundCard>
        </div>
      )}

      {/* Results Grid */}
      {results.length === 0 && !loading && !error ? (
        <GlowingStarsBackgroundCard className="text-center py-12">
          <CardContent>
            <Gamepad2 className="w-16 h-16 mx-auto mb-4 text-gray-400" />
            <GlowingStarsTitle className="text-lg font-semibold text-gray-300 mb-2">
              No Results Found
            </GlowingStarsTitle>
            <GlowingStarsDescription className="text-gray-400 mb-6">
              {selectedGame !== 'all' 
                ? `No results available for the selected game. Try selecting "All Games".`
                : 'No game results have been recorded yet.'}
            </GlowingStarsDescription>
            {selectedGame !== 'all' && (
              <Button
                onClick={() => setSelectedGame('all')}
                variant="outline"
                className="border-gray-700 text-gray-300 hover:bg-gray-800"
              >
                Show All Games
              </Button>
            )}
          </CardContent>
        </GlowingStarsBackgroundCard>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {results.map((result) => (
            <GlowingStarsBackgroundCard key={result.id} className="h-full">
              <div className="h-full flex flex-col">
                {/* Card Header */}
                <div className="mb-4">
                  <div className="flex justify-between items-start mb-3">
                    <Badge 
                      variant={getResultBadgeVariant(result.result)}
                      className="mb-2 bg-gray-800/50 text-gray-300 border-gray-700"
                    >
                      <Gamepad2 className="w-3 h-3 mr-1" />
                      {result.game_title || 'Unknown Game'}
                    </Badge>
                    <Badge variant="outline" className="text-xs bg-gray-900/50 text-gray-400 border-gray-800">
                      ID: #{result.id}
                    </Badge>
                  </div>
                  <GlowingStarsTitle className="text-lg mb-1">Match Result</GlowingStarsTitle>
                  <GlowingStarsDescription className="text-gray-400">
                    Recorded {formatDistanceToNow(new Date(result.created_at), { addSuffix: true })}
                  </GlowingStarsDescription>
                </div>
                
                {/* Card Content */}
                <div className="flex-1">
                  {/* Result Details */}
                  <div className="mb-4">
                    <h4 className="text-sm font-medium text-gray-300 mb-2 flex items-center gap-1">
                      <Trophy className="w-4 h-4 text-yellow-500" />
                      Outcome
                    </h4>
                    <div className="bg-gray-900/30 p-3 rounded whitespace-pre-line text-sm text-gray-300 border border-gray-800">
                      {formatResultText(result.result)}
                    </div>
                  </div>

                  {/* Timing Information */}
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div className="space-y-1">
                      <div className="flex items-center gap-1 text-gray-400">
                        <Calendar className="w-4 h-4" />
                        <span className="font-medium">Started</span>
                      </div>
                      <div className="text-gray-300">
                        {format(new Date(result.start_time), 'MMM d, yyyy')}
                      </div>
                      <div className="text-gray-400 text-xs">
                        {format(new Date(result.start_time), 'h:mm a')}
                      </div>
                    </div>
                    
                    <div className="space-y-1">
                      <div className="flex items-center gap-1 text-gray-400">
                        <Clock className="w-4 h-4" />
                        <span className="font-medium">Duration</span>
                      </div>
                      <div className="text-gray-300">
                        {getDuration(result.start_time, result.end_time)}
                      </div>
                      <div className="text-gray-400 text-xs">
                        Ended at {format(new Date(result.end_time), 'h:mm a')}
                      </div>
                    </div>
                  </div>
                </div>
                
                {/* Card Footer */}
                <div className="mt-4 pt-4 border-t border-gray-800 text-xs text-gray-500 flex justify-between">
                  <span>
                    Updated {format(new Date(result.updated_at), 'MMM d')}
                  </span>
                  <span className="text-blue-400 font-medium flex items-center gap-1">
                    Game ID: {result.game_id}
                    <ChevronRight className="w-3 h-3" />
                  </span>
                </div>
              </div>
            </GlowingStarsBackgroundCard>
          ))}
        </div>
      )}

      {/* Footer Stats */}
      {results.length > 0 && (
        <div className="mt-8 pt-6 border-t border-gray-800">
          <div className="flex flex-wrap justify-between items-center gap-4 text-sm text-gray-400">
            <div>
              Showing {results.length} result{results.length !== 1 ? 's' : ''}
              {selectedGame !== 'all' && ` for selected game`}
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-1">
                <Clock className="w-4 h-4" />
                <span>
                  Latest: {results.length > 0 ? formatDistanceToNow(new Date(results[0].created_at), { addSuffix: true }) : 'N/A'}
                </span>
              </div>
              <Button
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                variant="ghost"
                size="sm"
                className="text-gray-400 hover:text-gray-300 hover:bg-gray-800/50"
              >
                Back to Top
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}