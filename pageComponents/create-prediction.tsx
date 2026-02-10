'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { CalendarIcon, CheckCircle, Loader2, AlertCircle } from 'lucide-react';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import { useRouter } from 'next/navigation';

interface Game {
  id: number;
  title: string;
  description: string;
}

export default function CreatePrediction() {
  const router = useRouter();
  const [games, setGames] = useState<Game[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  
  const [formData, setFormData] = useState({
    game_id: '',
    description: '',
    future_date: new Date()
  });

  // Fetch games list
  const fetchGames = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/games');
      
      if (!response.ok) {
        throw new Error('Failed to fetch games');
      }
      
      const data = await response.json();
      setGames(data.games || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load games');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGames();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.game_id || !formData.description || !formData.future_date) {
      setError('Please fill in all required fields');
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      const response = await fetch('/api/predictions/create', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          game_id: parseInt(formData.game_id),
          description: formData.description,
          future_date: format(formData.future_date, 'yyyy-MM-dd')
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to create prediction');
      }

      setSuccess(true);
      
      // Reset form
      setFormData({
        game_id: '',
        description: '',
        future_date: new Date()
      });

      // Redirect to predictions page after 2 seconds
      setTimeout(() => {
        router.push('/predictions');
      }, 2000);

    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create prediction');
    } finally {
      setSubmitting(false);
    }
  };

  const handleChange = (field: string, value: string | Date) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
    // Clear error when user starts typing
    if (error) setError(null);
  };

  if (loading) {
    return (
      <div className="container mx-auto p-4 max-w-2xl">
        <Card>
          <CardContent className="p-8 text-center">
            <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4 text-muted-foreground" />
            <p className="text-muted-foreground">Loading games...</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-4 max-w-2xl">
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl font-bold">
            Create New Prediction
          </CardTitle>
          <CardDescription>
            Add a new prediction for an upcoming game feature or event
          </CardDescription>
        </CardHeader>
        
        <CardContent>
          {success ? (
            <div className="text-center py-8">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-primary/10 rounded-full mb-4">
                <CheckCircle className="w-10 h-10 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-2">
                Prediction Created Successfully!
              </h3>
              <p className="text-muted-foreground mb-4">
                Redirecting to predictions page...
              </p>
              <div className="flex justify-center gap-4">
                <Button
                  onClick={() => router.push('/predictions')}
                  variant="outline"
                >
                  View Predictions
                </Button>
                <Button
                  onClick={() => {
                    setSuccess(false);
                    setFormData({
                      game_id: '',
                      description: '',
                      future_date: new Date()
                    });
                  }}
                >
                  Create Another
                </Button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              {error && (
                <div className="bg-destructive/15 border border-destructive/50 rounded-lg p-4 flex items-start">
                  <AlertCircle className="w-5 h-5 text-destructive mr-2 mt-0.5 flex-shrink-0" />
                  <p className="text-destructive text-sm">{error}</p>
                </div>
              )}

              {/* Game Selection */}
              <div className="space-y-2">
                <Label htmlFor="game">
                  Select Game <span className="text-destructive">*</span>
                </Label>
                <Select
                  value={formData.game_id}
                  onValueChange={(value) => handleChange('game_id', value)}
                  disabled={games.length === 0}
                >
                  <SelectTrigger>
                    <SelectValue placeholder={
                      games.length === 0 
                        ? "No games available" 
                        : "Select a game"
                    } />
                  </SelectTrigger>
                  <SelectContent>
                    {games.map((game) => (
                      <SelectItem key={game.id} value={game.id.toString()}>
                        <div className="flex flex-col">
                          <span className="font-medium">{game.title}</span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {games.length === 0 && (
                  <p className="text-sm text-muted-foreground">
                    No games found. Please add games first.
                  </p>
                )}
              </div>

              {/* Prediction Description */}
              <div className="space-y-2">
                <Label htmlFor="description">
                  Prediction Details <span className="text-destructive">*</span>
                </Label>
                <Textarea
                  id="description"
                  placeholder="Describe your prediction in detail. What do you expect to happen?"
                  value={formData.description}
                  onChange={(e) => handleChange('description', e.target.value)}
                  className="min-h-[120px] resize-y"
                  required
                />
                <p className="text-xs text-muted-foreground">
                  Be specific about what you predict will happen in the game.
                </p>
              </div>

              {/* Future Date */}
              <div className="space-y-2">
                <Label htmlFor="date">
                  Predicted Date <span className="text-destructive">*</span>
                </Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn(
                        "w-full justify-start text-left font-normal",
                        !formData.future_date && "text-muted-foreground"
                      )}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {formData.future_date ? (
                        format(formData.future_date, "PPP")
                      ) : (
                        <span>Pick a date</span>
                      )}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={formData.future_date}
                      onSelect={(date) => date && handleChange('future_date', date)}
                      initialFocus
                      disabled={(date) => date < new Date()}
                    />
                  </PopoverContent>
                </Popover>
                <p className="text-xs text-muted-foreground">
                  When do you think this prediction will come true?
                </p>
              </div>

              {/* Form Actions */}
              <div className="flex gap-4 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => router.back()}
                  className="flex-1"
                  disabled={submitting}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={submitting || games.length === 0}
                  className="flex-1"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Creating...
                    </>
                  ) : (
                    'Create Prediction'
                  )}
                </Button>
              </div>

              {/* Form Status */}
              <div className="pt-4 border-t">
                <div className="flex justify-between text-sm text-muted-foreground">
                  <span>Games available: {games.length}</span>
                  <span>
                    Selected date: {format(formData.future_date, 'MMM d, yyyy')}
                  </span>
                </div>
              </div>
            </form>
          )}
        </CardContent>
      </Card>

      {/* Additional Info */}
      <div className="mt-6 text-center text-sm text-muted-foreground">
        <p>
          Predictions will be visible to all users on the predictions page.
        </p>
      </div>
    </div>
  );
}