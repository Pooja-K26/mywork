import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';

type WorkoutSuggestion = { _id: string; title: string; focus: string; reason: string };
type WorkoutResponse = { suggestions: WorkoutSuggestion[] };

export default function Workouts() {
  const [suggestions, setSuggestions] = useState<WorkoutSuggestion[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    getJson<WorkoutResponse>('/api/workouts/suggestions/mona%40example.com')
      .then((response) => {
        if (!active) return;
        setSuggestions(response.suggestions);
      })
      .catch(() => {
        if (!active) return;
        setError('Unable to load workout suggestions right now.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return <section className="card h-100"><div className="card-body"><h2 className="h4">Workout suggestions</h2>{loading ? <p role="status">Loading workout suggestions…</p> : error ? <p role="alert">{error}</p> : suggestions.length === 0 ? <p>No workout suggestions yet.</p> : <ul className="list-group">{suggestions.map((workout) => <li key={workout._id} className="list-group-item"><strong>{workout.title}</strong><p className="mb-0 text-muted">{workout.reason}</p></li>)}</ul>}</div></section>;
}
