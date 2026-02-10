// components/all-games.tsx
"use client";

import { useState, useEffect } from "react";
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
  Users,
  ExternalLink,
  PlusCircle
} from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { useRouter } from "next/navigation";
import Link from "next/link";

interface GameStats {
  id: number;
  title: string;
  description: string;
  created_at: string;
  total_results: number;
  total_playtime_minutes: number;
  avg_session_duration: number;
  last_played: string | null;
}

export default function AllGames() {
  const [games, setGames] = useState<GameStats[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const router = useRouter();

  useEffect(() => {
    fetchGames();
  }, []);

  const fetchGames = async () => {
    setLoading(true);
    setError("");
    
    try {
      const response = await fetch('/api/games/with-stats');
      const data = await response.json();
      
      if (data.success) {
        setGames(data.data);
      } else {
        setError(data.error || 'Failed to load games');
      }
    } catch (err) {
      setError('Failed to load games. Please try again.');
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

  const formatDate = (dateString: string | null) => {
    if (!dateString) return 'Never played';
    return new Date(dateString).toLocaleDateString();
  };

  const getActivityLevel = (playtime: number) => {
    if (playtime <= 60) return 'Low';
    if (playtime <= 300) return 'Medium';
    if (playtime <= 600) return 'High';
    return 'Very High';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <span className="ml-2">Loading games...</span>
      </div>
    );
  }

  if (error) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center justify-center min-h-[300px]">
          <div className="text-red-500 mb-4">{error}</div>
          <Button onClick={fetchGames}>Try Again</Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="text-3xl flex items-center gap-2">
              <Gamepad2 className="h-8 w-8 text-primary" />
              All Games
            </CardTitle>
            <CardDescription>
              Overview of all games with statistics and activity
            </CardDescription>
          </div>
          
          <div className="flex items-center gap-4">
            <Badge variant="outline" className="text-lg">
              {games.length} Games
            </Badge>
            <Link href="/create-game">
              <Button>
                <PlusCircle className="h-4 w-4 mr-2" />
                Add New Game
              </Button>
            </Link>
          </div>
        </CardHeader>
      </Card>

    

      {/* Games Grid */}
      {games.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center min-h-[300px]">
            <Gamepad2 className="h-16 w-16 text-muted-foreground mb-4" />
            <h3 className="text-xl font-semibold mb-2">No Games Found</h3>
            <p className="text-muted-foreground text-center mb-4">
              Start by adding your first game
            </p>
            <Link href="/add-game">
              <Button>
                <PlusCircle className="h-4 w-4 mr-2" />
                Add Your First Game
              </Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {games.map((game) => (
            <Card 
              key={game.id} 
              className="hover:shadow-lg transition-shadow cursor-pointer group"
              onClick={() => router.push(`/games/${game.id}`)}
            >
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="p-2 bg-primary/10 rounded-lg">
                      <Gamepad2 className="h-5 w-5 text-primary" />
                    </div>
                    <CardTitle className="text-lg group-hover:text-primary  transition-colors" style={{fontSize:"1.8rem"}}>
                      {game.title}
                    </CardTitle>
                  </div>
                  <Badge variant={
                    game.total_results > 10 ? "default" : 
                    game.total_results > 0 ? "secondary" : "outline"
                  }>
                    {game.total_results || 0} results
                  </Badge>
                </div>
                <CardDescription className="line-clamp-2">
                  {game.description || "No description"}
                </CardDescription>
              </CardHeader>
              
              <CardContent className="space-y-4">
                {/* Game Stats */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Clock className="h-3 w-3" />
                      <span>Total Playtime</span>
                    </div>
                    <span className="font-semibold">
                      {formatDuration(game.total_playtime_minutes)}
                    </span>
                  </div>
                  
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <BarChart3 className="h-3 w-3" />
                      <span>Avg Session</span>
                    </div>
                    <span className="font-semibold">
                      {formatDuration(game.avg_session_duration)}
                    </span>
                  </div>
                  
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Calendar className="h-3 w-3" />
                      <span>Last Played</span>
                    </div>
                    <span className="font-semibold">
                      {formatDate(game.last_played)}
                    </span>
                  </div>
                </div>
                
                {/* Activity Level */}
                <div className="pt-3 border-t">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm text-muted-foreground">Activity Level</span>
                    <span className={`text-sm font-semibold ${
                      getActivityLevel(game.total_playtime_minutes) === 'Very High' ? 'text-green-600' :
                      getActivityLevel(game.total_playtime_minutes) === 'High' ? 'text-blue-600' :
                      getActivityLevel(game.total_playtime_minutes) === 'Medium' ? 'text-yellow-600' : 'text-gray-600'
                    }`}>
                      {getActivityLevel(game.total_playtime_minutes)}
                    </span>
                  </div>
                  <Progress 
                    value={Math.min((game.total_playtime_minutes / 1000) * 100, 100)} 
                    className="h-2"
                  />
                </div>
                
                {/* Action Button */}
                <div className="pt-3">
                  <Button 
                    variant="outline" 
                    className="w-full  transition-colors"
                    onClick={(e) => {
                      e.stopPropagation();
                      router.push(`/games/${game.id}`);
                    }}
                  >
                    <ExternalLink className="h-4 w-4 mr-2" />
                    View Details
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

     
    </div>
  );
}