import { useState, useEffect, useRef, useCallback } from "react";

/**
 * Composant réutilisable affichant le tchat Magix via iframe.
 * @param {object} props
 * @param {"inline"|"floating"} [props.variant="inline"] - Mode d'affichage (intégré au lobby ou panneau flottant en partie).
 * @param {boolean} [props.collapsible=false] - Affiche un bouton Cacher/Afficher lorsqu'il est à true.
 * @param {boolean} [props.defaultOpen=true] - Visibilité initiale lorsque collapsible est à true.
 * @param {number} [props.width=700] - Largeur de l'iframe du tchat en pixels.
 * @param {number} [props.height=365] - Hauteur de l'iframe du tchat en pixels.
 */
export default function Chat({
    variant = "inline",
    collapsible = false,
    defaultOpen = true,
    width = 700,
    height = 365,
}) {
    // Clé de session Magix utilisée pour charger l'iframe du tchat
    const [key, setKey] = useState("");
    const [isOpen, setIsOpen] = useState(collapsible ? defaultOpen : true);
    const chatRef = useRef(null);
    const styleTimeoutsRef = useRef([]);

    const visible = collapsible ? isOpen : true;

    // Récupère la clé de session côté backend au montage du composant
    useEffect(() => {
        let isMounted = true;

        fetch("/api/lobby.php")
            .then(reponse => reponse.json())
            .then(result => {
                if (!isMounted) return;
                if (result && typeof result === "string" && result !== "INVALID_KEY") {
                    setKey(result);
                } else if (result?.key) {
                    setKey(result.key);
                }
            })
            .catch(() => {});

        return () => {
            isMounted = false;
        };
    }, []);

    // Nettoie les timers d'injection de styles en attente
    const clearStyleTimeouts = useCallback(() => {
        styleTimeoutsRef.current.forEach(id => clearTimeout(id));
        styleTimeoutsRef.current = [];
    }, []);

    // Injecte le thème visuel Magix dans l'iframe du tchat externe via postMessage
    const applyStyles = useCallback(() => {
        const styles = {
            fontColor: "#fef3c7",
            backgroundColor: "rgba(20, 16, 13, 0.85)",
            fontGoogleName: "Cinzel",
            fontSize: "13px",
            hideIcons: false,
            inputBackgroundColor: "rgba(28, 25, 23, 0.95)",
            inputFontColor: "#fef3c7",
            height: `${Math.max(100, height)}px`,
            padding: "6px 0",
            memberListFontColor: "#fbbf24",
            borderColor: "rgba(217, 119, 6, 0.4)",
            memberListBackgroundColor: "rgba(12, 10, 9, 0.95)",
            hideScrollBar: true,
        };

        clearStyleTimeouts();
        const t1 = setTimeout(() => {
            if (chatRef.current?.contentWindow) {
                chatRef.current.contentWindow.postMessage(JSON.stringify(styles), "*");
            }
        }, 100);
        const t2 = setTimeout(() => {
            if (chatRef.current?.contentWindow) {
                chatRef.current.contentWindow.postMessage(JSON.stringify(styles), "*");
            }
        }, 500);
        const t3 = setTimeout(() => {
            if (chatRef.current?.contentWindow) {
                chatRef.current.contentWindow.postMessage(JSON.stringify(styles), "*");
            }
        }, 1200);
        styleTimeoutsRef.current = [t1, t2, t3];
    }, [height, clearStyleTimeouts]);

    // Réapplique le style lorsque le tchat devient visible ou que la clé arrive
    useEffect(() => {
        if (visible && key) {
            applyStyles();
        }
    }, [visible, key, applyStyles]);

    // Nettoie les timers au démontage du composant
    useEffect(() => {
        return () => {
            clearStyleTimeouts();
        };
    }, [clearStyleTimeouts]);

    const chatIframe = key ? (
        <iframe
            ref={chatRef}
            width={width}
            height={height}
            scrolling="no"
            onLoad={applyStyles}
            src={`https://magix.apps-de-cours.com/server/chat/${key}`}
            className="block border-none max-w-full overflow-hidden"
            title="Chat Magix"
        />
    ) : (
        <div
            style={{ width, height }}
            className="max-w-full flex items-center justify-center text-xs font-magix text-amber-200/70 tracking-wider"
        >
            Chargement du tchat...
        </div>
    );

    if (variant === "floating") {
        return (
            <div className="fixed bottom-4 left-4 z-40 flex flex-col items-start gap-2 pointer-events-none select-none">
                <div
                    className={`pointer-events-auto rounded-2xl overflow-hidden border border-amber-500/40 shadow-[0_0_30px_rgba(0,0,0,0.9),0_0_18px_rgba(217,119,6,0.25)] backdrop-blur-md bg-stone-950/90 ${
                        visible ? "block" : "hidden"
                    }`}
                >
                    <div className="flex items-center justify-between px-3 py-1.5 bg-stone-900/90 border-b border-amber-500/30">
                        <span className="font-magix text-xs font-bold tracking-wider uppercase text-amber-300 flex items-center gap-1.5">
                            <span>💬</span>
                            <span>Tchat Magix</span>
                        </span>
                        {collapsible && (
                            <button
                                type="button"
                                onClick={() => setIsOpen(false)}
                                className="px-2 py-0.5 rounded-md text-[11px] font-magix font-bold uppercase tracking-wider text-amber-200/80 hover:text-amber-100 bg-stone-950/80 hover:bg-stone-800 border border-amber-500/30 hover:border-amber-400/60 transition-colors cursor-pointer"
                            >
                                ✕ Cacher
                            </button>
                        )}
                    </div>
                    {chatIframe}
                </div>

                {collapsible && (
                    <button
                        type="button"
                        onClick={() => setIsOpen(prev => !prev)}
                        aria-expanded={visible}
                        className="pointer-events-auto px-4 py-2 rounded-xl font-magix font-bold text-xs tracking-wider uppercase text-amber-200 bg-stone-950/90 hover:bg-amber-950/80 border border-amber-500/60 hover:border-amber-400 shadow-[0_0_18px_rgba(0,0,0,0.8),0_0_15px_rgba(217,119,6,0.25)] hover:shadow-[0_0_24px_rgba(245,158,11,0.45)] hover:scale-105 active:scale-95 transition-all duration-200 cursor-pointer backdrop-blur-md flex items-center gap-2"
                    >
                        <span>💬</span>
                        <span>{visible ? "Cacher le tchat" : "Afficher le tchat"}</span>
                    </button>
                )}
            </div>
        );
    }

    return (
        <div className="pointer-events-auto rounded-2xl overflow-hidden border border-amber-500/30 shadow-[0_0_30px_rgba(0,0,0,0.85),0_0_15px_rgba(217,119,6,0.2)] backdrop-blur-md bg-stone-950/80">
            {collapsible && (
                <div className="flex items-center justify-between px-3 py-1.5 bg-stone-900/90 border-b border-amber-500/30">
                    <span className="font-magix text-xs font-bold tracking-wider uppercase text-amber-300 flex items-center gap-1.5">
                        <span>💬</span>
                        <span>Tchat Magix</span>
                    </span>
                    <button
                        type="button"
                        onClick={() => setIsOpen(prev => !prev)}
                        aria-expanded={visible}
                        className="px-2.5 py-0.5 rounded-md text-[11px] font-magix font-bold uppercase tracking-wider text-amber-200 bg-stone-950/80 hover:bg-amber-950/70 border border-amber-500/40 hover:border-amber-400 transition-colors cursor-pointer"
                    >
                        {visible ? "Cacher" : "Afficher"}
                    </button>
                </div>
            )}
            <div className={visible ? "block" : "hidden"}>
                {chatIframe}
            </div>
        </div>
    );
}
