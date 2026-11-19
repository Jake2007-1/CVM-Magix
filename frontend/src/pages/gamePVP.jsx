import tableBackground from "../assets/img/backgrounds/table_background.png";
import cartesData from "../assets/cartes/cartes.json";
import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router";

const cardsMap = new Map(cartesData.map(c => [c.id, c]));
const cardImageModules = import.meta.glob("../assets/img/cartes/*.png", { eager: true, import: "default" });

function getCardDetails(cardId) {
    const info = cardsMap.get(cardId);
    const name = info ? info.name : `Carte #${cardId}`;
    const imgPath = `../assets/img/cartes/${name}.png`;
    const image = cardImageModules[imgPath] || null;
    return {
        name,
        image,
        baseMechanics: info?.mechanics || [],
    };
}

function formatMechanics(mechanics = []) {
    if (!mechanics || mechanics.length === 0) return null;
    return mechanics.join(", ");
}

function PlayedCardBanner({ cardEvent, onDismiss }) {
    if (!cardEvent) return null;

    const isOpponent = cardEvent.isOpponent;
    const mechanics = cardEvent.mechanics || [];

    return (
        <div 
            onClick={onDismiss}
            className={`fixed top-14 left-1/2 -translate-x-1/2 z-50 flex items-center gap-4 px-5 py-3 rounded-2xl border-2 backdrop-blur-md shadow-2xl cursor-pointer transition-all duration-300 animate-in fade-in slide-in-from-top-4 select-none ${
                isOpponent 
                    ? "bg-stone-950/95 border-red-500/80 shadow-[0_0_35px_rgba(239,68,68,0.6)]" 
                    : "bg-stone-950/95 border-amber-400 shadow-[0_0_35px_rgba(245,158,11,0.6)]"
            }`}
            title="Cliquer pour fermer"
        >
            {/* Miniature de la carte */}
            {cardEvent.image ? (
                <img 
                    src={cardEvent.image} 
                    alt={cardEvent.name} 
                    className="w-12 h-16 object-cover object-top rounded-lg border border-amber-400/60 shadow-md shrink-0" 
                />
            ) : (
                <div className="w-12 h-16 rounded-lg bg-stone-900 border border-amber-500/40 flex items-center justify-center text-amber-400 text-lg font-serif shrink-0">
                    ✦
                </div>
            )}

            {/* Contenu textuel */}
            <div className="flex flex-col text-left max-w-sm sm:max-w-md">
                <div className="flex items-center gap-2">
                    <span className={`text-[10px] font-magix font-extrabold uppercase tracking-widest px-2 py-0.5 rounded-full ${
                        isOpponent 
                            ? "bg-red-950/90 text-red-300 border border-red-700/60" 
                            : "bg-amber-950/90 text-amber-300 border border-amber-600/60"
                    }`}>
                        {isOpponent ? "⚔️ Carte adverse jouée" : "✨ Carte jouée"}
                    </span>
                    <span className="font-magix text-sm sm:text-base font-black text-amber-100 truncate">
                        {cardEvent.name}
                    </span>
                </div>

                {/* Liste des mécaniques en anglais */}
                {mechanics.length > 0 ? (
                    <div className="flex flex-wrap gap-1.5 mt-1.5">
                        {mechanics.map((m, idx) => (
                            <span 
                                key={idx} 
                                className="text-xs font-mono font-bold text-amber-200 bg-stone-900/90 border border-amber-500/40 rounded-md px-2 py-0.5 shadow-sm flex items-center gap-1"
                            >
                                <span className="text-amber-400">⚡</span>
                                <span>{m}</span>
                            </span>
                        ))}
                    </div>
                ) : (
                    <span className="text-xs text-stone-400 italic mt-1 font-serif">
                        No special mechanics
                    </span>
                )}
            </div>

            {/* Bouton de fermeture */}
            <button 
                type="button" 
                className="ml-2 text-stone-400 hover:text-stone-200 text-sm font-bold p-1 rounded-full hover:bg-stone-800 transition-colors"
                onClick={(e) => {
                    e.stopPropagation();
                    onDismiss();
                }}
            >
                ✕
            </button>
        </div>
    );
}

function hasMechanic(mechanics = [], keyword) {
    if (!mechanics) return false;
    const kw = keyword.toLowerCase();
    return mechanics.some(m => m.toLowerCase().includes(kw));
}

function SwordIcon({ className = "w-3.5 h-3.5 text-amber-300" }) {
    
    return (
        <svg 
            className={className} 
            viewBox="0 0 24 24" 
            fill="none" 
            stroke="currentColor" 
            strokeWidth="2.5" 
            strokeLinecap="round" 
            strokeLinejoin="round"
        >
            <path d="M14.5 17.5 3 6V3h3l11.5 11.5" />
            <path d="m13 19 6-6" />
            <path d="m16 16 4 4" />
            <path d="m19 21 2-2" />
        </svg>
    );
}

function HeartIcon({ className = "w-3.5 h-3.5 text-red-500" }) {
    return (
        <svg 
            className={className} 
            viewBox="0 0 24 24" 
            fill="currentColor"
        >
            <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
        </svg>
    );
}

function BoardMinion({ minion, isOpponent = false, isSelected = false, canBeTargeted = false, onSelect }) {
    const details = getCardDetails(minion.id);
    const allMechanics = (minion.mechanics && minion.mechanics.length > 0) ? minion.mechanics : details.baseMechanics;
    const isTaunt = hasMechanic(allMechanics, "taunt") || hasMechanic(allMechanics, "provocation");
    const isDivine = hasMechanic(allMechanics, "divine") || hasMechanic(allMechanics, "bouclier");
    const formattedMechanic = formatMechanics(allMechanics);

    return (
        <div 
            onClick={onSelect}
            className={`relative w-20 h-28 sm:w-24 sm:h-32 rounded-xl overflow-hidden shadow-md transition-all duration-200 select-none ${
                isSelected
                    ? "-translate-y-2 scale-110 z-30 border-amber-300 ring-4 ring-amber-400 shadow-[0_0_25px_rgba(245,158,11,1)] cursor-pointer"
                    : canBeTargeted
                        ? "cursor-crosshair ring-2 ring-red-500 hover:ring-4 hover:ring-red-400 hover:scale-110 shadow-[0_0_15px_rgba(239,68,68,0.7)]"
                        : `hover:scale-105 cursor-pointer ${
                            isTaunt
                                ? "border-3 border-amber-600 shadow-[0_0_15px_rgba(217,119,6,0.6)]"
                                : isOpponent 
                                    ? "border-2 border-red-500/70 hover:border-red-400" 
                                    : "border-2 border-amber-500/70 hover:border-amber-400 shadow-[0_0_10px_rgba(245,158,11,0.3)]"
                        }`
            } ${isDivine ? "ring-2 ring-sky-400 shadow-[0_0_12px_rgba(56,189,248,0.5)]" : ""}`}
            title={`${details.name}${formattedMechanic ? ` (${formattedMechanic})` : ""}`}
        >
            {/* Image plein format en background */}
            {details.image ? (
                <img 
                    src={details.image} 
                    alt={details.name} 
                    className="absolute inset-0 w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-300 pointer-events-none" 
                />
            ) : (
                <div className="absolute inset-0 bg-stone-900 flex items-center justify-center text-xs text-stone-500 font-serif">
                    ✦
                </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-stone-950/95 via-stone-950/30 to-black/30 pointer-events-none" />
            
            {/* Contenu en foreground */}
            <div className="relative z-10 flex flex-col justify-between h-full p-1.5 pointer-events-none">
                <span className="text-[9px] font-magix font-bold text-amber-200 text-center truncate drop-shadow">
                    {details.name}
                </span>

                <div className="flex flex-col items-center gap-0.5 max-w-full">
                    {formattedMechanic && (
                        <span className="text-[7px] text-amber-300 font-bold text-center uppercase tracking-tighter bg-stone-950/85 rounded px-1 py-0.5 border border-amber-500/30 truncate max-w-full">
                            {formattedMechanic}
                        </span>
                    )}
                    {minion.state === "SLEEP" && (
                        <span className="text-[8px] font-mono font-bold text-sky-300 bg-sky-950/85 px-1 rounded border border-sky-500/40 shadow-sm animate-pulse">
                            💤 Sommeil
                        </span>
                    )}
                </div>

                <div className="flex justify-between items-center text-xs font-black">
                    <div className="flex items-center gap-0.5" title={`Attaque : ${minion.atk}`}>
                        <SwordIcon className="w-3 h-3 text-amber-300 drop-shadow" />
                        <span className="w-5 h-5 rounded-full bg-amber-500 border border-amber-200 text-stone-950 flex items-center justify-center text-[10px] shadow-md font-bold">
                            {minion.atk}
                        </span>
                    </div>
                    <div className="flex items-center gap-0.5" title={`Points de vie : ${minion.hp}`}>
                        <HeartIcon className="w-3 h-3 text-red-500 fill-red-500 drop-shadow" />
                        <span className={`w-5 h-5 rounded-full border text-white flex items-center justify-center text-[10px] shadow-md font-bold ${
                            minion.baseHP && minion.hp < minion.baseHP ? "bg-red-700 border-red-300 text-red-200" : "bg-red-600 border-red-200"
                        }`}>
                            {minion.hp}
                        </span>
                    </div>
                </div>
            </div>
        </div>
    );
}

function HandCard({ card, index, totalCards, isSelected, onSelect }) {
    const details = getCardDetails(card.id);
    const allMechanics = (card.mechanics && card.mechanics.length > 0) ? card.mechanics : details.baseMechanics;
    const formattedMechanic = formatMechanics(allMechanics);
    const isTaunt = hasMechanic(allMechanics, "taunt") || hasMechanic(allMechanics, "provocation");
    const isDivine = hasMechanic(allMechanics, "divine") || hasMechanic(allMechanics, "bouclier");

    const angleStep = totalCards > 5 ? 3 : 4;
    const mid = (totalCards - 1) / 2;
    const rotation = (index - mid) * angleStep;

    return (
        <div 
            onClick={onSelect}
            className={`relative w-28 h-44 sm:w-34 sm:h-52 rounded-2xl overflow-hidden border-2 shadow-2xl cursor-pointer transition-all duration-200 group select-none ${
                isSelected
                    ? "-translate-y-10 scale-110 z-50 border-amber-300 ring-4 ring-amber-400 shadow-[0_0_35px_rgba(245,158,11,1)]"
                    : `hover:-translate-y-8 hover:scale-110 hover:z-40 hover:border-amber-400 hover:shadow-[0_0_25px_rgba(245,158,11,0.8)] ${
                        isTaunt ? "border-amber-400" : "border-amber-500/80"
                    }`
            } ${isDivine ? "ring-2 ring-sky-400/80" : ""}`}
            style={{
                transform: isSelected ? "rotate(0deg)" : `rotate(${rotation}deg)`,
            }}
            title={`${details.name}${formattedMechanic ? ` - ${formattedMechanic}` : ""}`}
        >
            {/* Image en background */}
            {details.image ? (
                <img 
                    src={details.image} 
                    alt={details.name} 
                    className="absolute inset-0 w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-300 pointer-events-none" 
                />
            ) : (
                <div className="absolute inset-0 bg-stone-900 flex items-center justify-center text-stone-500">
                    ✦
                </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-stone-950 via-stone-950/40 to-black/30 pointer-events-none" />

            {/* Contenu en foreground */}
            <div className="relative z-10 flex flex-col justify-between h-full p-2 pointer-events-none">
                {/* Mana */}
                <div className="flex justify-between items-start">
                    <span className="w-7 h-7 rounded-full bg-gradient-to-br from-sky-400 to-sky-600 border-2 border-sky-200 text-stone-950 font-black text-xs flex items-center justify-center shadow-[0_0_10px_rgba(56,189,248,0.7)]">
                        {card.cost}
                    </span>
                </div>

                {/* Nom et capacité */}
                <div className="flex flex-col items-center gap-1 max-w-full">
                    <div className="w-full px-1.5 py-0.5 rounded bg-stone-950/80 backdrop-blur-xs border border-amber-500/40 text-center">
                        <span className="font-magix text-[11px] font-bold text-amber-200 truncate block">
                            {details.name}
                        </span>
                    </div>
                    {formattedMechanic && (
                        <span className="text-[9px] text-amber-300 text-center font-bold uppercase tracking-tight bg-stone-950/80 px-1.5 py-0.5 rounded border border-amber-500/30 truncate max-w-full">
                            {formattedMechanic}
                        </span>
                    )}
                </div>

                {/* Statistiques ATK et HP */}
                <div className="flex justify-between items-center text-xs font-black">
                    <div className="flex items-center gap-1" title={`Dégâts d'attaque : ${card.atk}`}>
                        <SwordIcon className="w-3.5 h-3.5 text-amber-300 drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)]" />
                        <span className="w-6 h-6 rounded-full bg-gradient-to-br from-amber-400 to-amber-600 border-2 border-amber-200 text-stone-950 flex items-center justify-center shadow-[0_0_10px_rgba(245,158,11,0.7)] font-bold">
                            {card.atk}
                        </span>
                    </div>
                    <div className="flex items-center gap-1" title={`Points de vie : ${card.hp}`}>
                        <HeartIcon className="w-3.5 h-3.5 text-red-500 fill-red-500 drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)]" />
                        <span className="w-6 h-6 rounded-full bg-gradient-to-br from-red-500 to-red-700 border-2 border-red-200 text-white flex items-center justify-center shadow-[0_0_10px_rgba(239,68,68,0.7)] font-bold">
                            {card.hp}
                        </span>
                    </div>
                </div>
            </div>
        </div>
    );
}

const defaultGameState = {
    remainingTurnTime: 0,
    yourTurn: false,
    heroPowerAlreadyUsed: false,
    hp: 30,
    mp: 0,
    maxMp: 1,
    hand: [],
    board: [],
    welcomeText: "",
    heroClass: "",
    remainingCardsCount: 0,
    opponent: {
        username: "Adversaire",
        heroClass: "",
        hp: 30,
        mp: 0,
        board: [],
        welcomeText: "",
        remainingCardsCount: 0,
        handSize: 0,
    },
    latestActions: [],
};

export default function GamePVP() {
    const navigate = useNavigate();
    const [isWaiting, setIsWaiting] = useState(false);
    const [endGameResult, setEndGameResult] = useState(null);
    const [countdown, setCountdown] = useState(5);
    const [currentGameState, SetCurrentGameState] = useState(defaultGameState);
    const stateTimeout = useRef(null);
    const countdownInterval = useRef(null);
    const [selectedCardUid, setSelectedCardUid] = useState(null);
    const [selectedBoardMinionUid, setSelectedBoardMinionUid] = useState(null);
    const [turnCount, setTurnCount] = useState(1);
    const [localTurnTime, setLocalTurnTime] = useState(0);
    const [isActionPending, setIsActionPending] = useState(false);
    const isActionPendingRef = useRef(false);
    const prevYourTurnRef = useRef(false);
    const [activeCardBanner, setActiveCardBanner] = useState(null);
    const bannerTimeoutRef = useRef(null);
    const prevOpponentBoardUidsRef = useRef(null);

    const triggerCardBanner = (cardInfo) => {
        if (!cardInfo) return;
        if (bannerTimeoutRef.current) {
            clearTimeout(bannerTimeoutRef.current);
            bannerTimeoutRef.current = null;
        }
        setActiveCardBanner(cardInfo);
        bannerTimeoutRef.current = setTimeout(() => {
            setActiveCardBanner(null);
            bannerTimeoutRef.current = null;
        }, 3500);
    };

    const handleSelectCard = (uid) => {
        if (isActionPendingRef.current) return;
        setSelectedBoardMinionUid(null);
        setSelectedCardUid(prevUid => (prevUid === uid ? null : uid));
    };

    const handleSelectBoardMinion = (minion) => {
        if (isActionPendingRef.current) return;
        if (!currentGameState.yourTurn) {
            console.warn("Ce n'est pas votre tour !");
            return;
        }
        if (minion.state === "SLEEP") {
            console.warn("Ce serviteur dort encore !");
            return;
        }
        setSelectedCardUid(null);
        setSelectedBoardMinionUid(prevUid => (prevUid === minion.uid ? null : minion.uid));
    };

    const scheduleFetchState = (delay = 2000) => {
        if (stateTimeout.current) {
            clearTimeout(stateTimeout.current);
            stateTimeout.current = null;
        }
        stateTimeout.current = setTimeout(fetchState, delay);
    };

    const handleAuthLoss = () => {
        if (stateTimeout.current) clearTimeout(stateTimeout.current);
        if (countdownInterval.current) clearInterval(countdownInterval.current);
        console.warn("Session expirée ou clé invalide. Redirection vers l'écran de connexion.");
        navigate("/");
    };

    const handleHeroPower = () => {
        if (isActionPendingRef.current) return;
        // 1. Trouver la carte sélectionnée pour vérifier le coût en mana
        if (!currentGameState.yourTurn) {
            console.warn("Ce n'est pas votre tour !");
            return;
        }
        if (2 > currentGameState.mp) {
            console.warn("Pas assez de mana !");
            return;
        }

        // Verrouillage de l'action et désélection immédiate pour bloquer les clics répétés
        isActionPendingRef.current = true;
        setIsActionPending(true);
    
        // 2. Envoyer l'action au backend PHP
        const formData = new FormData();
        formData.append("type", "HERO_POWER");
        fetch("/api/game-action.php", {
            method: "POST",
            body: formData,
        })
        .then(res => res.json())
        .then(result => {
            if (result === "INVALID_KEY") {
                handleAuthLoss();
                return;
            }
            // Si le coup a réussi ou échoué, on rafraîchit l'état immédiatement sans démultiplier les timers
            scheduleFetchState(0);
        })
        .catch(err => {
            console.error("Erreur lors du hero power", err);
        })
        .finally(() => {
            isActionPendingRef.current = false;
            setIsActionPending(false);
        });
    }

    const attackTarget = (targetUid) => {
        if (isActionPendingRef.current) return;
        if (!selectedBoardMinionUid) return;
        if (!currentGameState.yourTurn) {
            console.warn("Ce n'est pas votre tour !");
            return;
        }

        isActionPendingRef.current = true;
        setIsActionPending(true);
        const attackerUid = selectedBoardMinionUid;
        setSelectedBoardMinionUid(null);

        const formData = new FormData();
        formData.append("type", "ATTACK");
        formData.append("uid", attackerUid);
        formData.append("targetuid", targetUid);

        fetch("/api/game-action.php", {
            method: "POST",
            body: formData,
        })
        .then(res => res.json())
        .then(result => {
            if (result === "INVALID_KEY" || result === "UNAUTHORIZED" || result === "INVALID_USERNAME_PASSWORD") {
                handleAuthLoss();
                return;
            }
            scheduleFetchState(0);
        })
        .catch(err => {
            console.error("Erreur lors de l'attaque", err);
        })
        .finally(() => {
            isActionPendingRef.current = false;
            setIsActionPending(false);
        });
    };

    const handleEndTurn = () => {
        if (isActionPendingRef.current) return;
        if (!currentGameState.yourTurn) return;

        isActionPendingRef.current = true;
        setIsActionPending(true);
        setSelectedCardUid(null);
        setSelectedBoardMinionUid(null);

        const formData = new FormData();
        formData.append("type", "END_TURN");

        fetch("/api/game-action.php", {
            method: "POST",
            body: formData,
        })
        .then(res => res.json())
        .then(result => {
            if (result === "INVALID_KEY") {
                handleAuthLoss();
                return;
            }
            scheduleFetchState(0);
        })
        .catch(err => {
            console.error("Erreur lors de la fin du tour", err);
        })
        .finally(() => {
            isActionPendingRef.current = false;
            setIsActionPending(false);
        });
    };

    const handleReturnToLobby = () => {
        if (stateTimeout.current) clearTimeout(stateTimeout.current);
        if (countdownInterval.current) clearInterval(countdownInterval.current);
        const formData = new FormData();
        formData.append("type", "SURRENDER");

        fetch("/api/game-action.php", {
            method: "POST",
            body: formData,
        })
        .then(res => res.json())
        .then(result => {
            if (result === "INVALID_KEY") {
                handleAuthLoss();
                return;
            }
            navigate("/lobby");
        })
        .catch(err => {
            console.error("Erreur lors de l'abandon de la partie", err);
        })
        
    };

    const triggerEndGame = (resultType) => {
        if (stateTimeout.current) clearTimeout(stateTimeout.current);
        if (countdownInterval.current) clearInterval(countdownInterval.current);
        setEndGameResult(resultType);
        setCountdown(5);

        let secondsLeft = 5;
        countdownInterval.current = setInterval(() => {
            secondsLeft -= 1;
            setCountdown(secondsLeft);
            if (secondsLeft <= 0) {
                clearInterval(countdownInterval.current);
                countdownInterval.current = null;
                navigate("/lobby");
            }
        }, 1000);
    };

    const playSelectedCard = () => {
        if (isActionPendingRef.current) return;
        if (!selectedCardUid) return;
        // 1. Trouver la carte sélectionnée pour vérifier le coût en mana
        const cardToPlay = currentGameState.hand.find(c => c.uid === selectedCardUid);
        if (!cardToPlay) return;
        // Vérification du tour et du mana côté client (facultatif mais donne un feedback immédiat)
        if (!currentGameState.yourTurn) {
            console.warn("Ce n'est pas votre tour !");
            return;
        }
        if (cardToPlay.cost > currentGameState.mp) {
            console.warn("Pas assez de mana !");
            return;
        }

        // Verrouillage de l'action et désélection immédiate pour bloquer les clics répétés
        isActionPendingRef.current = true;
        setIsActionPending(true);
        const cardUidToPlay = selectedCardUid;
        setSelectedCardUid(null);

        const details = getCardDetails(cardToPlay.id);
        const cardMechanics = (cardToPlay.mechanics && cardToPlay.mechanics.length > 0)
            ? cardToPlay.mechanics
            : details.baseMechanics;

        triggerCardBanner({
            name: details.name,
            image: details.image,
            mechanics: cardMechanics,
            isOpponent: false,
        });

        // 2. Envoyer l'action au backend PHP
        const formData = new FormData();
        formData.append("type", "PLAY");
        formData.append("uid", cardUidToPlay);
        fetch("/api/game-action.php", {
            method: "POST",
            body: formData,
        })
        .then(res => res.json())
        .then(result => {
            if (result === "INVALID_KEY") {
                handleAuthLoss();
                return;
            }
            // Si le coup a réussi ou échoué, on rafraîchit l'état immédiatement sans démultiplier les timers
            scheduleFetchState(0);
        })
        .catch(err => {
            console.error("Erreur lors du placement de la carte", err);
        })
        .finally(() => {
            isActionPendingRef.current = false;
            setIsActionPending(false);
        });
    };

    const fetchState = () => {
        if (stateTimeout.current) {
            clearTimeout(stateTimeout.current);
            stateTimeout.current = null;
        }

        // Si une action est en cours d'envoi, différer légèrement le polling pour éviter le chevauchement
        if (isActionPendingRef.current) {
            scheduleFetchState(500);
            return;
        }

        fetch("/api/game-state.php")
            .then(response => response.json())
            .then(response => {
                let data = response;
                if (typeof response === "string") {
                    try {
                        data = JSON.parse(response);
                    } catch {
                        data = response;
                    }
                }

                if (data === "INVALID_KEY" || data === "UNAUTHORIZED" || data === "INVALID_USERNAME_PASSWORD") {
                    handleAuthLoss();
                    return;
                }

                if (data === "WAITING") {
                    setIsWaiting(true);
                } else if (data === "LAST_GAME_WON") {
                    setIsWaiting(false);
                    triggerEndGame("WON");
                    return;
                } else if (data === "LAST_GAME_LOST") {
                    setIsWaiting(false);
                    triggerEndGame("LOST");
                    return;
                } else if (data && typeof data === "object") {
                    setIsWaiting(false);
                    if (typeof data.remainingTurnTime === "number") {
                        setLocalTurnTime(data.remainingTurnTime);
                    }
                    if (data.turn) {
                        setTurnCount(data.turn);
                    } else if (!prevYourTurnRef.current && data.yourTurn) {
                        setTurnCount(prev => prev + 1);
                    }
                    prevYourTurnRef.current = Boolean(data.yourTurn);

                    // Détection des cartes jouées par l'adversaire
                    if (data.opponent && Array.isArray(data.opponent.board)) {
                        const currentOppBoard = data.opponent.board;
                        if (prevOpponentBoardUidsRef.current !== null) {
                            const newMinions = currentOppBoard.filter(
                                m => !prevOpponentBoardUidsRef.current.includes(m.uid)
                            );
                            if (newMinions.length > 0) {
                                const latestMinion = newMinions[newMinions.length - 1];
                                const oppDetails = getCardDetails(latestMinion.id);
                                const oppMechanics = (latestMinion.mechanics && latestMinion.mechanics.length > 0)
                                    ? latestMinion.mechanics
                                    : oppDetails.baseMechanics;

                                triggerCardBanner({
                                    name: oppDetails.name,
                                    image: oppDetails.image,
                                    mechanics: oppMechanics,
                                    isOpponent: true,
                                });
                            }
                        }
                        prevOpponentBoardUidsRef.current = currentOppBoard.map(m => m.uid);
                    }

                    SetCurrentGameState(prevState => ({
                        ...prevState,
                        ...data,
                        opponent: {
                            ...prevState.opponent,
                            ...(data.opponent || {})
                        }
                    }));
                }
                scheduleFetchState(2000);
            })
            .catch(() => {
                scheduleFetchState(2000);
            });
    };
        
    useEffect(() => {
        const turnTimer = setInterval(() => {
            setLocalTurnTime(prev => (prev > 0 ? prev - 1 : 0));
        }, 1000);

        return () => clearInterval(turnTimer);
    }, []);

    useEffect(() => {
        stateTimeout.current = setTimeout(fetchState, 1000);

        return () => {
            if (stateTimeout.current) clearTimeout(stateTimeout.current);
            if (countdownInterval.current) clearInterval(countdownInterval.current);
            if (bannerTimeoutRef.current) clearTimeout(bannerTimeoutRef.current);
        };
    }, []);
    return (
        <div 
            className="relative w-screen h-screen overflow-hidden bg-stone-950 flex flex-col justify-between select-none font-sans text-stone-200"
            style={{
                backgroundImage: `url(${tableBackground})`,
                backgroundSize: "cover",
                backgroundPosition: "center",
            }}
        >
            {/* Voile sombre d'ambiance pour faire ressortir les cartes et les socles */}
            <div className="absolute inset-0 bg-black/40 pointer-events-none" />

            {/* Bannière d'affichage des mécaniques lors d'une carte jouée */}
            <PlayedCardBanner 
                cardEvent={activeCardBanner} 
                onDismiss={() => {
                    if (bannerTimeoutRef.current) clearTimeout(bannerTimeoutRef.current);
                    setActiveCardBanner(null);
                }} 
            />

            {/* ======================================================== */}
            {/* 1. BARRE SUPÉRIEURE : EN-TÊTE DU MATCH                   */}
            {/* ======================================================== */}
            <header className="relative z-30 flex items-center justify-between px-6 py-2 bg-stone-950/85 backdrop-blur-md border-b border-amber-500/25 shadow-lg">
                <div className="flex items-center gap-3">
                    <span className="font-magix text-amber-300 font-extrabold tracking-widest text-base drop-shadow-[0_0_8px_rgba(245,158,11,0.5)]">
                        MAGIX PVP
                    </span>
                    <span className="h-4 w-px bg-amber-500/40" />
                    <span className="text-xs text-amber-200/80 font-magix tracking-wider uppercase">
                        Duel des Mages
                    </span>
                </div>

                {/* Indicateur central du tour et chronomètre */}
                <div className="flex items-center gap-4">
                    <div className={`flex items-center gap-2 px-3 py-1 rounded-full bg-stone-900/90 shadow-sm border ${
                        currentGameState.yourTurn 
                            ? "border-emerald-500/40 text-emerald-300" 
                            : "border-red-500/30 text-stone-400"
                    }`}>
                        <span className={`w-2.5 h-2.5 rounded-full ${
                            currentGameState.yourTurn 
                                ? "bg-emerald-400 animate-pulse shadow-[0_0_8px_rgba(52,211,153,0.8)]" 
                                : "bg-red-500/70"
                        }`} />
                        <span className="font-magix text-xs font-bold uppercase tracking-wider">
                            {currentGameState.yourTurn ? "Votre Tour" : "Tour Adverse"}
                        </span>
                    </div>

                    <div className={`px-3 py-1 rounded-full font-mono text-xs font-bold shadow-inner border transition-all duration-200 ${
                        localTurnTime <= 10 && currentGameState.yourTurn
                            ? "bg-red-950/90 border-red-500 text-red-300 animate-pulse shadow-[0_0_12px_rgba(239,68,68,0.6)]"
                            : "bg-stone-900/90 border-amber-500/40 text-amber-300"
                    }`}>
                        ⏳ {localTurnTime} s
                    </div>
                </div>

                {/* Bouton Abandonner */}
                <button
                    type="button"
                    onClick={handleReturnToLobby}
                    className="px-4 py-1.5 rounded-lg font-magix text-xs font-bold tracking-wider uppercase text-red-200 bg-red-950/70 hover:bg-red-900 border border-red-700/50 hover:border-red-500 shadow-sm transition-all duration-150 cursor-pointer"
                >
                    Abandonner
                </button>
            </header>

            {/* ======================================================== */}
            {/* 2. ZONE PRINCIPALE : PLATEAU, DECKS & HÉROS             */}
            {/* ======================================================== */}
            <div className="relative z-20 flex-1 flex justify-between items-center px-4 overflow-hidden">
                
                {/* ---------------------------------------------------- */}
                {/* CÔTÉ GAUCHE : PIOCHES (DECKS) ET HISTORIQUE          */}
                {/* ---------------------------------------------------- */}
                <aside className="w-28 flex flex-col justify-between items-center h-full py-4 pointer-events-auto">
                    {/* Pioche Adverse */}
                    <div className="flex flex-col items-center group cursor-pointer" title="Deck adverse (22 cartes)">
                        <div className="relative w-14 h-20 rounded-lg bg-gradient-to-br from-stone-900 via-amber-950 to-stone-900 border-2 border-amber-600/50 shadow-xl flex items-center justify-center transform -rotate-3 transition-transform group-hover:-translate-y-1">
                            <div className="absolute inset-1 rounded border border-amber-500/20 flex items-center justify-center">
                                <span className="text-amber-400 text-xs font-serif">✦</span>
                            </div>
                        </div>
                        <span className="mt-1 px-2 py-0.5 rounded-full bg-stone-950/80 border border-amber-500/30 text-[10px] font-mono font-bold text-amber-200">
                            {currentGameState["opponent"]["remainingCardsCount"]}
                        </span>
                    </div>

                    {/* Ornement central / Journal de combat */}
                    <div className="w-12 h-12 rounded-full bg-stone-900/80 border border-amber-500/30 shadow-inner flex items-center justify-center text-amber-400 text-sm font-serif">
                        📜
                    </div>

                    {/* Pioche Joueur */}
                    <div className="flex flex-col items-center group cursor-pointer" title="Votre deck (18 cartes)">
                        <span className="mb-1 px-2 py-0.5 rounded-full bg-stone-950/80 border border-amber-500/30 text-[10px] font-mono font-bold text-amber-200">
                            {currentGameState["remainingCardsCount"]}
                        </span>
                        <div className="relative w-14 h-20 rounded-lg bg-gradient-to-br from-stone-900 via-amber-950 to-stone-900 border-2 border-amber-500/60 shadow-xl flex items-center justify-center transform rotate-3 transition-transform group-hover:-translate-y-1">
                            <div className="absolute inset-1 rounded border border-amber-400/30 flex items-center justify-center">
                                <span className="text-amber-300 text-xs font-serif">✦</span>
                            </div>
                        </div>
                    </div>
                </aside>

                {/* ---------------------------------------------------- */}
                {/* CENTRE : CHAMP DE BATAILLE & HÉROS                   */}
                {/* ---------------------------------------------------- */}
                <main className="flex-1 max-w-5xl h-full flex flex-col justify-between py-1">
                    
                    {/* A. SECTION HÉROS ADVERSE */}
                    <div className="flex flex-col items-center">
                        {/* Main de l'adversaire (cartes dos visible) */}
                        <div className="flex justify-center -space-x-3 mb-1 min-h-[4.25rem]">
                            {Array.from({ length: currentGameState.opponent?.handSize ?? 0 }).map((_, i) => (
                                <div 
                                    key={`opp-card-${i}`} 
                                    className="w-12 h-16 rounded-md bg-gradient-to-br from-stone-900 via-amber-950 to-stone-950 border border-amber-600/50 shadow-md flex items-center justify-center transform hover:-translate-y-1 transition-transform"
                                >
                                    <span className="text-amber-500 text-xs font-serif">✦</span>
                                </div>
                            ))}
                        </div>

                        {/* Plateau du Héros Adverse */}
                        <div 
                            onClick={() => selectedBoardMinionUid && attackTarget(0)}
                            className={`flex items-center gap-6 bg-stone-950/80 backdrop-blur-md px-5 py-1.5 rounded-full border border-amber-500/30 shadow-xl transition-all duration-200 ${
                                selectedBoardMinionUid 
                                    ? "cursor-crosshair ring-2 ring-red-500/70 hover:ring-4 hover:ring-red-500 hover:scale-105 shadow-[0_0_20px_rgba(239,68,68,0.5)] cursor-pointer" 
                                    : ""
                            }`}
                            title={selectedBoardMinionUid ? "Cliquer pour attaquer le héros adverse" : ""}
                        >
                            {/* Pouvoir Héroïque adverse */}
                            <div className="flex flex-col items-center" title="Pouvoir héroïque adverse (2 Mana)">
                                <div className="w-11 h-11 rounded-full bg-stone-900 border-2 border-stone-600 flex items-center justify-center text-xs text-stone-400 shadow-inner">
                                    ⚡
                                </div>
                                <span className="text-[10px] text-stone-400 font-mono mt-0.5">2</span>
                            </div>

                            {/* Portrait Héros Adverse */}
                            <div className="flex items-center gap-3">
                                <div className="relative">
                                    <div className="w-14 h-14 rounded-full bg-stone-900 border-2 border-amber-500/60 overflow-hidden flex items-center justify-center shadow-[0_0_15px_rgba(217,119,6,0.3)]">
                                        <span className="font-magix text-lg font-bold text-amber-200">⚔️</span>
                                    </div>
                                    {/* Points de vie adverse */}
                                    <div className="absolute -bottom-1 -right-1 flex items-center gap-0.5">
                                        <HeartIcon className="w-3.5 h-3.5 text-red-500 fill-red-500 drop-shadow" />
                                        <div className="w-7 h-7 rounded-full bg-gradient-to-br from-red-600 to-red-950 border-2 border-red-300 flex items-center justify-center font-bold text-xs text-white shadow-md">
                                            {currentGameState["opponent"]["hp"]}
                                        </div>
                                    </div>
                                </div>

                                <div className="text-left">
                                    <div className="font-magix text-xs font-bold text-amber-200 tracking-wider uppercase">
                                        {currentGameState["opponent"]["username"]}
                                    </div>
                                    {currentGameState["opponent"].heroClass && (
                                        <div className="inline-flex items-center px-1.5 py-0.2 rounded bg-amber-950/60 border border-amber-500/30 text-[9px] font-magix font-semibold text-amber-300/90 tracking-wide uppercase shadow-sm">
                                            {currentGameState["opponent"].heroClass}
                                        </div>
                                    )}
                                    {/* Cristaux de Mana adverse */}
                                    <div className="flex items-center gap-1 mt-0.5 text-[11px] text-sky-400 font-mono">
                                        <span>💎</span>
                                        <span>{currentGameState["opponent"]["mp"]}</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* B. CHAMP DE BATAILLE (SERVITEURS AVEC IMAGE EN BACKGROUND) */}
                    <div className="my-auto w-full flex flex-col gap-2">
                        
                        {/* Rangée adverse : 7 socles */}
                        <div className="w-full h-28 sm:h-32 flex items-center justify-center gap-2 sm:gap-3 px-2">
                            {(currentGameState.opponent?.board || []).map((minion, idx) => (
                                <BoardMinion 
                                    key={minion.uid || `opp-minion-${minion.id}-${idx}`} 
                                    minion={minion} 
                                    isOpponent={true} 
                                    canBeTargeted={Boolean(selectedBoardMinionUid)}
                                    onSelect={() => selectedBoardMinionUid && attackTarget(minion.uid)}
                                />
                            ))}
                            {Array.from({ length: Math.max(0, 7 - (currentGameState.opponent?.board?.length || 0)) }).map((_, slot) => (
                                <div 
                                    key={`opp-slot-${slot}`}
                                    className="w-20 h-28 sm:w-24 sm:h-32 rounded-xl border-2 border-dashed border-stone-800/60 bg-stone-950/30 flex items-center justify-center text-stone-700 text-xs font-serif"
                                >
                                    ✦
                                </div>
                            ))}
                        </div>

                        {/* Séparateur central orné Magix */}
                        <div className="relative w-full flex items-center justify-center my-0.5">
                            <span className="flex-1 h-px bg-gradient-to-r from-transparent via-amber-500/35 to-transparent" />
                            <div className="mx-4 flex items-center gap-2 px-3 py-0.5 rounded-full bg-stone-950/80 border border-amber-500/20 text-amber-400/90 text-xs font-magix tracking-widest uppercase shadow-sm">
                                <span>✦</span>
                                <span>Champ de Bataille</span>
                                <span>✦</span>
                            </div>
                            <span className="flex-1 h-px bg-gradient-to-r from-transparent via-amber-500/35 to-transparent" />
                        </div>

                        {/* Rangée joueur : 7 socles */}
                        <div className="w-full h-28 sm:h-32 flex items-center justify-center gap-2 sm:gap-3 px-2">
                            {(currentGameState.board || []).map((minion, idx) => (
                                <BoardMinion 
                                    key={minion.uid || `player-minion-${minion.id}-${idx}`} 
                                    minion={minion} 
                                    isOpponent={false} 
                                    isSelected={selectedBoardMinionUid === minion.uid}
                                    onSelect={() => handleSelectBoardMinion(minion)}
                                />
                            ))}
                            {Array.from({ length: Math.max(0, 7 - (currentGameState.board?.length || 0)) }).map((_, slot) => (
                                <div 
                                    key={`player-slot-${slot}`}
                                    className={`w-20 h-28 sm:w-24 sm:h-32 rounded-xl border-2 border-dashed border-stone-800/60 bg-stone-950/30 flex items-center justify-center text-stone-700 text-xs font-serif transition-colors ${
                                        isActionPending
                                            ? "border-amber-500/20 text-stone-600 cursor-wait"
                                            : selectedCardUid 
                                                ? "border-amber-400/80 text-amber-300 shadow-[0_0_15px_rgba(245,158,11,0.3)] cursor-pointer hover:scale-105 hover:bg-amber-950/30" 
                                                : "border-stone-800/60 text-stone-700 cursor-default hover:border-amber-500/40"
                                    }`}
                                    onClick={isActionPending ? undefined : playSelectedCard}
                                >
                                    ✦
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* C. PLATEAU DU HÉROS DU JOUEUR */}
                    <div className="flex items-center justify-center gap-6 bg-stone-950/85 backdrop-blur-md px-6 py-2 rounded-full border border-amber-500/35 shadow-2xl mx-auto">
                        {/* Portrait Héros Joueur */}
                        <div className="flex items-center gap-3">
                            <div className="relative">
                                <div className="w-16 h-16 rounded-full bg-stone-900 border-2 border-amber-400 overflow-hidden flex items-center justify-center shadow-[0_0_20px_rgba(245,158,11,0.45)]">
                                    <span className="font-magix text-xl font-bold text-amber-300">🧙</span>
                                </div>
                                {/* Points de vie Joueur */}
                                <div className="absolute -bottom-1 -right-1 flex items-center gap-0.5">
                                    <HeartIcon className="w-4 h-4 text-red-500 fill-red-500 drop-shadow" />
                                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-red-600 to-red-950 border-2 border-red-300 flex items-center justify-center font-bold text-sm text-white shadow-md">
                                        {currentGameState["hp"]}
                                    </div>
                                </div>
                            </div>

                            <div>
                                <div className="font-magix text-sm font-bold text-amber-200 tracking-wider uppercase">
                                    Joueur
                                </div>
                                {currentGameState.heroClass && (
                                    <div className="inline-flex items-center px-1.5 py-0.2 rounded bg-amber-950/60 border border-amber-500/30 text-[9px] font-magix font-semibold text-amber-300/90 tracking-wide uppercase shadow-sm">
                                        {currentGameState.heroClass}
                                    </div>
                                )}
                                {/* Jauge et Cristaux de Mana */}
                                <div className="flex items-center gap-2 mt-1">
                                    <span className="text-sky-400 text-xs">💎</span>
                                    <span className="text-xs font-mono font-bold text-sky-300">
                                        {currentGameState["mp"]} / {currentGameState["maxMp"]}
                                    </span>
                                    <div className="flex gap-1 ml-1">
                                        {Array.from({ length: currentGameState["maxMp"] || 0 }).map((_, crystal) => (
                                            <div 
                                                key={`mana-gem-${crystal}`}
                                                className={`w-3 h-3 rounded-full ${
                                                    crystal < currentGameState["mp"]
                                                        ? "bg-sky-400 shadow-[0_0_8px_rgba(56,189,248,0.9)]"
                                                        : "bg-stone-800 border border-stone-600"
                                                }`} 
                                            />
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Pouvoir héroïque joueur */}
                        <button
                            type="button"
                            className="w-12 h-12 rounded-full bg-gradient-to-br from-amber-600 to-amber-900 border-2 border-amber-400 flex flex-col items-center justify-center text-stone-950 font-bold hover:scale-105 active:scale-95 transition-all shadow-[0_0_15px_rgba(245,158,11,0.35)] cursor-pointer group"
                            title="Pouvoir héroïque (2 Mana)"
                            onClick={handleHeroPower}
                        >
                            <span className="text-xs group-hover:scale-110 transition-transform">⚡</span>
                            <span className="text-[10px] text-amber-200 font-mono font-black leading-none">2</span>
                        </button>
                    </div>

                </main>

                {/* ---------------------------------------------------- */}
                {/* CÔTÉ DROIT : BOUTON FIN DU TOUR & TOUR ACTUEL        */}
                {/* ---------------------------------------------------- */}
                <aside className="w-28 flex flex-col justify-center items-center h-full pointer-events-auto">
                    <div className="flex flex-col items-center gap-3">
                        <span className="px-3 py-1 rounded-full bg-stone-950/80 border border-amber-500/30 text-[10px] font-magix tracking-wider text-amber-300 uppercase">
                            Tour {currentGameState.turn ?? turnCount}
                        </span>

                        {/* Bouton FIN DU TOUR imposant */}
                        <button
                            type="button"
                            disabled={!currentGameState.yourTurn || isActionPending}
                            onClick={handleEndTurn}
                            className={`w-24 h-24 rounded-full font-magix font-black text-xs uppercase tracking-widest transition-all duration-200 flex flex-col items-center justify-center gap-1 text-center p-2 leading-tight ${
                                currentGameState.yourTurn && !isActionPending
                                    ? "text-stone-950 bg-gradient-to-br from-amber-400 via-amber-500 to-yellow-600 hover:from-amber-300 hover:via-amber-400 hover:to-yellow-500 border-4 border-amber-200 shadow-[0_0_25px_rgba(245,158,11,0.6),inset_0_2px_4px_rgba(255,255,255,0.4)] hover:shadow-[0_0_35px_rgba(245,158,11,0.85)] hover:scale-105 active:scale-95 cursor-pointer animate-pulse"
                                    : "text-stone-500 bg-stone-900 border-4 border-stone-700 shadow-none opacity-60 cursor-not-allowed"
                            }`}
                        >
                            <span>{currentGameState.yourTurn ? "Fin du" : "Tour"}</span>
                            <span>{currentGameState.yourTurn ? "Tour" : "Adverse"}</span>
                        </button>
                    </div>
                </aside>
            </div>

            {/* ======================================================== */}
            {/* 3. MAIN DU JOUEUR (IMAGE EN BACKGROUND ET INFOS AU PREMIER PLAN) */}
            {/* ======================================================== */}
            <footer className="relative z-30 flex justify-center items-end -space-x-3 sm:-space-x-4 pb-2 px-4 pointer-events-auto overflow-visible min-h-[12rem]">
                {currentGameState.hand && currentGameState.hand.length > 0 ? (
                    currentGameState.hand.map((card, index) => (
                        <HandCard 
                            key={card.uid || `hand-${card.id}-${index}`} 
                            card={card} 
                            index={index} 
                            totalCards={currentGameState.hand.length} 
                            isSelected={selectedCardUid === card.uid}
                            onSelect={() => handleSelectCard(card.uid)}
                        />
                    ))
                ) : (
                    <div className="mb-6 px-4 py-1.5 rounded-full bg-stone-950/70 border border-stone-800 text-stone-500 font-magix text-xs tracking-wider">
                        Votre main est vide
                    </div>
                )}
            </footer>

            {/* ======================================================== */}
            {/* 4. OVERLAY D'ATTENTE D'ADVERSAIRE (WAITING)              */}
            {/* ======================================================== */}
            {isWaiting && !endGameResult && (
                <div className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-stone-950/85 backdrop-blur-md px-6 text-center select-none animate-in fade-in duration-300">
                    {/* Orbe arcanique antique avec anneaux runiques */}
                    <div className="relative flex items-center justify-center w-40 h-40 mb-8">
                        {/* Halo lumineux pulsant */}
                        <div className="absolute inset-0 rounded-full bg-amber-500/20 blur-2xl animate-pulse" />
                        
                        {/* Anneau extérieur tournant */}
                        <div className="absolute inset-0 rounded-full border-2 border-dashed border-amber-400/50 animate-spin [animation-duration:12s]" />
                        
                        {/* Deuxième anneau intérieur en sens inverse */}
                        <div className="absolute inset-3 rounded-full border-2 border-amber-500/40 border-t-transparent border-b-transparent animate-spin [animation-direction:reverse] [animation-duration:8s]" />
                        
                        {/* Orbe central brillant */}
                        <div className="relative w-24 h-24 rounded-full bg-gradient-to-br from-amber-400 via-amber-600 to-amber-950 flex items-center justify-center shadow-[0_0_35px_rgba(245,158,11,0.6)] border-2 border-amber-300">
                            <span className="text-3xl animate-pulse">⚔️</span>
                        </div>
                    </div>

                    {/* Textes de statut */}
                    <h2 className="font-magix text-2xl sm:text-3xl font-extrabold text-amber-300 tracking-widest drop-shadow-[0_0_12px_rgba(245,158,11,0.6)] mb-3">
                        EN ATTENTE D'UN ADVERSAIRE
                    </h2>
                    <p className="text-stone-300 text-sm sm:text-base font-serif tracking-wide max-w-md mb-8 flex items-center justify-center gap-1.5">
                        <span>Recherche d'un mage digne de vous défier</span>
                        <span className="inline-flex tracking-widest animate-pulse font-mono font-bold">...</span>
                    </p>

                    {/* Bouton d'annulation */}
                    <button
                        type="button"
                        onClick={handleReturnToLobby}
                        className="px-6 py-2.5 rounded-xl font-magix text-xs sm:text-sm font-bold uppercase tracking-widest text-amber-200 bg-stone-900/90 hover:bg-red-950/80 border border-amber-500/40 hover:border-red-500 text-stone-300 hover:text-red-200 shadow-lg transition-all duration-200 hover:scale-105 active:scale-95 cursor-pointer"
                    >
                        Annuler & Retourner au Lobby
                    </button>
                </div>
            )}

            {/* ======================================================== */}
            {/* 5. OVERLAY DE RÉSULTAT (LAST_GAME_WON / LAST_GAME_LOST)   */}
            {/* ======================================================== */}
            {endGameResult && (
                <div className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-stone-950/90 backdrop-blur-lg px-6 text-center select-none animate-in zoom-in-95 duration-300">
                    <div className={`relative max-w-md w-full p-8 rounded-2xl border-2 shadow-2xl flex flex-col items-center ${
                        endGameResult === "WON" 
                            ? "bg-gradient-to-b from-stone-900 via-amber-950/40 to-stone-950 border-amber-400 shadow-[0_0_50px_rgba(245,158,11,0.4)]" 
                            : "bg-gradient-to-b from-stone-900 via-red-950/40 to-stone-950 border-red-600 shadow-[0_0_50px_rgba(220,38,38,0.4)]"
                    }`}>
                        {/* Halo lumineux */}
                        <div className={`absolute inset-0 rounded-2xl blur-xl pointer-events-none ${
                            endGameResult === "WON" ? "bg-amber-500/10" : "bg-red-500/10"
                        }`} />

                        {/* Icône */}
                        <div className={`w-20 h-20 rounded-full flex items-center justify-center text-4xl mb-4 border-2 shadow-lg ${
                            endGameResult === "WON"
                                ? "bg-gradient-to-br from-amber-400 to-amber-600 border-amber-200 shadow-[0_0_20px_rgba(245,158,11,0.6)]"
                                : "bg-gradient-to-br from-red-600 to-red-900 border-red-400 shadow-[0_0_20px_rgba(220,38,38,0.6)]"
                        }`}>
                            {endGameResult === "WON" ? "🏆" : "💀"}
                        </div>

                        {/* Titre */}
                        <h2 className={`font-magix text-3xl sm:text-4xl font-extrabold tracking-widest mb-2 drop-shadow ${
                            endGameResult === "WON"
                                ? "text-amber-300 drop-shadow-[0_0_15px_rgba(245,158,11,0.8)]"
                                : "text-red-400 drop-shadow-[0_0_15px_rgba(239,68,68,0.8)]"
                        }`}>
                            {endGameResult === "WON" ? "VICTOIRE !" : "DÉFAITE"}
                        </h2>

                        {/* Sous-titre */}
                        <p className="text-stone-300 font-serif text-sm sm:text-base mb-6">
                            {endGameResult === "WON" 
                                ? "Félicitations, vous avez triomphé de votre adversaire !" 
                                : "Votre héros a succombé sous les assauts adverses..."}
                        </p>

                        {/* Compte à rebours */}
                        <div className="flex items-center gap-2 px-4 py-1.5 rounded-full bg-stone-950/90 border border-stone-700/60 text-stone-300 text-xs font-mono font-medium mb-6">
                            <span>⏳</span>
                            <span>Retour au lobby dans <strong className="text-amber-400 text-sm">{countdown}s</strong></span>
                        </div>

                        {/* Bouton pour continuer immédiatement */}
                        <button
                            type="button"
                            onClick={handleReturnToLobby}
                            className={`w-full py-2.5 px-6 rounded-xl font-magix text-xs sm:text-sm font-bold uppercase tracking-wider transition-all duration-200 shadow-md hover:scale-102 active:scale-98 cursor-pointer ${
                                endGameResult === "WON"
                                    ? "bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 text-stone-950 shadow-amber-900/40"
                                    : "bg-gradient-to-r from-red-800 to-red-600 hover:from-red-700 hover:to-red-500 text-white shadow-red-950/50"
                            }`}
                        >
                            Continuer maintenant
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
