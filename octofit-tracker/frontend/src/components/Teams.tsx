import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';

type Team = { _id: string; name: string; mascot: string; members: string[] };
type TeamResponse = { teams: Team[] };

export default function Teams() {
  const [teams, setTeams] = useState<Team[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    getJson<TeamResponse>('/api/teams')
      .then((response) => {
        if (!active) return;
        setTeams(response.teams);
      })
      .catch(() => {
        if (!active) return;
        setError('Unable to load teams right now.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return <section className="card h-100"><div className="card-body"><h2 className="h4">Teams</h2>{loading ? <p role="status">Loading teams…</p> : error ? <p role="alert">{error}</p> : teams.length === 0 ? <p>No teams yet.</p> : <ul className="list-group">{teams.map((team) => <li key={team._id} className="list-group-item"><strong>{team.name}</strong> ({team.mascot}) · {team.members.length} members</li>)}</ul>}</div></section>;
}
