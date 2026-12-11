import { matchPath, Routes, Route, useLocation } from 'react-router-dom';
import Header from './components/Header';
import PromoBanner from './components/PromoBanner';
import GamesPage from './components/GamesPage';
import LeaderboardPage from './pages/LeaderboardPage';
import GeoWagerPage from './pages/GeoWagerPage';
import CheckersPage from './pages/CheckersPage';
import DepositPage from './pages/DepositPage';
import HelpCenterPage from './pages/HelpCenterPage';
import TermsPage from './pages/TermsPage';
import PrivacyPage from './pages/PrivacyPage';
import ResponsibleGamingPage from './pages/ResponsibleGamingPage';
import FairnessPage from './pages/FairnessPage';
import PromotionsPage from './pages/PromotionsPage';
import Footer from './components/Footer';
import ScrollToTop from './components/ScrollToTop';
import RequireGameAccount from './components/RequireGameAccount';
import './App.css';

// routes using the full BetOnline-style game shell — header AND footer
// both hide, replaced entirely by the game's own minimal in-match bar
// (see GameShell.jsx). Single list since a route is always fully "in
// the shell" or not — no case where header/footer hide independently.
const FULL_SHELL_ROUTES = ['/geowager', '/checkers'];

function App() {
  const location = useLocation();
  const showChrome = !FULL_SHELL_ROUTES.some((path) => matchPath(path, location.pathname));

  return (
    <div className="app">
      <ScrollToTop />
      {showChrome && <Header />}
      <Routes>
        <Route
          path="/"
          element={
            <div className="page-content home-content">
              <PromoBanner />
              <GamesPage />
            </div>
          }
        />
        <Route path="/leaderboard" element={<LeaderboardPage />} />
        <Route element={<RequireGameAccount />}>
          <Route path="/geowager" element={<GeoWagerPage />} />
          <Route path="/checkers" element={<CheckersPage />} />
        </Route>
        <Route path="/deposit" element={<DepositPage />} />
        <Route path="/help" element={<HelpCenterPage />} />
        <Route path="/terms" element={<TermsPage />} />
        <Route path="/privacy" element={<PrivacyPage />} />
        <Route path="/responsible-gaming" element={<ResponsibleGamingPage />} />
        <Route path="/fairness" element={<FairnessPage />} />
        <Route path="/promotions" element={<PromotionsPage />} />
      </Routes>
      {showChrome && <Footer />}
    </div>
  );
}

export default App;
