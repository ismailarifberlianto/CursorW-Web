import { Routes, Route } from 'react-router';
import Home from './pages/Home.jsx';
import Join from './pages/Join.jsx';
import Lobby from './pages/Lobby.jsx';
import Game from './pages/Game.jsx';
import Results from './pages/Results.jsx';
import ErrorToast from './components/ErrorToast.jsx';

export default function App() {
  return (
    <div className="bg-stage min-h-screen">
      <ErrorToast />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/join" element={<Join />} />
        <Route path="/lobby/:code" element={<Lobby />} />
        <Route path="/game/:code" element={<Game />} />
        <Route path="/results/:code" element={<Results />} />
      </Routes>
    </div>
  );
}
