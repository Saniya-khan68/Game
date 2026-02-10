// app/components/stacked-scores-section.tsx
"use client"

import { useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ChevronUp, ChevronDown, Trophy, Calendar, Clock, Gamepad2, Zap } from "lucide-react"
import { cn } from "@/lib/utils"

// Game data with all required fields
const gameScores = [
  {
    id: 1,
    gameNumber: "GAME #001",
    gameName: "Valorant Championship Finals",
    score: 2450,
    date: "2024-01-15",
    time: "19:30",
    duration: "45:22",
    map: "Bind",
    status: "completed",
    winner: "Team Alpha",
  },
  {
    id: 2,
    gameNumber: "GAME #002",
    gameName: "Fortnite Battle Royale Pro",
    score: 8920,
    date: "2024-01-14",
    time: "21:15",
    duration: "32:18",
    map: "Chapter 5",
    status: "completed",
    winner: "Solo Victor",
  },
  {
    id: 3,
    gameNumber: "GAME #003",
    gameName: "Chess Masters Tournament",
    score: 2850,
    date: "2024-01-14",
    time: "14:00",
    duration: "01:45:30",
    map: "Classical",
    status: "completed",
    winner: "Grandmaster",
  },
  {
    id: 4,
    gameNumber: "GAME #004",
    gameName: "FIFA 24 Champions League",
    score: 3120,
    date: "2024-01-13",
    time: "20:45",
    duration: "25:10",
    map: "Camp Nou",
    status: "completed",
    winner: "FC Champion",
  },
  {
    id: 5,
    gameNumber: "GAME #005",
    gameName: "Call of Duty Tournament",
    score: 5670,
    date: "2024-01-13",
    time: "18:20",
    duration: "38:45",
    map: "Shipment",
    status: "live",
    winner: "Still Playing",
  },
  {
    id: 6,
    gameNumber: "GAME #006",
    gameName: "Rocket League Championship",
    score: 3890,
    date: "2024-01-12",
    time: "22:10",
    duration: "18:33",
    map: "DFH Stadium",
    status: "completed",
    winner: "Team Boost",
  },
  {
    id: 7,
    gameNumber: "GAME #007",
    gameName: "Minecraft Build Battle",
    score: 12850,
    date: "2024-01-12",
    time: "16:45",
    duration: "02:15:20",
    map: "Creative World",
    status: "completed",
    winner: "BuilderPro",
  },
  {
    id: 8,
    gameNumber: "GAME #008",
    gameName: "Apex Legends Pro Series",
    score: 7450,
    date: "2024-01-11",
    time: "23:30",
    duration: "42:10",
    map: "World's Edge",
    status: "completed",
    winner: "Predator Squad",
  },
]

export default function StackedScoresSection() {
  const [visibleCards, setVisibleCards] = useState(5)
  const [expandedCard, setExpandedCard] = useState<number | null>(null)

  const toggleExpand = (id: number) => {
    setExpandedCard(expandedCard === id ? null : id)
  }

  const showMore = () => {
    setVisibleCards(prev => Math.min(prev + 3, gameScores.length))
  }

  const showLess = () => {
    setVisibleCards(5)
  }

  return (
    <section className="min-h-screen py-20 bg-gradient-to-b from-background to-secondary/5">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-12">
          <h2 className="text-4xl md:text-5xl font-bold mb-4">
            Recent <span className="text-primary">Game Scores</span>
          </h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Latest scores stacked in chronological order. Click any card for detailed match information.
          </p>
        </div>

        {/* Stacked Cards Container */}
        <div className="max-w-4xl mx-auto">
          {/* Stack of Cards - One on top of another */}
          <div className="relative">
            {gameScores.slice(0, visibleCards).map((game, index) => (
              <div
                key={game.id}
                className={cn(
                  "relative transition-all duration-300",
                  index > 0 && "-mt-6", // Creates stacking effect
                  expandedCard === game.id && "z-50 mt-0"
                )}
                style={{
                  transform: expandedCard === game.id 
                    ? 'scale(1.02) translateY(0)' 
                    : `translateY(${index * -8}px)`,
                  zIndex: gameScores.length - index,
                }}
              >
                <Card 
                  className={cn(
                    "cursor-pointer border-2 shadow-lg hover:shadow-xl transition-all duration-300",
                    game.status === "live" 
                      ? "border-primary/30 bg-primary/5" 
                      : "border-border/50",
                    expandedCard === game.id && "shadow-2xl"
                  )}
                  onClick={() => toggleExpand(game.id)}
                >
                  <CardContent className="p-6">
                    {/* Main Content - Always Visible */}
                    <div className="flex items-center justify-between gap-4">
                      {/* Left Side - Game Info */}
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <Badge variant="outline" className="font-mono">
                            {game.gameNumber}
                          </Badge>
                          {game.status === "live" && (
                            <Badge className="bg-red-500 animate-pulse">
                              <Zap className="h-3 w-3 mr-1" />
                              LIVE
                            </Badge>
                          )}
                        </div>
                        
                        <h3 className="text-xl font-bold mb-2">{game.gameName}</h3>
                        
                        <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                          <div className="flex items-center gap-2">
                            <Calendar className="h-4 w-4" />
                            {game.date}
                          </div>
                          <div className="flex items-center gap-2">
                            <Clock className="h-4 w-4" />
                            {game.time}
                          </div>
                          <div className="flex items-center gap-2">
                            <Gamepad2 className="h-4 w-4" />
                            {game.duration}
                          </div>
                        </div>
                      </div>

                      {/* Right Side - Score */}
                      <div className="text-right min-w-[120px]">
                        <div className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-primary to-purple-600 bg-clip-text text-transparent">
                          {game.score.toLocaleString()}
                        </div>
                        <div className="text-sm text-muted-foreground">Final Score</div>
                      </div>
                    </div>

                    {/* Expanded Details */}
                    {expandedCard === game.id && (
                      <div className="mt-6 pt-6 border-t animate-in fade-in duration-300">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <div className="space-y-4">
                            <div>
                              <h4 className="font-semibold mb-2 flex items-center gap-2">
                                <Trophy className="h-4 w-4 text-yellow-500" />
                                Match Details
                              </h4>
                              <div className="space-y-2 text-sm">
                                <div className="flex justify-between">
                                  <span className="text-muted-foreground">Winner:</span>
                                  <span className="font-medium">{game.winner}</span>
                                </div>
                                <div className="flex justify-between">
                                  <span className="text-muted-foreground">Map/Location:</span>
                                  <span className="font-medium">{game.map}</span>
                                </div>
                                <div className="flex justify-between">
                                  <span className="text-muted-foreground">Status:</span>
                                  <Badge 
                                    variant={game.status === "live" ? "default" : "secondary"}
                                    className={game.status === "live" ? "bg-green-500" : ""}
                                  >
                                    {game.status === "live" ? "Live Now" : "Completed"}
                                  </Badge>
                                </div>
                              </div>
                            </div>
                          </div>
                          
                          <div className="space-y-4">
                            <div>
                              <h4 className="font-semibold mb-2">Performance Metrics</h4>
                              <div className="space-y-2 text-sm">
                                <div className="flex justify-between">
                                  <span className="text-muted-foreground">Score Rank:</span>
                                  <span className="font-medium">#{index + 1} of {gameScores.length}</span>
                                </div>
                                <div className="flex justify-between">
                                  <span className="text-muted-foreground">Score vs Average:</span>
                                  <span className="font-medium text-green-600">+{Math.round(game.score / 100)}%</span>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                        
                        <div className="mt-6 flex justify-end">
                          <Button variant="outline" size="sm">
                            View Full Match Report
                          </Button>
                        </div>
                      </div>
                    )}

                    {/* Expand/Collapse Indicator */}
                    <div className="mt-4 flex justify-center">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8"
                        onClick={(e) => {
                          e.stopPropagation()
                          toggleExpand(game.id)
                        }}
                      >
                        {expandedCard === game.id ? (
                          <ChevronUp className="h-4 w-4" />
                        ) : (
                          <ChevronDown className="h-4 w-4" />
                        )}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </div>
            ))}
          </div>

          {/* Load More / Show Less Buttons */}
          <div className="flex justify-center gap-4 mt-12">
            {visibleCards < gameScores.length ? (
              <Button 
                onClick={showMore}
                variant="outline"
                className="gap-2"
              >
                Load More Games
                <ChevronDown className="h-4 w-4" />
              </Button>
            ) : (
              <Button 
                onClick={showLess}
                variant="outline"
                className="gap-2"
              >
                Show Less
                <ChevronUp className="h-4 w-4" />
              </Button>
            )}
          </div>

          {/* Stats Summary */}
          <div className="mt-16 pt-8 border-t">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
              <div className="p-4 rounded-lg bg-secondary/50">
                <div className="text-2xl font-bold text-primary">
                  {gameScores.length}
                </div>
                <div className="text-sm text-muted-foreground">Total Games</div>
              </div>
              <div className="p-4 rounded-lg bg-secondary/50">
                <div className="text-2xl font-bold text-primary">
                  {Math.max(...gameScores.map(g => g.score)).toLocaleString()}
                </div>
                <div className="text-sm text-muted-foreground">Highest Score</div>
              </div>
              <div className="p-4 rounded-lg bg-secondary/50">
                <div className="text-2xl font-bold text-primary">
                  {Math.round(gameScores.reduce((a, b) => a + b.score, 0) / gameScores.length).toLocaleString()}
                </div>
                <div className="text-sm text-muted-foreground">Average Score</div>
              </div>
              <div className="p-4 rounded-lg bg-secondary/50">
                <div className="text-2xl font-bold text-primary">
                  {gameScores.filter(g => g.status === "live").length}
                </div>
                <div className="text-sm text-muted-foreground">Live Now</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}