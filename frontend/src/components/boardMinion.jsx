import HeartIcon from "./heartIcon";
import SwordIcon from "./swordIcon";
import { getCardDetails, hasMechanic } from "../utils/cardUtils";

/**
 * Serviteur posé sur le champ de bataille (côté joueur ou adverse).
 * @param {object} props
 * @param {object} props.minion - Données du serviteur (id, uid, atk, hp, baseHP, state, mechanics).
 * @param {boolean} [props.isOpponent=false] - Vrai si le serviteur appartient à l'adversaire.
 * @param {boolean} [props.isSelected=false] - Vrai si ce serviteur joueur est sélectionné pour attaquer.
 * @param {boolean} [props.canAttack=false] - Vrai si ce serviteur peut attaquer ce tour-ci.
 * @param {boolean} [props.isValidTarget=false] - Vrai si ce serviteur adverse peut être ciblé.
 * @param {boolean} [props.isDimmed=false] - Vrai si la cible est bloquée (ex: par un Taunt).
 * @param {boolean} [props.isBattlecryShaking=false] - Vrai pendant l'animation Battlecry (2s).
 * @param {Function} [props.onClick] - Callback déclenché au clic sur le socle.
 */
export default function BoardMinion({ 
    minion, 
    isOpponent = false, 
    isSelected = false, 
    canAttack = false, 
    isValidTarget = false, 
    isDimmed = false,
    isBattlecryShaking = false,
    onClick 
}) {
    // Récupère les infos visuelles et fusionne les mécaniques actives avec celles de base
    const details = getCardDetails(minion.id);
    const allMechanics = (minion.mechanics && minion.mechanics.length > 0) ? minion.mechanics : details.baseMechanics;
    const isTaunt = hasMechanic(allMechanics, "taunt") || hasMechanic(allMechanics, "provocation");
    const isDivine = hasMechanic(allMechanics, "divine") || hasMechanic(allMechanics, "bouclier");
    const formattedMechanic = allMechanics.length > 0 ? allMechanics.join(", ") : null;

    // Détermine les bordures et halos selon le camp et l'état de combat
    let borderAndShadowClasses = "";
    if (isOpponent) {
        if (isValidTarget) {
            borderAndShadowClasses = `border-2 border-red-500 ring-4 ring-red-500/80 shadow-[0_0_22px_rgba(239,68,68,0.9)] cursor-crosshair ${isBattlecryShaking ? "" : "animate-pulse"} hover:scale-105 z-20`;
        } else if (isDimmed) {
            borderAndShadowClasses = "border-2 border-stone-800 opacity-40 cursor-not-allowed";
        } else {
            borderAndShadowClasses = isTaunt 
                ? "border-3 border-amber-600 shadow-[0_0_15px_rgba(217,119,6,0.6)]" 
                : "border-2 border-red-500/70 hover:border-red-400";
        }
    } else {
        if (isSelected) {
            borderAndShadowClasses = "border-2 border-emerald-300 ring-4 ring-emerald-400 shadow-[0_0_25px_rgba(52,211,153,0.9)] scale-105 z-30 cursor-pointer";
        } else if (canAttack) {
            borderAndShadowClasses = isTaunt
                ? "border-3 border-emerald-400 ring-2 ring-emerald-400/80 shadow-[0_0_18px_rgba(52,211,153,0.7)] cursor-pointer hover:scale-105"
                : "border-2 border-emerald-400 ring-2 ring-emerald-400/70 shadow-[0_0_15px_rgba(52,211,153,0.6)] cursor-pointer hover:scale-105";
        } else {
            borderAndShadowClasses = isTaunt 
                ? "border-3 border-amber-600 shadow-[0_0_15px_rgba(217,119,6,0.6)]" 
                : "border-2 border-amber-500/70 hover:border-amber-400 shadow-[0_0_10px_rgba(245,158,11,0.3)]";
        }
    }

    return (
        <div 
            onClick={onClick}
            className={`relative w-20 h-28 sm:w-24 sm:h-32 rounded-xl overflow-hidden shadow-md transition-all duration-200 group select-none ${borderAndShadowClasses} ${
                isDivine ? "ring-offset-1 ring-sky-400 shadow-[0_0_12px_rgba(56,189,248,0.5)]" : ""
            } ${isBattlecryShaking ? "animate-battlecry-shake border-amber-300 ring-2 ring-amber-400/90 z-30" : ""}`}
            title={`${details.name}${formattedMechanic ? ` (${formattedMechanic})` : ""}${canAttack ? " - Prêt à attaquer" : ""}${isValidTarget ? " - Cible valide" : ""}`}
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
            {/* Voile dégradé pour la lisibilité des stats */}
            <div className="absolute inset-0 bg-gradient-to-t from-stone-950/95 via-stone-950/30 to-black/30 pointer-events-none" />
            
            {/* Contenu en foreground */}
            <div className="relative z-10 flex flex-col justify-between h-full p-1.5 pointer-events-none">
                <span className="text-[9px] font-magix font-bold text-amber-200 text-center truncate drop-shadow">
                    {details.name}
                </span>

                {/* Badges de mécaniques et d'état (sommeil, prêt, attaquant ou cible) */}
                <div className="flex flex-col items-center gap-0.5 max-w-full">
                    {isBattlecryShaking && (
                        <span className="text-[8px] font-magix font-extrabold text-amber-100 bg-gradient-to-r from-amber-600/95 via-orange-500/95 to-amber-600/95 px-1.5 py-0.5 rounded border border-amber-200 shadow-[0_0_10px_rgba(251,191,36,0.9)] uppercase tracking-wider">
                            ⚡ Battlecry !
                        </span>
                    )}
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
                    {!isOpponent && canAttack && !isSelected && (
                        <span className="text-[7px] font-magix font-bold text-emerald-300 bg-emerald-950/90 px-1 rounded border border-emerald-500/50 shadow-sm animate-pulse">
                            ⚔️ Prêt
                        </span>
                    )}
                    {!isOpponent && isSelected && (
                        <span className="text-[7px] font-magix font-bold text-amber-200 bg-emerald-950 px-1 rounded border border-amber-400 shadow-md">
                            🗡️ Attaque !
                        </span>
                    )}
                    {isOpponent && isValidTarget && (
                        <span className="text-[7px] font-magix font-bold text-red-200 bg-red-950/90 px-1 rounded border border-red-500 shadow-sm animate-pulse">
                            🎯 Cible
                        </span>
                    )}
                </div>

                {/* Statistiques d'attaque (gauche) et de points de vie (droite) */}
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