import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';

type Profile = { _id: string; name: string; email: string; fitnessGoal: string; team?: { name?: string; mascot?: string } };
type ProfileResponse = { profiles: Profile[] };

export default function Profiles() {
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    getJson<ProfileResponse>('/api/profiles')
      .then((response) => {
        if (!active) return;
        setProfiles(response.profiles);
      })
      .catch(() => {
        if (!active) return;
        setError('Unable to load profiles right now.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return <section className="card h-100"><div className="card-body"><h2 className="h4">User profiles</h2>{loading ? <p role="status">Loading profiles…</p> : error ? <p role="alert">{error}</p> : profiles.length === 0 ? <p>No profiles yet.</p> : <ul className="list-group">{profiles.map((profile) => <li key={profile._id} className="list-group-item"><strong>{profile.name}</strong> · {profile.fitnessGoal}<div className="text-muted small">{profile.email}{profile.team?.name ? ` · ${profile.team.name}` : ''}</div></li>)}</ul>}</div></section>;
}
