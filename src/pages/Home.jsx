import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../supabaseClient.js';

export default function Home() {
  const [moments, setMoments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const { data } = await supabase
        .from('moments')
        .select('*, matches(opponent, match_date), moment_players(player_id, players(id, name))')
        .order('created_at', { ascending: false })
        .limit(12);
      setMoments(data || []);
      setLoading(false);
    }
    load();
  }, []);

  return (
    <div>
      <p className="eyebrow">Ringmer Cricket Club — living almanac</p>
      <h1 style={{ fontSize: '2.4rem' }}>The club, written in photos.</h1>
      <p style={{ maxWidth: 560, color: '#444' }}>
        Every six, wicket, and dropped catch — tagged by whoever was holding a phone.
        Anyone on the team can add a moment. The stats build themselves.
      </p>

      {loading && <p className="eyebrow">Loading the ledger…</p>}

      {!loading && moments.length === 0 && (
        <div className="empty-state" style={{ marginTop: '2rem' }}>
          No moments logged yet. Be the first —{' '}
          <Link to="/upload" style={{ textDecoration: 'underline' }}>add one</Link>.
        </div>
      )}

      <div className="card-grid">
        {moments.map((m) => (
          <div className="player-card" key={m.id}>
            <img src={m.photo_url} className="moment-photo" alt={m.caption || m.moment_type} />
            <span className="moment-type-tag">{m.moment_type.replace('_', ' ')}</span>
            <h3 style={{ marginTop: '0.6rem', fontSize: '1rem' }}>{m.caption || '—'}</h3>
            <p className="eyebrow" style={{ color: '#777' }}>
              {m.matches?.opponent ? `vs ${m.matches.opponent}` : ''}{' '}
              {m.matches?.match_date ? `· ${m.matches.match_date}` : ''}
            </p>
            <p style={{ fontSize: '0.82rem', margin: 0 }}>
              {m.moment_players?.map((mp) => (
                <Link key={mp.player_id} to={`/players/${mp.player_id}`} style={{ textDecoration: 'underline' }}>
                  {mp.players?.name}
                </Link>
              ))}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
