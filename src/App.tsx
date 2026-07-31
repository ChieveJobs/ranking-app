import { Routes, Route } from "react-router-dom";
import RankingPage from "./pages/RankingPage";
import LoginPage from "./pages/LoginPage";
import LandingPage from "./pages/LandingPage";
import AuthGate from "./components/AuthGate";

export default function App() {
  return (
    <Routes>
      <Route path='/' element={<LandingPage />} />
      <Route path='/login' element={<LoginPage />} />

      <Route
        path='/app'
        element={
          <AuthGate>
            <RankingPage />
          </AuthGate>
        }
      />
    </Routes>
  );
}
