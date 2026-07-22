import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { supabase } from '../supabaseClient.js';

export default function PlayerProfile() {
  const { id } = useParams();
  const [player, setPlayer] = useState(null);
  const [stats, setStats] = useState(null);
  const [moments, setMoments] = useState([]);

  useEffect(() => {
    async function load() {
      const { data: p } = await supabase.from('players').select('*').eq('id', id).single();
      setPlayer(p);

      const { data: s } = await supabase.from('season_stats').select('*').eq('player_id', id).single();
      setStats(s);

      const { data: m } = await supabase
        .from('moment_players')
        .select('moments(*, matches(opponent, match_date))')
        .eq('player_id', id);
      setMoments((m || []).map((row) => row.moments).filter(Boolean));
    }
    if (id) load();
  }, [id]);

  if (!player) return <p className="eyebrow">Turning the pages…</p>;

  return (
    <div>
      <p className="eyebrow">Player page</p>
      <div className="scorebook-page">
        <figure className="polaroid">
          <img src={player.avatar_url || ''} alt={player.name} />
          <figcaption>{player.name}, {player.role}</figcaption>
        </figure>

        <h1>{player.name}</h1>
        <p className="eyebrow">{player.role}</p>
        {player.bio && <p>{player.bio}</p>}

        <div style={{ clear: 'both', paddingTop: '1rem' }}>
          <table className="stat-ledger">
            <thead>
              <tr>
                <th>Sixes</th>
                <th>Fours</th>
                <th>Wickets</th>
                <th>Catches</th>
                <th>Moments logged</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>{stats?.sixes ?? 0}</td>
                <td>{stats?.fours ?? 0}</td>
                <td>{stats?.wickets ?? 0}</td>
                <td>{stats?.catches ?? 0}</td>
                <td>{stats?.total_moments ?? 0}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <h2 style={{ marginTop: '2.5rem' }}>Gallery</h2>
      {moments.length === 0 && <p className="eyebrow">No photos tagged yet.</p>}
      <div className="card-grid">
        {moments.map((m) => (
          <div className="player-card" key={m.id}>
            <img src={m.photo_url} className="moment-photo" alt={m.caption} />
            <span className="moment-type-tag">{m.moment_type.replace('_', ' ')}</span>
            <p style={{ fontSize: '0.85rem' }}>{m.caption}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
