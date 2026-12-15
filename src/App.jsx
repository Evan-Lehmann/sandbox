import { matchPath, Navigate, Routes, Route, useLocation } from 'react-router-dom';
import Header from './components/Header';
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
import GuestHomePage from './pages/GuestHomePage';
import AuthPage from './pages/AuthPage';
import CompleteGoogleProfile from './pages/CompleteGoogleProfile';
import AccountCheckPage from './pages/AccountCheckPage';
import Footer from './components/Footer';
import ScrollToTop from './components/ScrollToTop';
import RequireAccount from './components/RequireAccount';
import { useAuth } from './context/AuthContext';
import { SIGN_IN_PATH, SIGN_UP_PATH } from './lib/authRoutes';
import { initialGoogleCallback } from './lib/supabase';
import './App.css';

const OWN_LAYOUT_ROUTES = ['/geowager', '/checkers', SIGN_IN_PATH, SIGN_UP_PATH];

function App() {
  const location = useLocation();
  const { user, isAuthenticated, loading, authEvent, sessionStatus, profileSetup, showGoogleSetup } = useAuth();
  const isHome = Boolean(matchPath('/', location.pathname));
  const isSignIn = Boolean(matchPath(SIGN_IN_PATH, location.pathname));
  const isAuthEntry = isSignIn || Boolean(matchPath(SIGN_UP_PATH, location.pathname));
  const googleCallback = isSignIn && location.key === 'default' ? initialGoogleCallback : null;
  const isLobby = isAuthenticated && (isHome || Boolean(matchPath('/games', location.pathname)));
  const usesOwnLayout = OWN_LAYOUT_ROUTES.some((path) => matchPath(path, location.pathname));
  const accountCheckFailed = sessionStatus === 'error' || (isAuthenticated && profileSetup === 'error');
  const checkingAccount = loading || (isAuthenticated && profileSetup === 'loading');
  const signedOutGoogleReturn = googleCallback && (authEvent === 'SIGNED_OUT'
    || (googleCallback.resumed && !loading && sessionStatus === null));

  if (isAuthenticated && showGoogleSetup) {
    return <CompleteGoogleProfile key={user.id} />;
  }

  const showGuestHome = signedOutGoogleReturn || (googleCallback?.resumed && checkingAccount)
    || (isHome && !accountCheckFailed && (!isAuthenticated || checkingAccount));

  if (showGuestHome) {
    return (
      <div className="app">
        <ScrollToTop />
        <GuestHomePage />
        {signedOutGoogleReturn && <Navigate to="/" replace />}
      </div>
    );
  }

  if ((loading && isAuthEntry) || sessionStatus === 'loading' || sessionStatus === 'error'
    || (isAuthenticated && profileSetup !== 'complete')) {
    return <AccountCheckPage failed={accountCheckFailed} />;
  }

  return (
    <div className={isLobby ? 'app app--lobby' : 'app'}>
      <ScrollToTop />
      {!usesOwnLayout && <Header lobby={isLobby} />}
      <Routes>
        <Route path="/" element={<GamesPage />} />
        <Route path={SIGN_IN_PATH} element={<AuthPage key="signin" mode="signin" googleCallback={googleCallback} />} />
        <Route path={SIGN_UP_PATH} element={<AuthPage key="signup" mode="signup" />} />
        <Route element={<RequireAccount />}>
          <Route path="/games" element={<GamesPage />} />
          <Route path="/geowager" element={<GeoWagerPage />} />
          <Route path="/checkers" element={<CheckersPage />} />
          <Route path="/leaderboard" element={<LeaderboardPage />} />
          <Route path="/promotions" element={<PromotionsPage />} />
          <Route path="/deposit" element={<DepositPage />} />
        </Route>
        <Route path="/help" element={<HelpCenterPage />} />
        <Route path="/terms" element={<TermsPage />} />
        <Route path="/privacy" element={<PrivacyPage />} />
        <Route path="/responsible-gaming" element={<ResponsibleGamingPage />} />
        <Route path="/fairness" element={<FairnessPage />} />
      </Routes>
      {!usesOwnLayout && <Footer />}
    </div>
  );
}

export default App;
