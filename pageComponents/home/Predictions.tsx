'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { CalendarDays, Gamepad2 } from 'lucide-react';
import { format } from 'date-fns';

interface GamePrediction {
  prediction_id: number;
  prediction_description: string;
  future_date: string;
  created_at: string;
  game_id: number;
  game_title: string;
  game_description: string;
}

export default function PredictionsComponent() {
  const [predictions, setPredictions] = useState<GamePrediction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchPredictions = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/predictions');
      
      if (!response.ok) {
        throw new Error('Failed to fetch predictions');
      }
      
      const data = await response.json();
      setPredictions(data.predictions || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load predictions');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPredictions();
  }, []);

  if (loading) {
    return (
      <div className="container mx-auto p-4">
        <h1 className="text-3xl font-bold mb-6">Game Predictions</h1>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(3)].map((_, i) => (
            <Card key={i} className="animate-pulse">
              <CardHeader>
                <div className="h-6 bg-gray-200 rounded w-3/4 mb-2"></div>
                <div className="h-4 bg-gray-200 rounded w-1/2"></div>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="h-4 bg-gray-200 rounded"></div>
                  <div className="h-4 bg-gray-200 rounded w-5/6"></div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto p-4">
        <Card className="bg-red-50 border-red-200">
          <CardHeader>
            <CardTitle className="text-red-700">Error Loading Predictions</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-red-600">{error}</p>
            <button
              onClick={fetchPredictions}
              className="mt-4 px-4 py-2 bg-red-100 text-red-700 rounded hover:bg-red-200 transition-colors"
            >
              Try Again
            </button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-4">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Game Predictions</h1>
        <p className="text-secondary">Latest predictions and forecasts for upcoming games</p>
      </div>

      {predictions.length === 0 ? (
        <Card>
          <CardContent className="p-8 text-center">
            <Gamepad2 className="w-12 h-12 mx-auto mb-4 text-gray-400" />
            <p className="text-gray-500">No predictions available yet.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {predictions.map((prediction) => (
            <Card key={prediction.prediction_id} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex justify-between items-start mb-2">
                  <Badge variant="secondary" className="mb-2">
                    {prediction.game_title}
                  </Badge>
                  <div className="flex items-center text-sm text-gray-500">
                    <CalendarDays className="w-4 h-4 mr-1" />
                    {format(new Date(prediction.future_date), 'MMM d, yyyy')}
                  </div>
                </div>
                <CardTitle className="line-clamp-1">{prediction.game_title}</CardTitle>
                <CardDescription className="line-clamp-2">
                  {prediction.game_description}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div>
                    <h3 className="font-semibold text-sm text-gray-500 mb-1">Prediction:</h3>
                    <p className="">{prediction.prediction_description}</p>
                  </div>
                  <div className="flex justify-between items-center text-sm text-gray-500 pt-3 border-t">
                    <span>
                      Prediction #{prediction.prediction_id}
                    </span>
                    <span>
                      Added: {format(new Date(prediction.created_at), 'MMM d')}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <div className="mt-8 text-center text-sm text-gray-500">
        Showing {predictions.length} prediction{predictions.length !== 1 ? 's' : ''}
      </div>
    </div>
  );
}