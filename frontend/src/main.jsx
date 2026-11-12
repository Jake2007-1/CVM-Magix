import { createRoot } from 'react-dom/client'
import { BrowserRouter, Route, Routes } from "react-router";
import './css/global.css'
import Login from './pages/login';
import Lobby from './pages/lobby';
import GamePVP from './pages/gamePVP';
import GameTraining from './pages/gameTraining';

createRoot(document.getElementById('root')).render(
    <BrowserRouter>
        <Routes>
            <Route path="/" element={<Login />} />
            <Route path="/lobby" element={<Lobby />} />
            <Route path="/gamePVP" element={<GamePVP />} />
            <Route path="/gameTraining" element={<GameTraining />} />

        </Routes>
    </BrowserRouter>
)
