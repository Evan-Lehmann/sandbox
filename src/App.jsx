import { Routes, Route } from 'react-router-dom';
import Header from './components/Header';
import PromoBanner from './components/PromoBanner';
import GamesPage from './components/GamesPage';
import LeaderboardPage from './pages/LeaderboardPage';
import GeoWagerPage from './pages/GeoWagerPage';
import DepositPage from './pages/DepositPage';
import HelpCenterPage from './pages/HelpCenterPage';
import TermsPage from './pages/TermsPage';
import PrivacyPage from './pages/PrivacyPage';
import ResponsibleGamingPage from './pages/ResponsibleGamingPage';
import FairnessPage from './pages/FairnessPage';
import Footer from './components/Footer';
import ScrollToTop from './components/ScrollToTop';
import PromotionsPage from './pages/PromotionsPage';
import './App.css';

function App() {
  return (
    <div className="app">
      <ScrollToTop />
      <Header />
      <Routes>
        <Route
          path="/"
          element={
            <div className="page-content">
              <PromoBanner />
              <GamesPage />
            </div>
          }
        />
        <Route path="/leaderboard" element={<LeaderboardPage />} />
        <Route path="/geowager" element={<GeoWagerPage />} />
        <Route path="/deposit" element={<DepositPage />} />
        <Route path="/help" element={<HelpCenterPage />} />
        <Route path="/terms" element={<TermsPage />} />
        <Route path="/privacy" element={<PrivacyPage />} />
        <Route path="/responsible-gaming" element={<ResponsibleGamingPage />} />
        <Route path="/fairness" element={<FairnessPage />} />
        <Route path="/promotions" element={<PromotionsPage />} />
      </Routes>
      <Footer />
    </div>
  );
}

export default App;