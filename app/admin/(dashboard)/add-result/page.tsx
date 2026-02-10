// app/add-result/page.tsx
"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Loader2, PlusCircle, CheckCircle, AlertCircle, Gamepad2 } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface Game {
  id: number;
  title: string;
}

export default function AddResultPage() {
  const [formData, setFormData] = useState({
    game_id: "",
    result: "",
    start_time: "",
    end_time: ""
  });
  const [games, setGames] = useState<Game[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingGames, setLoadingGames] = useState(true);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  // Fetch games for dropdown
  useEffect(() => {
    fetchGames();
  }, []);

  const fetchGames = async () => {
    try {
      const response = await fetch('/api/games/list');
      const data = await response.json();
      
      if (data.success) {
        setGames(data.data);
      } else {
        setError("Failed to load games");
      }
    } catch (err) {
      setError("Failed to load games");
    } finally {
      setLoadingGames(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    if (error) setError("");
    if (success) setSuccess(false);
  };

  const handleSelectChange = (value: string) => {
    setFormData(prev => ({
      ...prev,
      game_id: value
    }));
    if (error) setError("");
    if (success) setSuccess(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validation
    if (!formData.game_id || !formData.result || !formData.start_time || !formData.end_time) {
      setError("Please fill in all fields");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await fetch('/api/results', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to add result');
      }

      // Success
      setSuccess(true);
      setFormData({
        game_id: "",
        result: "",
        start_time: "",
        end_time: ""
      });
      
      // Reset success message after 3 seconds
      setTimeout(() => {
        setSuccess(false);
      }, 3000);

    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  // Set default times
  const setDefaultTimes = () => {
    const now = new Date();
    const startTime = new Date(now.getTime() - 2 * 60 * 60 * 1000); // 2 hours ago
    const endTime = now;

    setFormData(prev => ({
      ...prev,
      start_time: startTime.toISOString().slice(0, 16),
      end_time: endTime.toISOString().slice(0, 16)
    }));
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-2xl">
      <Card className="border-2 border-primary/10 shadow-lg">
        <CardHeader className="text-center">
          <CardTitle className="text-3xl font-bold flex items-center justify-center gap-2">
            <Gamepad2 className="h-8 w-8 text-primary" />
            Add Game Result
          </CardTitle>
          <CardDescription>
            Record game results with start and end times
          </CardDescription>
        </CardHeader>

        <form onSubmit={handleSubmit}>
          <CardContent className="space-y-6">
            {error && (
              <Alert variant="destructive" className="animate-in fade-in">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            {success && (
              <Alert className="bg-green-50 border-green-200 text-green-800 animate-in fade-in">
                <CheckCircle className="h-4 w-4" />
                <AlertDescription>
                  Result added successfully! You can add another result.
                </AlertDescription>
              </Alert>
            )}

            <div className="space-y-4">
              {/* Game Selection */}
              <div className="space-y-2">
                <Label htmlFor="game" className="text-base font-medium">
                  Select Game *
                </Label>
                <Select
                  value={formData.game_id}
                  onValueChange={handleSelectChange}
                  disabled={loading || loadingGames}
                >
                  <SelectTrigger className="h-12 text-lg">
                    <SelectValue placeholder="Select a game">
                      {formData.game_id 
                        ? games.find(g => g.id.toString() === formData.game_id)?.title
                        : "Select a game"
                      }
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {loadingGames ? (
                      <SelectItem value="loading" disabled>
                        Loading games...
                      </SelectItem>
                    ) : games.length === 0 ? (
                      <SelectItem value="nogames" disabled>
                        No games found. Add games first.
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
                {games.length === 0 && !loadingGames && (
                  <p className="text-sm text-amber-600">
                    No games available. Please add games first from the Add Game page.
                  </p>
                )}
              </div>

              {/* Result */}
              <div className="space-y-2">
                <Label htmlFor="result" className="text-base font-medium">
                  Result *
                </Label>
                <Textarea
                  id="result"
                  name="result"
                  value={formData.result}
                  onChange={handleChange}
                  placeholder="Enter game result (e.g., 'Won by 10 points', 'Score: 100-90', 'Completed level 5')"
                  className="min-h-[120px] text-base resize-none"
                  disabled={loading}
                  maxLength={500}
                />
                <p className="text-sm text-muted-foreground">
                  {formData.result.length}/500 characters
                </p>
              </div>

              {/* Times */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="start_time" className="text-base font-medium">
                    Start Time *
                  </Label>
                  <Input
                    id="start_time"
                    name="start_time"
                    type="datetime-local"
                    value={formData.start_time}
                    onChange={handleChange}
                    disabled={loading}
                    className="h-12"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="end_time" className="text-base font-medium">
                    End Time *
                  </Label>
                  <Input
                    id="end_time"
                    name="end_time"
                    type="datetime-local"
                    value={formData.end_time}
                    onChange={handleChange}
                    disabled={loading}
                    className="h-12"
                  />
                </div>
              </div>

              <Button
                type="button"
                variant="outline"
                onClick={setDefaultTimes}
                disabled={loading}
                className="w-full"
              >
                Set Default Times (Last 2 Hours)
              </Button>
            </div>
          </CardContent>

          <CardFooter className="flex flex-col sm:flex-row gap-4 justify-between">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setFormData({
                  game_id: "",
                  result: "",
                  start_time: "",
                  end_time: ""
                });
                setError("");
                setSuccess(false);
              }}
              disabled={loading}
              className="w-full sm:w-auto"
            >
              Clear Form
            </Button>
            
            <Button
              type="submit"
              disabled={loading || loadingGames || games.length === 0}
              className="w-full sm:w-auto min-w-[120px]"
            >
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Adding...
                </>
              ) : (
                <>
                  <PlusCircle className="mr-2 h-4 w-4" />
                  Add Result
                </>
              )}
            </Button>
          </CardFooter>
        </form>
      </Card>

      {/* Preview Card */}
      {(formData.game_id || formData.result || formData.start_time || formData.end_time) && !loading && (
        <Card className="mt-8 border-dashed">
          <CardHeader>
            <CardTitle className="text-lg">Result Preview</CardTitle>
            <CardDescription>This is how your result will appear</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <span className="font-medium">Game:</span>
                <span className="text-muted-foreground">
                  {games.find(g => g.id.toString() === formData.game_id)?.title || "Not selected"}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="font-medium">Result:</span>
                <span className="text-muted-foreground max-w-[60%] text-right">
                  {formData.result || "Not entered"}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="font-medium">Start Time:</span>
                <span className="text-muted-foreground">
                  {formData.start_time 
                    ? new Date(formData.start_time).toLocaleString() 
                    : "Not set"
                  }
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="font-medium">End Time:</span>
                <span className="text-muted-foreground">
                  {formData.end_time 
                    ? new Date(formData.end_time).toLocaleString() 
                    : "Not set"
                  }
                </span>
              </div>
              <div className="flex justify-between items-center pt-2 border-t">
                <span className="font-medium">Duration:</span>
                <span className="text-muted-foreground">
                  {formData.start_time && formData.end_time ? (
                    (() => {
                      const start = new Date(formData.start_time);
                      const end = new Date(formData.end_time);
                      const diff = end.getTime() - start.getTime();
                      const hours = Math.floor(diff / (1000 * 60 * 60));
                      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
                      return `${hours}h ${minutes}m`;
                    })()
                  ) : "N/A"}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}