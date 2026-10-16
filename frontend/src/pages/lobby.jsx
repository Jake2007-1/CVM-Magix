import { useState } from "react";
import { useNavigate } from "react-router";
import lobbyBackground from "../assets/img/backgrounds/lobby_background.png";

export default function Lobby() {
    const navigate = useNavigate();
    const [showErrorMessage, setShowErrorMessage] = useState(false);

    const handleLogout = () => {
        fetch("/api/logout.php")
          .then(reponse => reponse.json())
          .then(result => {
              if (result == "INVALID_KEY") {
                  setShowErrorMessage(true);
              } else {
                  navigate("/");
              }
          })
          .catch(() => {
              setShowErrorMessage(true);
          });
    };

    return (
        <div className="relative w-screen h-screen overflow-hidden bg-stone-950 select-none">
            {/* Scène avec arrière-plan et boutons verrouillés sur les tables */}
            <div className="absolute inset-0 overflow-hidden flex items-center justify-center pointer-events-none">
                <div 
                    className="relative pointer-events-auto"
                    style={{
                        width: "max(100vw, calc(100vh * 1.75))",
                        height: "max(100vh, calc(100vw / 1.75))",
                    }}
                >
                    {/* Arrière-plan du lobby */}
                    <img 
                        src={lobbyBackground} 
                        alt="Lobby Magix" 
                        className="w-full h-full object-cover select-none pointer-events-none"
                    />

                    {/* Voile sombre pour sublimer les contrastes et les flammes */}
                    <div className="absolute inset-0 bg-gradient-to-b from-black/80 via-black/35 to-black/80 pointer-events-none" />

                    {/* Bouton "Jouer" par-dessus la table de gauche */}
                    <div 
                        className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center z-20 group"
                        style={{ left: "28.5%", top: "67%" }}
                    >
                        {/* Halo lumineux au-dessus de la flamme de la table */}
                        <div className="w-32 h-32 rounded-full bg-amber-500/20 blur-xl absolute -top-8 pointer-events-none group-hover:bg-amber-400/35 transition-all duration-300" />
                        
                        <div className="mb-2 px-3 py-0.5 rounded-full bg-stone-950/80 border border-amber-500/40 text-[11px] font-magix tracking-wider text-amber-300 uppercase shadow-md backdrop-blur-xs">
                            Table de Duel
                        </div>

                        <button 
                            type="button"
                            className="px-9 py-3 rounded-xl font-magix font-extrabold text-sm sm:text-base tracking-widest uppercase text-stone-950 bg-gradient-to-r from-amber-500 via-amber-400 to-yellow-500 hover:from-amber-400 hover:via-yellow-300 hover:to-amber-300 border-2 border-amber-300/70 shadow-[0_0_25px_rgba(245,158,11,0.5),0_0_50px_rgba(245,158,11,0.25)] hover:shadow-[0_0_35px_rgba(245,158,11,0.8),0_0_60px_rgba(245,158,11,0.45)] hover:scale-105 active:scale-95 transition-all duration-200 cursor-pointer"
                        >
                            Jouer
                        </button>
                    </div>

                    {/* Bouton "Pratique" par-dessus la table de droite */}
                    <div 
                        className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center z-20 group"
                        style={{ left: "73.5%", top: "67%" }}
                    >
                        {/* Halo lumineux au-dessus de la flamme de la table */}
                        <div className="w-32 h-32 rounded-full bg-amber-600/15 blur-xl absolute -top-8 pointer-events-none group-hover:bg-amber-500/25 transition-all duration-300" />

                        <div className="mb-2 px-3 py-0.5 rounded-full bg-stone-950/80 border border-amber-600/40 text-[11px] font-magix tracking-wider text-amber-300/80 uppercase shadow-md backdrop-blur-xs">
                            Table d'Entraînement
                        </div>

                        <button 
                            type="button"
                            className="px-9 py-3 rounded-xl font-magix font-extrabold text-sm sm:text-base tracking-widest uppercase text-amber-200 bg-stone-950/85 hover:bg-stone-900 border-2 border-amber-500/60 hover:border-amber-400 shadow-[0_0_20px_rgba(0,0,0,0.8),0_0_25px_rgba(217,119,6,0.25)] hover:shadow-[0_0_35px_rgba(245,158,11,0.4)] hover:scale-105 active:scale-95 transition-all duration-200 cursor-pointer backdrop-blur-md"
                        >
                            Pratique
                        </button>
                    </div>
                </div>
            </div>

            {/* En-tête : Titre Lobby au centre en haut et bouton Quitter */}
            <header className="relative z-30 flex items-center justify-between p-4 sm:p-6 pointer-events-none">
                {/* Espace gauche pour centrer parfaitement le titre */}
                <div className="w-28 sm:w-36 hidden sm:block" />

                {/* Titre central Lobby */}
                <div className="pointer-events-auto text-center mx-auto">
                    <h1 className="font-magix text-4xl sm:text-5xl md:text-6xl font-black tracking-widest text-transparent bg-clip-text bg-gradient-to-b from-amber-100 via-amber-300 to-amber-600 drop-shadow-[0_2px_15px_rgba(245,158,11,0.5)] uppercase">
                        Lobby
                    </h1>
                    <div className="flex items-center justify-center gap-3 mt-1.5">
                        <span className="h-px w-16 sm:w-24 bg-gradient-to-r from-transparent to-amber-400/60" />
                        <span className="text-amber-400 text-xs sm:text-sm font-serif">✦</span>
                        <span className="h-px w-16 sm:w-24 bg-gradient-to-l from-transparent to-amber-400/60" />
                    </div>

                    {showErrorMessage && (
                        <div className="mt-3 px-4 py-1.5 rounded-lg bg-red-950/85 border border-red-500/50 text-red-200 text-xs text-center shadow-lg flex items-center justify-center gap-2">
                            <span>⚠️</span>
                            <span>Clé invalide lors de la déconnexion</span>
                        </div>
                    )}
                </div>

                {/* Bouton Quitter (Déconnecter) placé en haut à droite */}
                <div className="pointer-events-auto">
                    <button 
                        type="button"
                        onClick={handleLogout}
                        className="px-5 py-2 sm:px-6 sm:py-2.5 rounded-xl font-magix font-bold text-xs sm:text-sm tracking-wider uppercase text-red-200 bg-stone-950/85 hover:bg-red-950/70 border border-red-800/50 hover:border-red-500/80 shadow-[0_0_15px_rgba(0,0,0,0.6)] hover:shadow-[0_0_20px_rgba(239,68,68,0.35)] hover:scale-105 active:scale-95 transition-all duration-200 cursor-pointer backdrop-blur-md flex items-center gap-2"
                    >
                        <span>Quitter</span>
                    </button>
                </div>
            </header>

            {/* Bas de l'écran : Espace réservé pour le futur Tchat au centre / bas */}
            <footer className="relative z-30 p-4 flex justify-center pointer-events-none">
                <div className="pointer-events-auto w-full max-w-lg md:max-w-xl bg-stone-950/80 backdrop-blur-md border border-amber-500/30 rounded-2xl shadow-[0_0_30px_rgba(0,0,0,0.85),0_0_15px_rgba(217,119,6,0.15)] flex flex-col overflow-hidden">
                    {/* En-tête du tchat */}
                    <div className="px-4 py-2 bg-stone-900/70 border-b border-amber-500/20 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                            <span className="font-magix text-xs font-semibold uppercase tracking-wider text-amber-200/90">
                                Salon des Mages
                            </span>
                        </div>
                        <span className="text-[10px] text-stone-400 font-mono">Tchat</span>
                    </div>

                    {/* Zone des messages (future intégration) */}
                    <div className="h-28 sm:h-32 p-3 flex flex-col justify-end text-xs text-stone-400 space-y-1.5 overflow-y-auto">
                        <div className="p-2 rounded-lg bg-stone-900/50 border border-amber-900/30 text-amber-200/70 italic text-center text-[11px]">
                            Bienvenue dans le grand hall. L'espace de discussion s'animera bientôt...
                        </div>
                                        
                    </div>

                    <form action="" method="post">
                        {/* Champ de saisie du tchat */}
                        <div className="p-2 bg-stone-900/70 border-t border-amber-500/20 flex gap-2">
                            <input 
                                type="text" 
                                placeholder="Envoyer un message au lobby..."
                                name="message"
                                className="flex-1 px-3 py-1.5 rounded-lg bg-stone-950/80 border border-amber-900/40 text-stone-300 text-xs placeholder-stone-500 focus:outline-none disabled:opacity-60 cursor-not-allowed"
                            />
                            <button 
                                type="button" 
                                className="px-3 py-1.5 rounded-lg bg-amber-600/30 border border-amber-500/30 text-amber-200/50 text-xs font-magix uppercase tracking-wider cursor-not-allowed"
                            >
                                Envoi
                            </button>
                            
                        </div>
                    </form>
                </div>
            </footer>
        </div>
    );
}

