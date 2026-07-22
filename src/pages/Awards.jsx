import { useEffect, useState } from 'react';
import { supabase } from '../supabaseClient.js';

export default function Awards() {
  const [stats, setStats] = useState([]);
  const [sledges, setSledges] = useState([]);

  useEffect(() => {
    async function load() {
      const { data: s } = await supabase.from('season_stats').select('*');
      setStats(s || []);
      const { data: sl } = await supabase
        .from('sledges')
        .select('*, players(name)')
        .order('votes', { ascending: false })
        .limit(1);
      setSledges(sl || []);
    }
    load();
  }, []);

  const topBy = (key) =>
    [...stats].sort((a, b) => (b[key] || 0) - (a[key] || 0))[0];

  const sixesLeader = topBy('sixes');
  const wicketsLeader = topBy('wickets');
  const catchesLeader = topBy('catches');
  const mostPhotographed = topBy('total_moments');

  const awards = [
    { title: 'Most Sixes', winner: sixesLeader, valueKey: 'sixes', unit: 'sixes' },
    { title: 'Most Wickets', winner: wicketsLeader, valueKey: 'wickets', unit: 'wickets' },
    { title: 'Safest Hands', winner: catchesLeader, valueKey: 'catches', unit: 'catches' },
    { title: 'Most Photographed', winner: mostPhotographed, valueKey: 'total_moments', unit: 'moments' },
  ];

  return (
    <div>
      <p className="eyebrow">End of season</p>
      <h1>Awards</h1>
      <p style={{ maxWidth: 520, color: '#444' }}>
        Generated straight from the moments the club has tagged all season. No committee required.
      </p>

      <div className="card-grid">
        {awards.map((a) => (
          <div className="player-card" key={a.title}>
            <span className="eyebrow">{a.title}</span>
            <h3 style={{ marginTop: '0.5rem' }}>
              {a.winner?.name || '— not yet decided —'}
            </h3>
            {a.winner && (
              <p className="eyebrow" style={{ color: '#777' }}>
                {a.winner[a.valueKey] || 0} {a.unit}
              </p>
            )}
          </div>
        ))}
      </div>

      <h2 style={{ marginTop: '2.5rem' }}>Sledge of the season</h2>
      {sledges.length === 0 && (
        <p className="eyebrow">No sledges logged yet — this one's optional and just for fun.</p>
      )}
      {sledges.map((s) => (
        <blockquote key={s.id} style={{ fontFamily: 'var(--display)', fontStyle: 'italic', fontSize: '1.3rem', borderLeft: '3px solid var(--tan)', paddingLeft: '1rem' }}>
          "{s.line}"
          <footer className="eyebrow" style={{ marginTop: '0.4rem' }}>— {s.players?.name}, {s.votes} votes</footer>
        </blockquote>
      ))}
    </div>
  );
}
