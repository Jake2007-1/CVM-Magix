/**
 * Bannière flottante temporaire affichant la dernière carte jouée et ses mécaniques.
 * @param {object} props
 * @param {object|null} props.cardEvent - Détails de l'événement (name, image, mechanics, isOpponent).
 * @param {Function} props.onDismiss - Callback pour fermer manuellement la bannière.
 */
export default function PlayedCardBanner({ cardEvent, onDismiss }) {
    // Ne rien afficher lorsqu'aucune carte récente n'est active
    if (!cardEvent) return null;

    const isOpponent = cardEvent.isOpponent;
    const mechanics = cardEvent.mechanics || [];

    return (
        <div 
            onClick={onDismiss}
            // Bordure rouge pour l'adversaire, ambre pour le joueur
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

            {/* Bouton de fermeture (stopPropagation évite de déclencher deux fois onDismiss) */}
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
