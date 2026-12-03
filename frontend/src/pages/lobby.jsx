import { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import lobbyBackground from "../assets/img/backgrounds/lobby_background.png";
import Chat from "../components/chat";
import DeckModal from "../components/deckModal";

/**
 * Formate le résultat brut d'un log de partie en libellé et style de badge.
 */
function formatGameLogResult(rawResult) {
    if (rawResult === true || rawResult === 1) {
        return {
            label: "Victoire",
            badgeClass: "text-emerald-300 bg-emerald-950/70 border-emerald-500/50",
        };
    }

    if (rawResult === false || rawResult === 0) {
        return {
            label: "Défaite",
            badgeClass: "text-red-300 bg-red-950/70 border-red-500/50",
        };
    }

    const normalized = typeof rawResult === "string" ? rawResult.trim().toLowerCase() : "";

    if (["1", "t", "true", "victoire"].includes(normalized)) {
        return {
            label: "Victoire",
            badgeClass: "text-emerald-300 bg-emerald-950/70 border-emerald-500/50",
        };
    }

    if (["0", "f", "false", "défaite", "defaite"].includes(normalized)) {
        return {
            label: "Défaite",
            badgeClass: "text-red-300 bg-red-950/70 border-red-500/50",
        };
    }

    return {
        label: String(rawResult ?? "—"),
        badgeClass: "text-amber-200 bg-stone-900/80 border-amber-500/40",
    };
}

/**
 * Calcule le nombre de victoires, de défaites et le win rate (%) à partir des logs.
 */
function computeGameLogsStats(logs) {
    let wins = 0;
    let losses = 0;

    for (const log of logs) {
        const { label } = formatGameLogResult(log.result);
        if (label === "Victoire") {
            wins += 1;
        } else if (label === "Défaite") {
            losses += 1;
        }
    }

    const total = wins + losses;
    const rawRate = total > 0 ? (wins / total) * 100 : 0;
    const winRate = Math.round(rawRate * 10) / 10;
    const formattedWinRate = Number.isInteger(winRate)
        ? `${winRate}%`
        : `${winRate.toFixed(1)}%`;

    return { wins, losses, total, winRate, formattedWinRate };
}

/**
 * Formate un timestamp PostgreSQL en date et heure lisibles (fr-CA).
 */
function formatGameLogDate(rawDate) {
    if (!rawDate) {
        return "—";
    }

    const normalized = String(rawDate)
        .trim()
        .replace(" ", "T")
        .replace(/(\.\d{3})\d+/, "$1");
    const date = new Date(normalized);

    if (Number.isNaN(date.getTime())) {
        return String(rawDate);
    }

    return new Intl.DateTimeFormat("fr-CA", {
        dateStyle: "medium",
        timeStyle: "short",
    }).format(date);
}

/**
 * Page du salon (Lobby) : lancement de parties PVP/Entraînement, chat et observation.
 */
export default function Lobby() {
    const navigate = useNavigate();
    // Message d'erreur affiché sous le titre Lobby
    const [errorMessage, setErrorMessage] = useState("");
    const [_isSuccess, setIsSuccess] = useState(false);
    // Cible de l'animation de zoom ('pvp' | 'training' | 'observe' | null)
    const [zoomingTarget, setZoomingTarget] = useState(null);
    // Nom du joueur saisi pour le mode spectateur
    const [observePlayerName, setObservePlayerName] = useState("");
    // État du modal d'historique des parties (Game Logs)
    const [showGameLogs, setShowGameLogs] = useState(false);
    const [gameLogs, setGameLogs] = useState([]);
    const [isLoadingLogs, setIsLoadingLogs] = useState(false);
    const [isClearingLogs, setIsClearingLogs] = useState(false);
    const [gameLogsError, setGameLogsError] = useState("");
    // État du modal de gestion de deck (Changer Deck)
    const [showDeckModal, setShowDeckModal] = useState(false);
    const [deckKey, setDeckKey] = useState("");
    const [isLoadingDeckKey, setIsLoadingDeckKey] = useState(false);
    const [deckKeyError, setDeckKeyError] = useState("");

    const gameLogsStats = computeGameLogsStats(gameLogs);

    // Lance une partie PVP ou TRAINING via /api/game-auto-match.php avec animation de zoom
    const handleGame = (evt, type) => {
      evt.preventDefault();
      if (zoomingTarget) return;

      const isPvp = type === "PVP";
      setErrorMessage("");
      setZoomingTarget(isPvp ? "pvp" : "training");

      let formData = new FormData();
      formData.append("type", type);

      const startTime = Date.now();
      const minAnimationTime = 1600;

      fetch("/api/game-auto-match.php", {
              method: "POST",
              body: formData,
          })
          .then(reponse => reponse.json())
          .then(result => {
              const isValid = isPvp
                  ? (result === "JOINED_PVP" || result === "CREATED_PVP")
                  : result === "JOINED_TRAINING";

              if (isValid) {
                  setIsSuccess(true);
                  // Garantit une durée minimale pour laisser l'animation de zoom se terminer
                  const elapsed = Date.now() - startTime;
                  const remaining = Math.max(0, minAnimationTime - elapsed);
                  setTimeout(() => {
                      navigate("/gamePVP");
                  }, remaining);
              } else {
                  setZoomingTarget(null);
                  setErrorMessage(
                      isPvp
                          ? "Impossible de rejoindre la partie PVP"
                          : "Impossible de rejoindre l'entraînement"
                  );
              } 
          })
          .catch(() => {
              setZoomingTarget(null);
              setErrorMessage("Erreur de connexion au serveur de jeu");
          });
    };

    // Déconnecte le joueur côté serveur et le renvoie vers la page de connexion
    const handleLogout = () => {
        fetch("/api/logout.php")
          .then(reponse => reponse.json())
          .then(result => {
              if (result == "INVALID_KEY") {
                  setErrorMessage("Clé invalide lors de la déconnexion");
              } else {
                  navigate("/");
              }
          })
          .catch(() => {
              setErrorMessage("Erreur lors de la déconnexion");
          });
    };

    // Rejoint la partie d'un joueur en mode spectateur via /api/game-observe.php
    const handleObserve = (evt) => {
        evt?.preventDefault();
        if (zoomingTarget) return;

        const trimmedUsername = observePlayerName.trim();
        if (!trimmedUsername) {
            setErrorMessage("Veuillez entrer un nom de joueur");
            return;
        }

        setErrorMessage("");
        setZoomingTarget("observe");

        let formData = new FormData();
        formData.append("username", trimmedUsername);

        const startTime = Date.now();
        const minAnimationTime = 1600;

        fetch("/api/game-observe.php", {
                method: "POST",
                body: formData,
            })
            .then(reponse => reponse.json())
            .then(result => {
                let data = result;
                if (typeof result === "string") {
                    try {
                        data = JSON.parse(result);
                    } catch {
                        data = result;
                    }
                }

                const isValid = data === "WAITING" || (data !== null && typeof data === "object");

                if (isValid) {
                    setIsSuccess(true);
                    const elapsed = Date.now() - startTime;
                    const remaining = Math.max(0, minAnimationTime - elapsed);
                    setTimeout(() => {
                        navigate("/gamePVP", { state: { observeUsername: trimmedUsername } });
                    }, remaining);
                } else {
                    setZoomingTarget(null);
                    setErrorMessage(
                        typeof data === "string" && data
                            ? data
                            : "Impossible d'observer ce joueur"
                    );
                } 
            })
            .catch(() => {
                setZoomingTarget(null);
                setErrorMessage("Erreur de connexion au serveur de jeu");
            });
    };

    // Ouvre le modal d'historique et récupère les parties depuis /api/game-logs.php
    const handleGameLogs = () => {
        if (zoomingTarget) return;

        setShowGameLogs(true);
        setIsLoadingLogs(true);
        setGameLogsError("");

        fetch("/api/game-logs.php")
            .then(reponse => reponse.json())
            .then(result => {
                if (Array.isArray(result)) {
                    setGameLogs(result);
                } else if (result?.error) {
                    setGameLogsError(result.error);
                    setGameLogs([]);
                } else {
                    setGameLogsError("Impossible de charger l'historique des parties");
                    setGameLogs([]);
                }
            })
            .catch(() => {
                setGameLogsError("Erreur de connexion au serveur");
                setGameLogs([]);
            })
            .finally(() => {
                setIsLoadingLogs(false);
            });
    };

    // Supprime tout l'historique des parties via /api/game-logs-clear.php
    const handleClearLogs = () => {
        if (isClearingLogs || isLoadingLogs) return;

        setIsClearingLogs(true);
        setGameLogsError("");

        fetch("/api/game-logs-clear.php", {
                method: "POST",
            })
            .then(reponse => reponse.json())
            .then(result => {
                if (result?.success) {
                    setGameLogs([]);
                } else if (result?.error) {
                    setGameLogsError(result.error);
                } else {
                    setGameLogsError("Impossible de supprimer l'historique des parties");
                }
            })
            .catch(() => {
                setGameLogsError("Erreur de connexion au serveur");
            })
            .finally(() => {
                setIsClearingLogs(false);
            });
    };

    // Ferme le modal d'historique avec la touche Échap
    useEffect(() => {
        if (!showGameLogs) return;

        const handleKeyDown = (evt) => {
            if (evt.key === "Escape") {
                setShowGameLogs(false);
            }
        };

        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [showGameLogs]);

    // Récupère la clé de session Magix pour charger l'iframe de gestion de deck
    const fetchDeckKey = () => {
        setIsLoadingDeckKey(true);
        setDeckKeyError("");

        fetch("/api/lobby.php")
            .then(reponse => reponse.json())
            .then(result => {
                if (result && typeof result === "string" && result !== "INVALID_KEY") {
                    setDeckKey(result);
                } else if (result?.key && result.key !== "INVALID_KEY") {
                    setDeckKey(result.key);
                } else {
                    setDeckKeyError("Impossible de récupérer la clé de session");
                }
            })
            .catch(() => {
                setDeckKeyError("Erreur de connexion au serveur");
            })
            .finally(() => {
                setIsLoadingDeckKey(false);
            });
    };

    // Ouvre la modale Changer Deck et charge la clé si nécessaire
    const handleOpenDeck = () => {
        if (zoomingTarget) return;

        setShowDeckModal(true);
        if (!deckKey && !isLoadingDeckKey) {
            fetchDeckKey();
        }
    };

    return (
        <div className="relative w-screen h-screen overflow-hidden bg-stone-950 select-none">
            {/* Scène avec arrière-plan et boutons verrouillés sur les tables */}
            <div className="absolute inset-0 overflow-hidden flex items-center justify-center pointer-events-none">
                <div 
                    className={`relative pointer-events-auto transition-transform duration-[1800ms] ease-in-out ${
                        zoomingTarget ? "scale-[3.8]" : "scale-100"
                    }`}
                    style={{
                        width: "max(100vw, calc(100vh * 1.75))",
                        height: "max(100vh, calc(100vw / 1.75))",
                        transformOrigin: zoomingTarget === "pvp" ? "28.5% 67%" : zoomingTarget === "training" ? "73.5% 67%" : "center center",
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
                        className={`absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center z-20 group transition-all duration-300 ease-out ${
                            zoomingTarget === "pvp" 
                                ? "opacity-0 scale-75 pointer-events-none" 
                                : zoomingTarget 
                                    ? "pointer-events-none" 
                                    : ""
                        }`}
                        style={{ left: "28.5%", top: "67%" }}
                    >
                        {/* Halo lumineux au-dessus de la flamme de la table */}
                        <div className="w-32 h-32 rounded-full bg-amber-500/20 blur-xl absolute -top-8 pointer-events-none group-hover:bg-amber-400/35 transition-all duration-300" />
                        
                        <div className="mb-2 px-3 py-0.5 rounded-full bg-stone-950/80 border border-amber-500/40 text-[11px] font-magix tracking-wider text-amber-300 uppercase shadow-md backdrop-blur-xs">
                            Table de Duel
                        </div>

                        <button 
                            type="button"
                            disabled={!!zoomingTarget}
                            className="px-9 py-3 rounded-xl font-magix font-extrabold text-sm sm:text-base tracking-widest uppercase text-stone-950 bg-gradient-to-r from-amber-500 via-amber-400 to-yellow-500 hover:from-amber-400 hover:via-yellow-300 hover:to-amber-300 border-2 border-amber-300/70 shadow-[0_0_25px_rgba(245,158,11,0.5),0_0_50px_rgba(245,158,11,0.25)] hover:shadow-[0_0_35px_rgba(245,158,11,0.8),0_0_60px_rgba(245,158,11,0.45)] hover:scale-105 active:scale-95 transition-all duration-200 cursor-pointer disabled:cursor-default"
                            onClick={evt => handleGame(evt, "PVP")}
                        >
                            Jouer
                        </button>
                    </div>

                    {/* Bouton "Pratique" par-dessus la table de droite */}
                    <div 
                        className={`absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center z-20 group transition-all duration-300 ease-out ${
                            zoomingTarget === "training" 
                                ? "opacity-0 scale-75 pointer-events-none" 
                                : zoomingTarget 
                                    ? "pointer-events-none" 
                                    : ""
                        }`}
                        style={{ left: "73.5%", top: "67%" }}
                    >
                        {/* Halo lumineux au-dessus de la flamme de la table */}
                        <div className="w-32 h-32 rounded-full bg-amber-600/15 blur-xl absolute -top-8 pointer-events-none group-hover:bg-amber-500/25 transition-all duration-300" />

                        <div className="mb-2 px-3 py-0.5 rounded-full bg-stone-950/80 border border-amber-600/40 text-[11px] font-magix tracking-wider text-amber-300/80 uppercase shadow-md backdrop-blur-xs">
                            Table d'Entraînement
                        </div>

                        <button 
                            type="button"
                            disabled={!!zoomingTarget}
                            className="px-9 py-3 rounded-xl font-magix font-extrabold text-sm sm:text-base tracking-widest uppercase text-amber-200 bg-stone-950/85 hover:bg-stone-900 border-2 border-amber-500/60 hover:border-amber-400 shadow-[0_0_20px_rgba(0,0,0,0.8),0_0_25px_rgba(217,119,6,0.25)] hover:shadow-[0_0_35px_rgba(245,158,11,0.4)] hover:scale-105 active:scale-95 transition-all duration-200 cursor-pointer backdrop-blur-md disabled:cursor-default"
                            onClick={evt => handleGame(evt, "TRAINING")} 
                        >
                            Pratique
                        </button>
                    </div>
                </div>
            </div>

            {/* Lueur dorée d'immersion vers la table lors du zoom */}
            <div 
                className={`absolute inset-0 bg-amber-400/20 pointer-events-none transition-opacity duration-[1000ms] ease-out z-20 ${
                    zoomingTarget ? "opacity-100 delay-700" : "opacity-0"
                }`}
            />

            {/* En-tête : Titre Lobby au centre en haut et bouton Quitter */}
            <header className={`relative z-30 flex items-center justify-between p-4 sm:p-6 pointer-events-none transition-opacity duration-700 ${
                zoomingTarget ? "opacity-0" : "opacity-100"
            }`}>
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

                    {errorMessage && (
                        <div className="mt-3 px-4 py-1.5 rounded-lg bg-red-950/85 border border-red-500/50 text-red-200 text-xs text-center shadow-lg flex items-center justify-center gap-2">
                            <span>⚠️</span>
                            <span>{errorMessage}</span>
                        </div>
                    )}
                </div>

                <div className="pointer-events-auto">
                    <button 
                        type="button"
                        onClick={handleLogout}
                        disabled={!!zoomingTarget}
                        className="px-5 py-2 sm:px-6 sm:py-2.5 rounded-xl font-magix font-bold text-xs sm:text-sm tracking-wider uppercase text-red-200 bg-stone-950/85 hover:bg-red-950/70 border border-red-800/50 hover:border-red-500/80 shadow-[0_0_15px_rgba(0,0,0,0.6)] hover:shadow-[0_0_20px_rgba(239,68,68,0.35)] hover:scale-105 active:scale-95 transition-all duration-200 cursor-pointer backdrop-blur-md flex items-center gap-2 disabled:opacity-50 disabled:cursor-default"
                    >
                        <span>Quitter</span>
                    </button>
                </div>
            </header>

            {/* Bas de l'écran : Tchat iframe, Observation, Game Logs & Changer Deck */}
            <footer className={`relative z-30 pb-3 px-4 flex flex-col items-center gap-2.5 pointer-events-none transition-opacity duration-700 ${
                zoomingTarget ? "opacity-0" : "opacity-100"
            }`}>
                <Chat variant="inline" collapsible={false} width={700} height={365} />

                {/* Barre d'observation d'une partie en cours sous le tchat */}
                <div className="pointer-events-auto flex items-center gap-2.5 px-3 py-2 rounded-xl border border-amber-500/30 bg-stone-950/85 backdrop-blur-md shadow-[0_0_20px_rgba(0,0,0,0.8)]">
                    <input
                        type="text"
                        placeholder="player name"
                        value={observePlayerName}
                        onChange={evt => setObservePlayerName(evt.target.value)}
                        onKeyDown={evt => { if (evt.key === "Enter") handleObserve(evt); }}
                        disabled={!!zoomingTarget}
                        className="w-56 sm:w-64 px-3.5 py-2 rounded-lg bg-stone-900/90 border border-amber-700/50 text-amber-100 placeholder-stone-500 text-sm transition-all duration-200 focus:outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-500/30 focus:bg-stone-900 shadow-inner disabled:opacity-50"
                    />
                    <button
                        type="button"
                        onClick={handleObserve}
                        disabled={!!zoomingTarget}
                        className="px-5 py-2 rounded-lg font-magix font-bold text-xs sm:text-sm tracking-wider uppercase text-amber-200 bg-stone-900/90 hover:bg-amber-950/70 border border-amber-500/60 hover:border-amber-400 shadow-[0_0_15px_rgba(217,119,6,0.2)] hover:shadow-[0_0_20px_rgba(245,158,11,0.4)] hover:scale-105 active:scale-95 transition-all duration-200 cursor-pointer disabled:opacity-50 disabled:cursor-default"
                    >
                        Observe
                    </button>
                </div>

                {/* Boutons Game Logs et Changer Deck sous la barre Observe */}
                <div className="pointer-events-auto flex flex-col items-center gap-2.5">
                    <button
                        type="button"
                        onClick={handleGameLogs}
                        disabled={!!zoomingTarget}
                        className="px-6 py-2 rounded-xl font-magix font-bold text-xs sm:text-sm tracking-wider uppercase text-amber-200 bg-stone-950/85 hover:bg-amber-950/70 border border-amber-500/60 hover:border-amber-400 shadow-[0_0_15px_rgba(0,0,0,0.7),0_0_15px_rgba(217,119,6,0.2)] hover:shadow-[0_0_25px_rgba(245,158,11,0.4)] hover:scale-105 active:scale-95 transition-all duration-200 cursor-pointer backdrop-blur-md disabled:opacity-50 disabled:cursor-default"
                    >
                        Game Logs
                    </button>

                    <button
                        type="button"
                        onClick={handleOpenDeck}
                        disabled={!!zoomingTarget}
                        className="px-6 py-2 rounded-xl font-magix font-bold text-xs sm:text-sm tracking-wider uppercase text-amber-200 bg-stone-950/85 hover:bg-amber-950/70 border border-amber-500/60 hover:border-amber-400 shadow-[0_0_15px_rgba(0,0,0,0.7),0_0_15px_rgba(217,119,6,0.2)] hover:shadow-[0_0_25px_rgba(245,158,11,0.4)] hover:scale-105 active:scale-95 transition-all duration-200 cursor-pointer backdrop-blur-md disabled:opacity-50 disabled:cursor-default"
                    >
                        Changer Deck
                    </button>
                </div>
            </footer>

            {/* Modal d'historique des parties (Game Logs) */}
            {showGameLogs && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
                    onClick={() => setShowGameLogs(false)}
                >
                    <div
                        className="w-full max-w-xl rounded-2xl border border-amber-500/50 bg-stone-950/95 shadow-[0_0_40px_rgba(0,0,0,0.9),0_0_25px_rgba(245,158,11,0.25)] overflow-hidden"
                        onClick={evt => evt.stopPropagation()}
                    >
                        {/* En-tête du modal */}
                        <div className="flex items-center justify-between px-5 py-4 border-b border-amber-500/30 bg-stone-900/70">
                            <h2 className="font-magix text-xl sm:text-2xl font-bold tracking-wider uppercase text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-amber-400 to-amber-200">
                                Game Logs
                            </h2>
                            <button
                                type="button"
                                onClick={() => setShowGameLogs(false)}
                                aria-label="Fermer"
                                className="px-2.5 py-1 rounded-lg text-amber-300/80 hover:text-amber-100 hover:bg-stone-800 border border-transparent hover:border-amber-500/40 transition-colors cursor-pointer text-sm font-bold"
                            >
                                ✕
                            </button>
                        </div>

                        {/* Résumé du win rate actuel (fixe au-dessus de la liste scrollable) */}
                        {!isLoadingLogs && !gameLogsError && gameLogsStats.total > 0 && (
                            <div className="px-5 py-3 border-b border-amber-500/20 bg-stone-900/50 flex flex-col gap-2">
                                <div className="flex items-center justify-between gap-3">
                                    <div className="flex items-baseline gap-2">
                                        <span className="text-xs font-magix uppercase tracking-wider text-amber-300/80">
                                            Win Rate
                                        </span>
                                        <span className={`font-magix text-lg font-extrabold tracking-wide ${
                                            gameLogsStats.winRate >= 50 ? "text-emerald-300" : "text-red-300"
                                        }`}>
                                            {gameLogsStats.formattedWinRate}
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-2 text-xs font-mono">
                                        <span className="text-emerald-300 font-semibold">{gameLogsStats.wins}V</span>
                                        <span className="text-stone-600">/</span>
                                        <span className="text-red-300 font-semibold">{gameLogsStats.losses}D</span>
                                        <span className="text-stone-400">
                                            ({gameLogsStats.total} {gameLogsStats.total > 1 ? "parties" : "partie"})
                                        </span>
                                    </div>
                                </div>
                                <div className="h-1.5 w-full rounded-full bg-red-950/80 border border-stone-800 overflow-hidden">
                                    <div
                                        className="h-full rounded-full bg-gradient-to-r from-emerald-600 to-emerald-400 transition-all duration-300"
                                        style={{ width: `${gameLogsStats.winRate}%` }}
                                    />
                                </div>
                            </div>
                        )}

                        {/* Contenu scrollable */}
                        <div className="max-h-[60vh] overflow-y-auto p-5">
                            {isLoadingLogs ? (
                                <p className="py-8 text-center text-sm text-amber-200/80">
                                    Chargement de l'historique...
                                </p>
                            ) : gameLogsError ? (
                                <div className="px-4 py-3 rounded-lg bg-red-950/85 border border-red-500/50 text-red-200 text-sm text-center">
                                    {gameLogsError}
                                </div>
                            ) : gameLogs.length === 0 ? (
                                <p className="py-8 text-center text-sm text-stone-400">
                                    Aucune partie enregistrée.
                                </p>
                            ) : (
                                <table className="w-full text-left border-collapse">
                                    <thead>
                                        <tr className="border-b border-amber-500/30 text-xs font-magix uppercase tracking-wider text-amber-300/80">
                                            <th className="py-2.5 px-3">Adversaire</th>
                                            <th className="py-2.5 px-3">Date</th>
                                            <th className="py-2.5 px-3 text-right">Résultat</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-stone-800/80 text-sm">
                                        {gameLogs.map((log, index) => {
                                            const { label, badgeClass } = formatGameLogResult(log.result);
                                            return (
                                                <tr key={log.id ?? `${log.adversaire ?? "log"}-${index}`} className="hover:bg-stone-900/60 transition-colors">
                                                    <td className="py-2.5 px-3 text-amber-100 font-medium">
                                                        {log.adversaire ?? "Inconnu"}
                                                    </td>
                                                    <td className="py-2.5 px-3 text-xs text-stone-400 whitespace-nowrap">
                                                        {formatGameLogDate(log.created_at)}
                                                    </td>
                                                    <td className="py-2.5 px-3 text-right">
                                                        <span className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold border ${badgeClass}`}>
                                                            {label}
                                                        </span>
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            )}
                        </div>

                        {/* Pied du modal */}
                        <div className="flex items-center justify-between gap-2.5 px-5 py-3.5 border-t border-amber-500/30 bg-stone-900/50">
                            <button
                                type="button"
                                onClick={handleClearLogs}
                                disabled={isLoadingLogs || isClearingLogs || gameLogs.length === 0}
                                className="px-4 py-1.5 rounded-lg font-magix font-bold text-xs tracking-wider uppercase text-red-200 bg-stone-900 hover:bg-red-950/70 border border-red-800/60 hover:border-red-500/80 transition-all cursor-pointer disabled:opacity-50 disabled:cursor-default"
                            >
                                {isClearingLogs ? "Suppression..." : "Clear Logs"}
                            </button>
                            <div className="flex items-center gap-2.5">
                                <button
                                    type="button"
                                    onClick={handleGameLogs}
                                    disabled={isLoadingLogs || isClearingLogs}
                                    className="px-4 py-1.5 rounded-lg font-magix font-bold text-xs tracking-wider uppercase text-amber-200 bg-stone-900 hover:bg-amber-950/70 border border-amber-500/50 hover:border-amber-400 transition-all cursor-pointer disabled:opacity-50 disabled:cursor-default"
                                >
                                    Rafraîchir
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setShowGameLogs(false)}
                                    className="px-4 py-1.5 rounded-lg font-magix font-bold text-xs tracking-wider uppercase text-stone-200 bg-stone-800/90 hover:bg-stone-700 border border-stone-600/70 transition-all cursor-pointer"
                                >
                                    Fermer
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Modal d'édition de deck (Changer Deck) */}
            <DeckModal
                isOpen={showDeckModal}
                onClose={() => setShowDeckModal(false)}
                sessionKey={deckKey}
                isLoading={isLoadingDeckKey}
                error={deckKeyError}
                onRetry={fetchDeckKey}
            />
        </div>
    );
}

