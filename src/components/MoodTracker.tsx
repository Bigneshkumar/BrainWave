import { useState, useEffect } from 'react';
import { Heart, TrendingUp, Calendar } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { storage, MoodEntry } from '@/lib/storage';

const moods = [
  { id: 'happy', emoji: '😊', label: 'Happy', color: 'bg-yellow-400' },
  { id: 'calm', emoji: '😌', label: 'Calm', color: 'bg-blue-400' },
  { id: 'excited', emoji: '🤩', label: 'Excited', color: 'bg-orange-400' },
  { id: 'sad', emoji: '😢', label: 'Sad', color: 'bg-blue-600' },
  { id: 'anxious', emoji: '😰', label: 'Anxious', color: 'bg-red-400' },
  { id: 'stressed', emoji: '😤', label: 'Stressed', color: 'bg-red-600' },
] as const;

export default function MoodTracker() {
  const [selectedMood, setSelectedMood] = useState<string>('');
  const [note, setNote] = useState('');
  const [moodEntries, setMoodEntries] = useState<MoodEntry[]>([]);
  const [todayLogged, setTodayLogged] = useState(false);

  useEffect(() => {
    const entries = storage.getMoodEntries();
    setMoodEntries(entries);
    
    const today = new Date().toDateString();
    const todayEntry = entries.find(entry => 
      new Date(entry.date).toDateString() === today
    );
    setTodayLogged(!!todayEntry);
  }, []);

  const logMood = () => {
    if (!selectedMood) return;

    const entry: MoodEntry = {
      id: Date.now().toString(),
      mood: selectedMood as MoodEntry['mood'],
      date: new Date().toISOString(),
      note: note.trim() || undefined,
    };

    storage.saveMoodEntry(entry);
    setMoodEntries(prev => [...prev, entry]);
    setSelectedMood('');
    setNote('');
    setTodayLogged(true);
  };

  const getRecentMoods = () => {
    return moodEntries
      .slice(-7)
      .reverse()
      .map(entry => {
        const mood = moods.find(m => m.id === entry.mood);
        return {
          ...entry,
          moodData: mood,
          dateStr: new Date(entry.date).toLocaleDateString(),
        };
      });
  };

  const getMoodStats = () => {
    const last7Days = moodEntries.slice(-7);
    const moodCounts = last7Days.reduce((acc, entry) => {
      acc[entry.mood] = (acc[entry.mood] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const mostCommon = Object.entries(moodCounts)
      .sort(([,a], [,b]) => b - a)[0];

    return {
      totalEntries: moodEntries.length,
      weekEntries: last7Days.length,
      mostCommonMood: mostCommon ? moods.find(m => m.id === mostCommon[0]) : null,
    };
  };

  const stats = getMoodStats();
  const recentMoods = getRecentMoods();

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Heart className="h-5 w-5 text-pink-600" />
            <span>How are you feeling today?</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {todayLogged ? (
            <div className="text-center py-8">
              <div className="text-4xl mb-4">✅</div>
              <h3 className="text-lg font-semibold text-gray-800 mb-2">
                Mood logged for today!
              </h3>
              <p className="text-gray-600">
                Come back tomorrow to track your mood again.
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {moods.map((mood) => (
                  <Button
                    key={mood.id}
                    variant={selectedMood === mood.id ? "default" : "outline"}
                    className={`h-20 flex-col space-y-2 ${
                      selectedMood === mood.id ? mood.color : ''
                    }`}
                    onClick={() => setSelectedMood(mood.id)}
                  >
                    <span className="text-2xl">{mood.emoji}</span>
                    <span className="text-sm">{mood.label}</span>
                  </Button>
                ))}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Add a note (optional)
                </label>
                <Textarea
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="What's on your mind? Any thoughts about your mood today..."
                  className="min-h-[100px]"
                />
              </div>

              <Button 
                onClick={logMood} 
                disabled={!selectedMood}
                className="w-full"
                size="lg"
              >
                Log My Mood
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      <div className="grid md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <TrendingUp className="h-5 w-5 text-green-600" />
              <span>Mood Insights</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="text-center p-4 bg-blue-50 rounded-lg">
                <div className="text-2xl font-bold text-blue-600">
                  {stats.totalEntries}
                </div>
                <div className="text-sm text-gray-600">Total Entries</div>
              </div>
              <div className="text-center p-4 bg-green-50 rounded-lg">
                <div className="text-2xl font-bold text-green-600">
                  {stats.weekEntries}
                </div>
                <div className="text-sm text-gray-600">This Week</div>
              </div>
            </div>
            {stats.mostCommonMood && (
              <div className="text-center p-4 bg-purple-50 rounded-lg">
                <div className="text-2xl mb-2">{stats.mostCommonMood.emoji}</div>
                <div className="font-semibold text-purple-600">
                  Most Common Mood
                </div>
                <div className="text-sm text-gray-600">
                  {stats.mostCommonMood.label}
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Calendar className="h-5 w-5 text-indigo-600" />
              <span>Recent Moods</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {recentMoods.length > 0 ? (
                recentMoods.map((entry) => (
                  <div key={entry.id} className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                    <span className="text-2xl">{entry.moodData?.emoji}</span>
                    <div className="flex-1">
                      <div className="font-medium">{entry.moodData?.label}</div>
                      <div className="text-sm text-gray-600">{entry.dateStr}</div>
                      {entry.note && (
                        <div className="text-sm text-gray-500 mt-1 italic">
                          "{entry.note}"
                        </div>
                      )}
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <Calendar className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>No mood entries yet.</p>
                  <p className="text-sm">Start tracking your mood today!</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}