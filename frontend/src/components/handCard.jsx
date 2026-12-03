import HeartIcon from "./heartIcon";
import SwordIcon from "./swordIcon";
import { getCardDetails, hasMechanic } from "../utils/cardUtils";

/**
 * Carte affichée dans la main du joueur avec effet d'éventail et sélection.
 * @param {object} props
 * @param {object} props.card - Données de la carte (id, uid, cost, atk, hp, mechanics).
 * @param {number} props.index - Position de la carte dans la main.
 * @param {number} props.totalCards - Nombre total de cartes en main pour l'angle d'éventail.
 * @param {boolean} props.isSelected - Indique si la carte est actuellement sélectionnée.
 * @param {boolean} [props.canPlay=true] - Indique si la carte peut être jouée actuellement.
 * @param {Function} props.onSelect - Callback déclenché au clic sur la carte.
 */
export default function HandCard({ card, index, totalCards, isSelected, canPlay = true, onSelect }) {
    // Récupère l'illustration, le nom et les mécaniques de base depuis cartes.json
    const details = getCardDetails(card.id);
    const allMechanics = (card.mechanics && card.mechanics.length > 0) ? card.mechanics : details.baseMechanics;
    const formattedMechanic = allMechanics.length > 0 ? allMechanics.join(", ") : null;
    const isTaunt = hasMechanic(allMechanics, "taunt") || hasMechanic(allMechanics, "provocation");
    const isDivine = hasMechanic(allMechanics, "divine") || hasMechanic(allMechanics, "bouclier");

    // Calcul de l'angle d'inclinaison pour former un éventail centré
    const angleStep = totalCards > 5 ? 3 : 4;
    const mid = (totalCards - 1) / 2;
    const rotation = (index - mid) * angleStep;

    let cardStateClasses = "";
    if (isSelected && canPlay) {
        cardStateClasses = "-translate-y-10 scale-110 z-50 border-amber-300 ring-4 ring-amber-400 shadow-[0_0_35px_rgba(245,158,11,1)]";
    } else if (isSelected && !canPlay) {
        cardStateClasses = "-translate-y-10 scale-110 z-50 border-purple-300 ring-4 ring-purple-400 shadow-[0_0_35px_rgba(168,85,247,1)]";
    } else if (!isSelected && !canPlay) {
        cardStateClasses = "border-purple-400/90 ring-2 ring-purple-500/70 shadow-[0_0_22px_rgba(168,85,247,0.8)] hover:-translate-y-8 hover:scale-110 hover:z-40 hover:border-purple-300 hover:ring-purple-400 hover:shadow-[0_0_30px_rgba(192,132,252,0.95)]";
    } else {
        cardStateClasses = `shadow-2xl hover:-translate-y-8 hover:scale-110 hover:z-40 hover:border-amber-400 hover:shadow-[0_0_25px_rgba(245,158,11,0.8)] ${
            isTaunt ? "border-amber-400" : "border-amber-500/80"
        } ${isDivine ? "ring-2 ring-sky-400/80" : ""}`;
    }

    return (
        <div 
            onClick={onSelect}
            className={`relative w-28 h-44 sm:w-34 sm:h-52 rounded-2xl overflow-hidden border-2 cursor-pointer transition-all duration-200 group select-none ${cardStateClasses}`}
            style={{
                // Redresse la carte lorsqu'elle est sélectionnée
                transform: isSelected ? "rotate(0deg)" : `rotate(${rotation}deg)`,
            }}
            title={`${details.name}${formattedMechanic ? ` - ${formattedMechanic}` : ""}${!canPlay ? " (Non jouable)" : ""}`}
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
            {/* Dégradé sombre pour garantir la lisibilité du texte par-dessus l'image */}
            <div className="absolute inset-0 bg-gradient-to-t from-stone-950 via-stone-950/40 to-black/30 pointer-events-none" />

            {/* Contenu en foreground */}
            <div className="relative z-10 flex flex-col justify-between h-full p-2 pointer-events-none">
                {/* Coût en Mana */}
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