import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';

type LeaderboardEntry = { teamName: string; totalPoints: number; rank: number };
type LeaderboardResponse = { leaderboard: LeaderboardEntry[] };

export default function Leaderboard() {
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    getJson<LeaderboardResponse>('/api/leaderboard')
      .then((response) => {
        if (!active) return;
        setEntries(response.leaderboard);
      })
      .catch(() => {
        if (!active) return;
        setError('Unable to load leaderboard right now.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return <section className="card h-100"><div className="card-body"><h2 className="h4">Leaderboard</h2>{loading ? <p role="status">Loading leaderboard…</p> : error ? <p role="alert">{error}</p> : entries.length === 0 ? <p>No leaderboard scores yet.</p> : <ol className="list-group list-group-numbered">{entries.map((entry) => <li key={`${entry.teamName}-${entry.rank}`} className="list-group-item d-flex justify-content-between"><span>{entry.teamName}</span><strong>{entry.totalPoints}</strong></li>)}</ol>}</div></section>;
}
