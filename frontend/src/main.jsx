// Point d'entrée de l'application React et configuration du routeur
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Route, Routes } from "react-router";
import './css/global.css'
import Login from './pages/login';
import Lobby from './pages/lobby';
import GamePVP from './pages/gamePVP';

// Monte l'application dans la balise #root et associe chaque URL à sa page
createRoot(document.getElementById('root')).render(
    <BrowserRouter>
        <Routes>
            {/* Page de connexion par défaut */}
            <Route path="/" element={<Login />} />
            {/* Salon principal (matchmaking, chat et observation) */}
            <Route path="/lobby" element={<Lobby />} />
            {/* Plateau de jeu PVP / Entraînement */}
            <Route path="/gamePVP" element={<GamePVP />} />
        </Routes>
    </BrowserRouter>
)
