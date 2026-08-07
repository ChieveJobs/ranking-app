import { Routes, Route } from "react-router-dom";
import RankingPage from "./pages/RankingPage";
import ListsPage from "./pages/ListsPage";
import LoginPage from "./pages/LoginPage";
import LandingPage from "./pages/LandingPage";
import AuthGate from "./components/AuthGate";
import AppLayout from "./components/AppLayout";

export default function App() {
  return (
    <Routes>
      <Route path='/' element={<LandingPage />} />
      <Route path='/login' element={<LoginPage />} />

      <Route element={<AuthGate />}>
        <Route element={<AppLayout />}>
          <Route path='/app' element={<ListsPage />} />
          <Route path='/app/lists/:listId' element={<RankingPage />} />
        </Route>
      </Route>
    </Routes>
  );
}
