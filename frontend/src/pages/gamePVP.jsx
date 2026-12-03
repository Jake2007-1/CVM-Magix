import tableBackground from "../assets/img/backgrounds/table_background.png";
import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router";
import HeartIcon from "../components/heartIcon";
import BoardMinion from "../components/boardMinion";
import HandCard from "../components/handCard";
import PlayedCardBanner from "../components/playedCardBanner";
import Chat from "../components/chat";
import { getCardDetails, hasMechanic, isBattlecryCard } from "../utils/cardUtils";

// État initial par défaut avant la première réponse de /api/game-state.php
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

/**
 * Page principale d'une partie Magix (PVP ou Entraînement) :
 * gère la synchronisation d'état, les actions de jeu et l'affichage du plateau.
 */
export default function GamePVP() {
    const navigate = useNavigate();
    // Vrai lorsque le joueur est en attente d'un adversaire (état "WAITING")
    const [isWaiting, setIsWaiting] = useState(false);
    // Résultat de fin de partie ("WON" | "LOST" | null)
    const [endGameResult, setEndGameResult] = useState(null);
    // Compte à rebours avant le retour automatique au lobby après la fin du match
    const [countdown, setCountdown] = useState(5);
    // État courant de la partie synchronisé avec l'API Magix
    const [currentGameState, SetCurrentGameState] = useState(defaultGameState);
    // Références vers les timers actifs pour pouvoir les nettoyer proprement
    const stateTimeout = useRef(null);
    const countdownInterval = useRef(null);
    // UID de la carte en main ou du serviteur allié actuellement sélectionné
    const [selectedCardUid, setSelectedCardUid] = useState(null);
    const [selectedAttackerUid, setSelectedAttackerUid] = useState(null);
    // Message d'avertissement temporaire affiché en haut de l'écran
    const [actionFeedback, setActionFeedback] = useState("");
    // Compteur local de tours (utilisé en secours si le serveur ne fournit pas "turn")
    const [localTurnCount, setLocalTurnCount] = useState(1);
    // Verrou synchrone (ref) + réactif (state) empêchant tout double envoi d'action
    const isActionPendingRef = useRef(false);
    const [pendingAction, setPendingAction] = useState(null);
    const isActionPending = pendingAction !== null;
    // Mémorise l'état précédent de yourTurn pour détecter les changements de tour
    const prevYourTurnRef = useRef(null);
    // Bannière temporaire affichant la dernière carte jouée et ses mécaniques
    const [activeCardBanner, setActiveCardBanner] = useState(null);
    const bannerTimeoutRef = useRef(null);
    // Liste des UID adverses du tour précédent pour détecter les nouvelles invocations
    const prevOpponentBoardUidsRef = useRef(null);
    // Liste des UID alliés du tour précédent pour détecter les nouveaux déploiements
    const prevPlayerBoardUidsRef = useRef(null);
    // UIDs des serviteurs Battlecry en cours d'animation de tremblement (2s)
    const [shakingMinionUids, setShakingMinionUids] = useState([]);
    const shakeTimeoutsRef = useRef(new Map());

    // Affiche une notification flottante pendant 3 secondes
    const showFeedback = (msg) => {
        setActionFeedback(msg);
        setTimeout(() => setActionFeedback(""), 3000);
    };

    // Affiche la bannière de carte jouée et programme sa disparition après 3,5 secondes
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

    // Nettoie tous les timers de tremblement Battlecry actifs
    const clearAllShakeTimeouts = () => {
        shakeTimeoutsRef.current.forEach((timeoutId) => clearTimeout(timeoutId));
        shakeTimeoutsRef.current.clear();
    };

    // Déclenche le tremblement Battlecry sur un serviteur pendant 2 secondes
    const triggerBattlecryShake = (minionUid) => {
        if (minionUid === undefined || minionUid === null) return;

        const existingTimeout = shakeTimeoutsRef.current.get(minionUid);
        if (existingTimeout) {
            clearTimeout(existingTimeout);
        }

        setShakingMinionUids(prev => (prev.includes(minionUid) ? prev : [...prev, minionUid]));

        const timeoutId = setTimeout(() => {
            setShakingMinionUids(prev => prev.filter(uid => uid !== minionUid));
            shakeTimeoutsRef.current.delete(minionUid);
        }, 2000);

        shakeTimeoutsRef.current.set(minionUid, timeoutId);
    };

    // Nettoie les timers et redirige vers la connexion si la session/clé expire
    const handleAuthLoss = () => {
        if (stateTimeout.current) clearTimeout(stateTimeout.current);
        if (countdownInterval.current) clearInterval(countdownInterval.current);
        if (bannerTimeoutRef.current) clearTimeout(bannerTimeoutRef.current);
        clearAllShakeTimeouts();
        console.warn("Session expirée ou clé invalide. Redirection vers l'écran de connexion.");
        navigate("/");
    };

    // Sélectionne ou désélectionne une carte de la main du joueur
    const handleSelectCard = (uid) => {
        if (isActionPendingRef.current) return;
        setSelectedAttackerUid(null); // Désélectionne tout attaquant
        setSelectedCardUid(prevUid => (prevUid === uid ? null : uid));
    };

    // Sélectionne ou désélectionne un serviteur allié pour lancer une attaque
    const handleSelectAttacker = (uid) => {
        if (isActionPendingRef.current) return;
        setSelectedCardUid(null); // Désélectionne toute carte en main
        setSelectedAttackerUid(prevUid => (prevUid === uid ? null : uid));
    };

    // Abandonne la partie en cours (SURRENDER) si nécessaire puis retourne au lobby
    const handleReturnToLobby = () => {
        if (stateTimeout.current) clearTimeout(stateTimeout.current);
        if (countdownInterval.current) clearInterval(countdownInterval.current);
        if (bannerTimeoutRef.current) clearTimeout(bannerTimeoutRef.current);
        clearAllShakeTimeouts();

        // Si la partie est déjà terminée, retourne directement sans envoyer SURRENDER
        if (endGameResult) {
            navigate("/lobby");
            return;
        }

        if (isActionPendingRef.current) return;
        isActionPendingRef.current = true;
        setPendingAction("SURRENDER");

        const formData = new FormData();
        formData.append("type", "SURRENDER");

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
            navigate("/lobby");
        })
        .catch(err => {
            console.error("Erreur lors de l'abandon de la partie", err);
            navigate("/lobby");
        })
        .finally(() => {
            isActionPendingRef.current = false;
            setPendingAction(null);
        });
    };

    // Déclenche l'écran de victoire/défaite et un compte à rebours de 5s vers le lobby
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

    // Envoie une action à /api/game-action.php en garantissant qu'une seule action est en vol à la fois
    const sendGameAction = (actionType, fields = {}, errorLabel = "Erreur lors de l'action") => {
        if (isActionPendingRef.current) return;

        isActionPendingRef.current = true;
        setPendingAction(actionType);
        setSelectedCardUid(null);
        setSelectedAttackerUid(null);

        const formData = new FormData();
        formData.append("type", actionType);
        Object.entries(fields).forEach(([key, value]) => {
            formData.append(key, value);
        });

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
            if (typeof result === "string" && result !== "OK") {
                showFeedback(result);
            }
        })
        .catch(err => {
            console.error(errorLabel, err);
            showFeedback("Erreur de communication avec le serveur.");
        })
        .finally(() => {
            // Libère le verrou quelle que soit l'issue de la requête
            isActionPendingRef.current = false;
            setPendingAction(null);
        });
    };

    // Joue la carte sélectionnée en main après vérification du tour et du mana
    const handlePlaySelectedCard = () => {
        if (isActionPendingRef.current) return;
        if (!selectedCardUid) return;
        const cardToPlay = currentGameState.hand.find(c => c.uid === selectedCardUid);
        if (!cardToPlay) return;

        if (!currentGameState.yourTurn) {
            showFeedback("Ce n'est pas votre tour !");
            return;
        }
        if (cardToPlay.cost > currentGameState.mp) {
            showFeedback("Pas assez de mana !");
            return;
        }
        if ((currentGameState.board?.length || 0) >= 7) {
            showFeedback("Votre plateau est plein !");
            return;
        }

        const details = getCardDetails(cardToPlay.id);
        const cardMechanics = (cardToPlay.mechanics && cardToPlay.mechanics.length > 0)
            ? cardToPlay.mechanics
            : details.baseMechanics;

        // Affiche immédiatement la bannière de la carte jouée par le joueur
        triggerCardBanner({
            name: details.name,
            image: details.image,
            mechanics: cardMechanics,
            isOpponent: false,
        });

        sendGameAction("PLAY", { uid: selectedCardUid }, "Erreur lors du placement de la carte");
    };

    // Active le pouvoir héroïque (coût : 2 mana, utilisable une fois par tour)
    const handleHeroPower = () => {
        if (isActionPendingRef.current) return;
        if (!currentGameState.yourTurn) {
            showFeedback("Ce n'est pas votre tour !");
            return;
        }
        if (currentGameState.heroPowerAlreadyUsed) {
            showFeedback("Pouvoir héroïque déjà utilisé ce tour-ci !");
            return;
        }
        if (currentGameState.mp < 2) {
            showFeedback("Pas assez de mana !");
            return;
        }

        sendGameAction("HERO_POWER", {}, "Erreur lors du pouvoir héroïque");
    };

    // Lance une attaque avec le serviteur sélectionné vers une cible (0 = héros adverse)
    const handleAttack = (targetUid) => {
        if (isActionPendingRef.current) return;
        if (!selectedAttackerUid) return;

        if (!currentGameState.yourTurn) {
            showFeedback("Ce n'est pas votre tour !");
            return;
        }

        const attacker = (currentGameState.board || []).find(m => m.uid === selectedAttackerUid);
        if (!attacker) return;

        if (attacker.state === "SLEEP") {
            showFeedback("Ce serviteur est encore endormi !");
            return;
        }
        if (attacker.atk <= 0) {
            showFeedback("Ce serviteur n'a pas d'attaque !");
            return;
        }

        sendGameAction(
            "ATTACK",
            { uid: selectedAttackerUid, targetuid: targetUid },
            "Erreur lors de l'attaque"
        );
    };

    // Termine le tour du joueur courant
    const handleEndTurn = () => {
        if (isActionPendingRef.current) return;
        if (!currentGameState.yourTurn) {
            showFeedback("Ce n'est pas votre tour !");
            return;
        }

        sendGameAction("END_TURN", {}, "Erreur lors de la fin du tour");
    };

    // Interroge /api/game-state.php toutes les 2 secondes pour synchroniser la partie
    const fetchState = () => {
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

                    // Détection des cartes Battlecry déployées par le joueur (nouveaux UID sur le plateau)
                    if (Array.isArray(data.board)) {
                        if (prevPlayerBoardUidsRef.current !== null) {
                            const newPlayerMinions = data.board.filter(
                                m => !prevPlayerBoardUidsRef.current.includes(m.uid)
                            );
                            newPlayerMinions.forEach(minion => {
                                const playerDetails = getCardDetails(minion.id);
                                const playerMechanics = (minion.mechanics && minion.mechanics.length > 0)
                                    ? minion.mechanics
                                    : playerDetails.baseMechanics;
                                if (isBattlecryCard(playerMechanics)) {
                                    triggerBattlecryShake(minion.uid);
                                }
                            });
                        }
                        prevPlayerBoardUidsRef.current = data.board.map(m => m.uid);
                    }

                    // Détection des cartes jouées par l'adversaire (nouveaux UID sur le plateau)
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

                                newMinions.forEach(minion => {
                                    const mDetails = getCardDetails(minion.id);
                                    const mMechanics = (minion.mechanics && minion.mechanics.length > 0)
                                        ? minion.mechanics
                                        : mDetails.baseMechanics;
                                    if (isBattlecryCard(mMechanics)) {
                                        triggerBattlecryShake(minion.uid);
                                    }
                                });
                            }
                        }
                        prevOpponentBoardUidsRef.current = currentOppBoard.map(m => m.uid);
                    }

                    SetCurrentGameState(prevState => {
                        // Détecte le passage de tour (false -> true) pour incrémenter le compteur de tours local
                        if (prevYourTurnRef.current === false && data.yourTurn === true) {
                            setLocalTurnCount(prev => prev + 1);
                        }
                        prevYourTurnRef.current = data.yourTurn;

                        return {
                            ...prevState,
                            ...data,
                            opponent: {
                                ...prevState.opponent,
                                ...(data.opponent || {})
                            }
                        };
                    });
                }
                stateTimeout.current = setTimeout(fetchState, 2000);
            })
            .catch(() => {
                stateTimeout.current = setTimeout(fetchState, 2000);
            });
    };
        
    // Lance le polling initial après 1 seconde et nettoie tous les timers au démontage
    useEffect(() => {
        stateTimeout.current = setTimeout(fetchState, 1000);

        return () => {
            if (stateTimeout.current) clearTimeout(stateTimeout.current);
            if (countdownInterval.current) clearInterval(countdownInterval.current);
            if (bannerTimeoutRef.current) clearTimeout(bannerTimeoutRef.current);
            clearAllShakeTimeouts();
        };
    }, []);

    // Décompte fluide seconde par seconde pour le temps restant du tour
    useEffect(() => {
        const timerInterval = setInterval(() => {
            SetCurrentGameState(prev => {
                if (prev.remainingTurnTime > 0) {
                    return {
                        ...prev,
                        remainingTurnTime: prev.remainingTurnTime - 1
                    };
                }
                return prev;
            });
        }, 1000);

        return () => clearInterval(timerInterval);
    }, []);

    // Calcul dynamique du numéro de tour
    const displayTurn = currentGameState.turn ?? currentGameState.turnCount ?? Math.max(localTurnCount, currentGameState.maxMp || 1);

    // Calcul des serviteurs adverses avec Provocation (Taunt)
    const oppTauntMinions = (currentGameState.opponent?.board || []).filter(m => {
        const details = getCardDetails(m.id);
        const mechanics = (m.mechanics && m.mechanics.length > 0) ? m.mechanics : details.baseMechanics;
        return hasMechanic(mechanics, "taunt") || hasMechanic(mechanics, "provocation");
    });
    const hasOpponentTaunt = oppTauntMinions.length > 0;
    const canAttackOpponentHero = selectedAttackerUid !== null && !hasOpponentTaunt;
    const isBoardFull = (currentGameState.board?.length || 0) >= 7;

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

            {/* Notification flottante d'action / avertissement */}
            {actionFeedback && (
                <div className={`absolute ${activeCardBanner ? "top-32" : "top-14"} left-1/2 -translate-x-1/2 z-50 px-4 py-1.5 rounded-full bg-amber-950/95 border border-amber-500/60 text-amber-200 text-xs sm:text-sm font-magix tracking-wide shadow-[0_0_20px_rgba(245,158,11,0.5)] backdrop-blur-md animate-in fade-in slide-in-from-top-2 flex items-center gap-2 pointer-events-none`}>
                    <span>⚠️</span>
                    <span>{actionFeedback}</span>
                </div>
            )}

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

                    <div className={`px-3 py-1 rounded-full bg-stone-900/90 border font-mono text-xs font-bold shadow-inner transition-all ${
                        currentGameState.remainingTurnTime <= 5 && currentGameState.yourTurn
                            ? "border-red-500 text-red-400 animate-pulse shadow-[0_0_12px_rgba(239,68,68,0.7)]"
                            : currentGameState.remainingTurnTime <= 10 && currentGameState.yourTurn
                                ? "border-amber-500 text-amber-300"
                                : "border-amber-500/40 text-amber-300"
                    }`}>
                        ⏳ {currentGameState["remainingTurnTime"]} s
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
                <main className={`flex-1 max-w-5xl h-full flex flex-col justify-between py-1 ${isActionPending ? "pointer-events-none cursor-wait" : ""}`}>
                    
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
                        <div className="flex items-center gap-6 bg-stone-950/80 backdrop-blur-md px-5 py-1.5 rounded-full border border-amber-500/30 shadow-xl">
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
                                    <div 
                                        className={`w-14 h-14 rounded-full bg-stone-900 border-2 overflow-hidden flex items-center justify-center transition-all duration-200 ${
                                            canAttackOpponentHero
                                                ? "border-red-500 ring-4 ring-red-500/80 shadow-[0_0_25px_rgba(239,68,68,0.9)] cursor-crosshair animate-pulse scale-105"
                                                : "border-amber-500/60 shadow-[0_0_15px_rgba(217,119,6,0.3)]"
                                        }`}
                                        onClick={() => {
                                            if (canAttackOpponentHero) {
                                                handleAttack(0);
                                            } else if (selectedAttackerUid !== null && hasOpponentTaunt) {
                                                showFeedback("Vous devez attaquer un serviteur avec Provocation !");
                                            }
                                        }}
                                        title={canAttackOpponentHero ? "Attaquer le héros adverse directement !" : (selectedAttackerUid ? "Attaque directe bloquée par Provocation" : "Héros adverse")}
                                    >
                                        <span className="font-magix text-lg font-bold text-amber-200">
                                            {canAttackOpponentHero ? "🎯" : "⚔️"}
                                        </span>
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
                            {(currentGameState.opponent?.board || []).map((minion, idx) => {
                                const details = getCardDetails(minion.id);
                                const mechanics = (minion.mechanics && minion.mechanics.length > 0) ? minion.mechanics : details.baseMechanics;
                                const isTauntMinion = hasMechanic(mechanics, "taunt") || hasMechanic(mechanics, "provocation");
                                const isValidTarget = selectedAttackerUid !== null && (!hasOpponentTaunt || isTauntMinion);
                                const isDimmed = selectedAttackerUid !== null && hasOpponentTaunt && !isTauntMinion;

                                return (
                                    <BoardMinion 
                                        key={minion.uid || `opp-minion-${minion.id}-${idx}`} 
                                        minion={minion} 
                                        isOpponent={true} 
                                        isValidTarget={isValidTarget}
                                        isDimmed={isDimmed}
                                        isBattlecryShaking={shakingMinionUids.includes(minion.uid)}
                                        onClick={() => {
                                            if (isValidTarget) {
                                                handleAttack(minion.uid);
                                            } else if (isDimmed) {
                                                showFeedback("Vous devez attaquer un serviteur avec Provocation !");
                                            }
                                        }}
                                    />
                                );
                            })}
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
                            {(currentGameState.board || []).map((minion, idx) => {
                                const canAttack = currentGameState.yourTurn && minion.state !== "SLEEP" && minion.atk > 0;
                                const isSelected = selectedAttackerUid === minion.uid;

                                return (
                                    <BoardMinion 
                                        key={minion.uid || `player-minion-${minion.id}-${idx}`} 
                                        minion={minion} 
                                        isOpponent={false} 
                                        canAttack={canAttack}
                                        isSelected={isSelected}
                                        isBattlecryShaking={shakingMinionUids.includes(minion.uid)}
                                        onClick={() => {
                                            if (canAttack) {
                                                handleSelectAttacker(minion.uid);
                                            } else if (minion.state === "SLEEP") {
                                                showFeedback("Ce serviteur dort encore ce tour-ci !");
                                            } else if (minion.atk <= 0) {
                                                showFeedback("Ce serviteur n'a pas de point d'attaque !");
                                            } else if (!currentGameState.yourTurn) {
                                                showFeedback("Ce n'est pas votre tour !");
                                            }
                                        }}
                                    />
                                );
                            })}
                            {Array.from({ length: Math.max(0, 7 - (currentGameState.board?.length || 0)) }).map((_, slot) => (
                                <div 
                                    key={`player-slot-${slot}`}
                                    className={`w-20 h-28 sm:w-24 sm:h-32 rounded-xl border-2 border-dashed border-stone-800/60 bg-stone-950/30 flex items-center justify-center text-stone-700 text-xs font-serif hover:border-amber-500/40 transition-colors cursor-pointer ${
                                        selectedCardUid 
                                            ? "border-amber-400/80 text-amber-300 shadow-[0_0_15px_rgba(245,158,11,0.3)] cursor-pointer hover:scale-105 hover:bg-amber-950/30" 
                                            : "border-stone-800/60 text-stone-700 cursor-default"
                                    }`}
                                    onClick={handlePlaySelectedCard}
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
                            onClick={handleHeroPower}
                            disabled={isActionPending || !currentGameState.yourTurn || currentGameState.heroPowerAlreadyUsed || currentGameState.mp < 2}
                            className={`w-12 h-12 rounded-full bg-gradient-to-br from-amber-600 to-amber-900 border-2 border-amber-400 flex flex-col items-center justify-center text-stone-950 font-bold transition-all shadow-[0_0_15px_rgba(245,158,11,0.35)] group ${
                                isActionPending || !currentGameState.yourTurn || currentGameState.heroPowerAlreadyUsed || currentGameState.mp < 2
                                    ? "opacity-50 cursor-not-allowed"
                                    : "hover:scale-105 active:scale-95 cursor-pointer"
                            }`}
                            title={
                                currentGameState.heroPowerAlreadyUsed
                                    ? "Pouvoir héroïque déjà utilisé ce tour"
                                    : "Pouvoir héroïque (2 Mana)"
                            }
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
                        {/* Compteur de tour dynamique */}
                        <div className="flex flex-col items-center gap-1">
                            <span className={`px-3 py-1 rounded-full border text-[11px] font-magix tracking-wider uppercase shadow-md transition-all ${
                                currentGameState.yourTurn
                                    ? "bg-amber-950/85 border-amber-500/50 text-amber-300 shadow-[0_0_12px_rgba(245,158,11,0.35)]"
                                    : "bg-stone-900/90 border-stone-700/50 text-stone-400"
                            }`}>
                                Tour {displayTurn}
                            </span>
                        </div>

                        {/* Bouton FIN DU TOUR dynamique */}
                        <button
                            type="button"
                            onClick={handleEndTurn}
                            disabled={isActionPending}
                            className={`w-24 h-24 rounded-full font-magix font-black text-xs uppercase tracking-widest transition-all duration-200 flex flex-col items-center justify-center gap-1 text-center p-2 leading-tight select-none ${
                                currentGameState.yourTurn
                                    ? `bg-gradient-to-br from-amber-400 via-amber-500 to-yellow-600 hover:from-amber-300 hover:via-amber-400 hover:to-yellow-500 border-4 border-amber-200 text-stone-950 shadow-[0_0_25px_rgba(245,158,11,0.6),inset_0_2px_4px_rgba(255,255,255,0.4)] hover:shadow-[0_0_35px_rgba(245,158,11,0.85)] hover:scale-105 active:scale-95 cursor-pointer ${
                                        currentGameState.remainingTurnTime <= 5 ? "animate-bounce" : ""
                                    }`
                                    : "bg-gradient-to-br from-stone-900 to-stone-950 border-4 border-stone-700/60 text-stone-500 shadow-inner opacity-60 cursor-not-allowed hover:opacity-75"
                            } ${isActionPending ? "opacity-70 cursor-wait" : ""}`}
                            title={currentGameState.yourTurn ? "Terminer votre tour" : "Ce n'est pas votre tour"}
                        >
                            {pendingAction === "END_TURN" ? (
                                <>
                                    <span className="text-base animate-spin">⏳</span>
                                    <span className="text-[10px] font-bold">Envoi...</span>
                                </>
                            ) : currentGameState.yourTurn ? (
                                <>
                                    <span>Fin du</span>
                                    <span>Tour</span>
                                </>
                            ) : (
                                <>
                                    <span className="text-[10px] text-stone-400 font-semibold tracking-wider">Tour</span>
                                    <span className="text-xs text-stone-300 font-bold uppercase tracking-wide">Adverse</span>
                                </>
                            )}
                        </button>
                    </div>
                </aside>
            </div>

            {/* ======================================================== */}
            {/* 3. MAIN DU JOUEUR (IMAGE EN BACKGROUND ET INFOS AU PREMIER PLAN) */}
            {/* ======================================================== */}
            <footer className={`relative z-30 flex justify-center items-end -space-x-3 sm:-space-x-4 pb-2 px-4 overflow-visible min-h-[12rem] ${isActionPending ? "pointer-events-none opacity-80 cursor-wait" : "pointer-events-auto"}`}>
                {currentGameState.hand && currentGameState.hand.length > 0 ? (
                    currentGameState.hand.map((card, index) => {
                        const canPlay = currentGameState.yourTurn && !isBoardFull && card.cost <= currentGameState.mp;
                        return (
                            <HandCard 
                                key={card.uid || `hand-${card.id}-${index}`} 
                                card={card} 
                                index={index} 
                                totalCards={currentGameState.hand.length} 
                                isSelected={selectedCardUid === card.uid}
                                canPlay={canPlay}
                                onSelect={() => handleSelectCard(card.uid)}
                            />
                        );
                    })
                ) : (
                    <div className="mb-6 px-4 py-1.5 rounded-full bg-stone-950/70 border border-stone-800 text-stone-500 font-magix text-xs tracking-wider">
                        Votre main est vide
                    </div>
                )}
            </footer>

            {/* Tchat flottant en bas à gauche avec bouton Cacher / Afficher */}
            <Chat
                variant="floating"
                collapsible={true}
                defaultOpen={false}
                width={380}
                height={320}
            />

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
