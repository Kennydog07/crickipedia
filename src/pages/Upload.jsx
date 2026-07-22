import { useEffect, useState } from 'react';
import { supabase } from '../supabaseClient.js';

const MOMENT_TYPES = ['six', 'four', 'wicket', 'catch', 'run_out', 'appeal', 'fifty', 'century', 'duck', 'funny', 'other'];

export default function Upload() {
  const [players, setPlayers] = useState([]);
  const [matches, setMatches] = useState([]);
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [matchId, setMatchId] = useState('');
  const [momentType, setMomentType] = useState('six');
  const [caption, setCaption] = useState('');
  const [selectedPlayers, setSelectedPlayers] = useState([]);
  const [uploadedBy, setUploadedBy] = useState('');
  const [saving, setSaving] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    async function load() {
      const { data: p } = await supabase.from('players').select('*').order('name');
      setPlayers(p || []);
      const { data: m } = await supabase.from('matches').select('*').order('match_date', { ascending: false });
      setMatches(m || []);
    }
    load();
  }, []);

  function onFileChange(e) {
    const f = e.target.files[0];
    setFile(f);
    setPreview(f ? URL.createObjectURL(f) : null);
  }

  function togglePlayer(playerId) {
    setSelectedPlayers((cur) =>
      cur.includes(playerId) ? cur.filter((id) => id !== playerId) : [...cur, playerId]
    );
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!file || selectedPlayers.length === 0) return;
    setSaving(true);

    const path = `${Date.now()}-${file.name}`;
    const { error: uploadError } = await supabase.storage.from('moment-photos').upload(path, file);
    if (uploadError) {
      alert('Upload failed: ' + uploadError.message);
      setSaving(false);
      return;
    }
    const { data: urlData } = supabase.storage.from('moment-photos').getPublicUrl(path);

    const { data: moment, error: momentError } = await supabase
      .from('moments')
      .insert({
        match_id: matchId || null,
        photo_url: urlData.publicUrl,
        moment_type: momentType,
        caption,
        uploaded_by: uploadedBy,
      })
      .select()
      .single();

    if (momentError) {
      alert('Save failed: ' + momentError.message);
      setSaving(false);
      return;
    }

    await supabase.from('moment_players').insert(
      selectedPlayers.map((playerId) => ({ moment_id: moment.id, player_id: playerId }))
    );

    setSaving(false);
    setDone(true);
  }

  if (done) {
    return (
      <div className="scorebook-page">
        <h2>Moment saved.</h2>
        <p>It's in the ledger — check the player's page or the home feed.</p>
        <button className="btn" onClick={() => window.location.reload()}>
          Add another
        </button>
      </div>
    );
  }

  return (
    <div>
      <p className="eyebrow">New entry</p>
      <h1>Add a moment</h1>
      <p style={{ maxWidth: 520, color: '#444' }}>
        Upload the photo, say what happened, tag who was involved. That's it — the stats build themselves.
      </p>

      <form onSubmit={handleSubmit} style={{ maxWidth: 480 }}>
        <label>Photo</label>
        <input type="file" accept="image/*" capture="environment" onChange={onFileChange} />
        {preview && (
          <img src={preview} alt="preview" style={{ width: '100%', marginTop: '0.8rem', aspectRatio: '4/3', objectFit: 'cover' }} />
        )}

        <label>Match</label>
        <select value={matchId} onChange={(e) => setMatchId(e.target.value)}>
          <option value="">— no match linked —</option>
          {matches.map((m) => (
            <option key={m.id} value={m.id}>
              vs {m.opponent} · {m.match_date}
            </option>
          ))}
        </select>

        <label>What happened?</label>
        <select value={momentType} onChange={(e) => setMomentType(e.target.value)}>
          {MOMENT_TYPES.map((t) => (
            <option key={t} value={t}>{t.replace('_', ' ')}</option>
          ))}
        </select>

        <label>Caption</label>
        <input value={caption} onChange={(e) => setCaption(e.target.value)} placeholder="e.g. Dave's six into the car park" />

        <label>Who's involved? (tap to select)</label>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginTop: '0.4rem' }}>
          {players.map((p) => (
            <button
              type="button"
              key={p.id}
              onClick={() => togglePlayer(p.id)}
              className={selectedPlayers.includes(p.id) ? 'btn' : 'btn ghost'}
              style={{ fontSize: '0.78rem', padding: '0.4rem 0.8rem' }}
            >
              {p.name}
            </button>
          ))}
        </div>

        <label>Your name</label>
        <input value={uploadedBy} onChange={(e) => setUploadedBy(e.target.value)} placeholder="Who's logging this?" />

        <div style={{ marginTop: '1.5rem' }}>
          <button className="btn" type="submit" disabled={saving}>
            {saving ? 'Saving…' : 'Save moment'}
          </button>
        </div>
      </form>
    </div>
  );
}
