import { Routes, Route, Link } from 'react-router-dom';
import Home from './pages/Home.jsx';
import Players from './pages/Players.jsx';
import PlayerProfile from './pages/PlayerProfile.jsx';
import Upload from './pages/Upload.jsx';
import Awards from './pages/Awards.jsx';

export default function App() {
  return (
    <div>
      <header className="topbar">
        <Link to="/" className="wordmark-group">
          <img src="/logo.jpg" alt="Ringmer Cricket Club" className="club-logo" />
          <span className="wordmark">
            Crik<span>i</span>pedia
          </span>
        </Link>
        <nav>
          <Link to="/players">Players</Link>
          <Link to="/upload">Add a moment</Link>
          <Link to="/awards">Awards</Link>
        </nav>
      </header>
      <main className="wrap">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/players" element={<Players />} />
          <Route path="/players/:id" element={<PlayerProfile />} />
          <Route path="/upload" element={<Upload />} />
          <Route path="/awards" element={<Awards />} />
        </Routes>
      </main>
    </div>
  );
}
