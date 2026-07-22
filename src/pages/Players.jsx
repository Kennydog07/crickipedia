import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../supabaseClient.js';

export default function Players() {
  const [players, setPlayers] = useState([]);
  const [name, setName] = useState('');
  const [role, setRole] = useState('allrounder');
  const [showForm, setShowForm] = useState(false);

  async function load() {
    const { data } = await supabase.from('players').select('*').order('name');
    setPlayers(data || []);
  }

  useEffect(() => { load(); }, []);

  async function addPlayer(e) {
    e.preventDefault();
    if (!name.trim()) return;
    await supabase.from('players').insert({ name, role });
    setName('');
    setShowForm(false);
    load();
  }

  return (
    <div>
      <p className="eyebrow">The squad</p>
      <h1>Players</h1>

      {!showForm && (
        <button className="btn ghost" onClick={() => setShowForm(true)}>
          + Add a player
        </button>
      )}

      {showForm && (
        <form onSubmit={addPlayer} style={{ maxWidth: 360, marginTop: '1rem' }}>
          <label>Name</label>
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Dave Wilkins" />
          <label>Role</label>
          <select value={role} onChange={(e) => setRole(e.target.value)}>
            <option value="batter">Batter</option>
            <option value="bowler">Bowler</option>
            <option value="allrounder">Allrounder</option>
            <option value="wicketkeeper">Wicketkeeper</option>
          </select>
          <div style={{ marginTop: '1rem', display: 'flex', gap: '0.6rem' }}>
            <button className="btn" type="submit">Save</button>
            <button className="btn ghost" type="button" onClick={() => setShowForm(false)}>Cancel</button>
          </div>
        </form>
      )}

      {players.length === 0 && (
        <div className="empty-state" style={{ marginTop: '2rem' }}>
          No players yet. Add the squad to get started.
        </div>
      )}

      <div className="card-grid">
        {players.map((p) => (
          <Link to={`/players/${p.id}`} key={p.id} className="player-card">
            <img src={p.avatar_url || ''} alt={p.name} />
            <h3>{p.name}</h3>
            <span className="role">{p.role}</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
