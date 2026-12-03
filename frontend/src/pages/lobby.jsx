import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router";
import lobbyBackground from "../assets/img/backgrounds/lobby_background.png";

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
    // Clé de session Magix utilisée pour charger l'iframe du chat
    const [key, setKey] = useState("");
    // Nom du joueur saisi pour le mode spectateur
    const [observePlayerName, setObservePlayerName] = useState("");
    const chatRef = useRef(null);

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

    // Récupère la clé de session côté backend à l'ouverture du lobby pour l'iframe de chat
    useEffect(() => {
        fetch("/api/lobby.php")
            .then(reponse => reponse.json())
            .then(result => {
                if (result && result !== "INVALID_KEY") {
                    setKey(result);
                } else if (result?.key) {
                    setKey(result.key);
                }
            })
            .catch(() => {});
    }, []);

    // Injecte le thème visuel Magix dans l'iframe du chat externe via postMessage
    const applyStyles = () => {
        let styles = {
            fontColor : "#fef3c7",
            backgroundColor : "rgba(20, 16, 13, 0.85)",
            fontGoogleName : "Cinzel",
            fontSize : "13px",
            hideIcons : false,
            inputBackgroundColor : "rgba(28, 25, 23, 0.95)",
            inputFontColor : "#fef3c7",
            height : "356px",
            padding: "6px",
            memberListFontColor : "#fbbf24",
            borderColor : "rgba(217, 119, 6, 0.4)",
            memberListBackgroundColor : "rgba(12, 10, 9, 0.95)",
            hideScrollBar: true,
        };

        setTimeout(() => {
            if (chatRef.current?.contentWindow) {
                chatRef.current.contentWindow.postMessage(JSON.stringify(styles), "*");
            }
        }, 100);

        setTimeout(() => {
            if (chatRef.current?.contentWindow) {
                chatRef.current.contentWindow.postMessage(JSON.stringify(styles), "*");
            }
        }, 500);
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

            {/* Bas de l'écran : Tchat iframe & Observation */}
            <footer className={`relative z-30 pb-3 px-4 flex flex-col items-center gap-3 pointer-events-none transition-opacity duration-700 ${
                zoomingTarget ? "opacity-0" : "opacity-100"
            }`}>
                <div className="pointer-events-auto rounded-2xl overflow-hidden border border-amber-500/30 shadow-[0_0_30px_rgba(0,0,0,0.85),0_0_15px_rgba(217,119,6,0.2)] backdrop-blur-md bg-stone-950/80">
                    <iframe 
                        ref={chatRef} 
                        width={700} 
                        height={365} 
                        onLoad={applyStyles} 
                        src={`https://magix.apps-de-cours.com/server/chat/${key}`}
                        className="block border-none max-w-full"
                        title="Chat Magix"
                    />
                </div>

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
            </footer>
        </div>
    );
}

