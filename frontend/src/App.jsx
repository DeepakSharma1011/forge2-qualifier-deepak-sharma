import { BrowserRouter, Routes, Route } from 'react-router-dom';
import BoardsPage from './pages/BoardsPage';
import BoardView from './pages/BoardView';
import './index.css';

export default function App() {
  return (
    <BrowserRouter>
      <div className="app-layout">
        <header className="app-header">
          <a href="/" className="app-header__logo">
            <span className="app-header__logo-icon">⚡</span>
            FlowBoard
          </a>
          <div className="app-header__actions">
            <span style={{ fontSize: 'var(--font-size-xs)', color: 'var(--text-tertiary)' }}>
              Kanban Project Manager
            </span>
          </div>
        </header>
        <main className="app-main">
          <Routes>
            <Route path="/" element={<BoardsPage />} />
            <Route path="/boards/:boardId" element={<BoardView />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}
