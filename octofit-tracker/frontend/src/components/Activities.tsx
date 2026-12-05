import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';

type Activity = { _id: string; type: string; minutes: number; points: number; occurredAt: string };
type ActivityResponse = { activities: Activity[] };

export default function Activities() {
  const [activities, setActivities] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    getJson<ActivityResponse>('/api/activities')
      .then((response) => {
        if (!active) return;
        setActivities(response.activities);
      })
      .catch(() => {
        if (!active) return;
        setError('Unable to load activities right now.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return <section className="card h-100"><div className="card-body"><h2 className="h4">Activities</h2>{loading ? <p role="status">Loading activities…</p> : error ? <p role="alert">{error}</p> : activities.length === 0 ? <p>No activities yet.</p> : <ul className="list-group">{activities.map((activity) => <li key={activity._id} className="list-group-item d-flex justify-content-between"><span>{activity.type}</span><span>{activity.minutes} min · {activity.points} pts</span></li>)}</ul>}</div></section>;
}
