import { matchPath, Routes, Route, useLocation } from 'react-router-dom';
import Header from './components/Header';
import PromoBanner from './components/PromoBanner';
import GamesPage from './components/GamesPage';
import HomeStartup from './components/HomeStartup';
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
import GuestHomePage from './pages/GuestHomePage';
import AuthPage from './pages/AuthPage';
import CompleteGoogleProfile from './pages/CompleteGoogleProfile';
import Footer from './components/Footer';
import ScrollToTop from './components/ScrollToTop';
import RequireGameAccount from './components/RequireGameAccount';
import { useAuth } from './context/AuthContext';
import { SIGN_IN_PATH, SIGN_UP_PATH } from './lib/authRoutes';
import './App.css';

const OWN_LAYOUT_ROUTES = ['/geowager', '/checkers', SIGN_IN_PATH, SIGN_UP_PATH];

function App() {
  const location = useLocation();
  const { user, loading, profileSetup } = useAuth();
  const isHome = Boolean(matchPath('/', location.pathname));
  const hasAccount = Boolean(user && !user.is_anonymous);
  const checkingProfile = hasAccount && profileSetup === 'loading';
  const homePending = loading || checkingProfile;
  const usesOwnLayout = OWN_LAYOUT_ROUTES.some((path) => matchPath(path, location.pathname));
  const showChrome = !usesOwnLayout && (!isHome || (!homePending && hasAccount));

  let home = <GuestHomePage />;
  if (homePending) {
    home = (
      <main className="home-startup-base">
        <span className="home-startup-status" role="status">Checking your session…</span>
      </main>
    );
  } else if (hasAccount) {
    home = (
      <div className="page-content home-content">
        <PromoBanner />
        <GamesPage />
      </div>
    );
  }

  if (hasAccount && profileSetup !== 'complete' && !(isHome && checkingProfile)) {
    if (profileSetup === 'pending') return <CompleteGoogleProfile />;
    return <main className="game-access-status" role="status">
      {profileSetup === 'error' ? 'Unable to load your account. Please refresh and try again.' : 'Checking your account…'}
    </main>;
  }

  return (
    <div className="app">
      <ScrollToTop />
      {showChrome && <Header />}
      <Routes>
        <Route path="/" element={home} />
        <Route path={SIGN_IN_PATH} element={<AuthPage key="signin" mode="signin" />} />
        <Route path={SIGN_UP_PATH} element={<AuthPage key="signup" mode="signup" />} />
        <Route path="/games" element={<div className="page-content home-content"><GamesPage /></div>} />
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
      {isHome && <HomeStartup pending={homePending} />}
    </div>
  );
}

export default App;
