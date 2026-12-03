import { useEffect } from "react";

/**
 * Fenêtre modale affichant l'éditeur de deck Magix dans une iframe.
 */
export default function DeckModal({
    isOpen,
    onClose,
    sessionKey,
    isLoading,
    error,
    onRetry,
}) {
    // Ferme la modale avec la touche Échap lorsqu'elle est ouverte
    useEffect(() => {
        if (!isOpen) return;

        const handleKeyDown = (evt) => {
            if (evt.key === "Escape") {
                onClose();
            }
        };

        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [isOpen, onClose]);

    if (!isOpen) return null;

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
            onClick={onClose}
        >
            <div
                className="w-full max-w-6xl rounded-2xl border border-amber-500/50 bg-stone-950/95 shadow-[0_0_40px_rgba(0,0,0,0.9),0_0_25px_rgba(245,158,11,0.25)] overflow-hidden"
                onClick={evt => evt.stopPropagation()}
            >
                {/* En-tête de la modale */}
                <div className="flex items-center justify-between px-5 py-4 border-b border-amber-500/30 bg-stone-900/70">
                    <h2 className="font-magix text-xl sm:text-2xl font-bold tracking-wider uppercase text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-amber-400 to-amber-200">
                        Changer Deck
                    </h2>
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Fermer"
                        className="px-2.5 py-1 rounded-lg text-amber-300/80 hover:text-amber-100 hover:bg-stone-800 border border-transparent hover:border-amber-500/40 transition-colors cursor-pointer text-sm font-bold"
                    >
                        ✕
                    </button>
                </div>

                {/* Contenu : chargement, erreur ou iframe Magix */}
                <div className="bg-stone-950">
                    {isLoading ? (
                        <p className="py-16 text-center text-sm text-amber-200/80">
                            Chargement de l'éditeur de deck...
                        </p>
                    ) : error ? (
                        <div className="p-8 flex flex-col items-center gap-4">
                            <div className="w-full max-w-md px-4 py-3 rounded-lg bg-red-950/85 border border-red-500/50 text-red-200 text-sm text-center">
                                {error}
                            </div>
                            <button
                                type="button"
                                onClick={onRetry}
                                className="px-4 py-1.5 rounded-lg font-magix font-bold text-xs tracking-wider uppercase text-amber-200 bg-stone-900 hover:bg-amber-950/70 border border-amber-500/50 hover:border-amber-400 transition-all cursor-pointer"
                            >
                                Réessayer
                            </button>
                        </div>
                    ) : sessionKey ? (
                        <iframe
                            src={`https://magix.apps-de-cours.com/server/deck/${encodeURIComponent(sessionKey)}`}
                            title="Changer Deck Magix"
                            className="block w-full h-[75vh] min-h-[480px] border-none bg-stone-950"
                        />
                    ) : (
                        <div className="p-8 flex flex-col items-center gap-4">
                            <p className="text-sm text-stone-400 text-center">
                                Clé de session introuvable.
                            </p>
                            <button
                                type="button"
                                onClick={onRetry}
                                className="px-4 py-1.5 rounded-lg font-magix font-bold text-xs tracking-wider uppercase text-amber-200 bg-stone-900 hover:bg-amber-950/70 border border-amber-500/50 hover:border-amber-400 transition-all cursor-pointer"
                            >
                                Réessayer
                            </button>
                        </div>
                    )}
                </div>

                {/* Pied de la modale */}
                <div className="flex items-center justify-end gap-2.5 px-5 py-3.5 border-t border-amber-500/30 bg-stone-900/50">
                    <button
                        type="button"
                        onClick={onClose}
                        className="px-4 py-1.5 rounded-lg font-magix font-bold text-xs tracking-wider uppercase text-stone-200 bg-stone-800/90 hover:bg-stone-700 border border-stone-600/70 transition-all cursor-pointer"
                    >
                        Fermer
                    </button>
                </div>
            </div>
        </div>
    );
}
