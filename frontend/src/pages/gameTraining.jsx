import tableBackground from "../assets/img/backgrounds/table_background.png";
import imgMoineau from "../assets/img/cartes/Moineau d'Aphrodite.png";
import imgDisciple from "../assets/img/cartes/Disciple de Delphes.png";
import imgHoplite from "../assets/img/cartes/Hoplite Spartiate.png";
import imgPegase from "../assets/img/cartes/Pégase Éclaireur.png";
import imgCerbere from "../assets/img/cartes/Cerbère des Enfers.png";
import imgSentinelle from "../assets/img/cartes/Sentinelle de Thèbes.png";
import imgArcher from "../assets/img/cartes/Archer d'Apollon.png";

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

export default function GameTraining() {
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

            {/* ======================================================== */}
            {/* 1. BARRE SUPÉRIEURE : EN-TÊTE DU MATCH                   */}
            {/* ======================================================== */}
            <header className="relative z-30 flex items-center justify-between px-6 py-2 bg-stone-950/85 backdrop-blur-md border-b border-amber-500/25 shadow-lg">
                <div className="flex items-center gap-3">
                    <span className="font-magix text-amber-300 font-extrabold tracking-widest text-base drop-shadow-[0_0_8px_rgba(245,158,11,0.5)]">
                        MAGIX ENTRAÎNEMENT
                    </span>
                    <span className="h-4 w-px bg-amber-500/40" />
                    <span className="text-xs text-amber-200/80 font-magix tracking-wider uppercase">
                        Mode Entraînement / IA
                    </span>
                </div>

                {/* Indicateur central du tour et chronomètre */}
                <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-stone-900/90 border border-emerald-500/40 shadow-sm">
                        <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse shadow-[0_0_8px_rgba(52,211,153,0.8)]" />
                        <span className="font-magix text-xs font-bold uppercase tracking-wider text-emerald-300">
                            Votre Tour
                        </span>
                    </div>

                    <div className="px-3 py-1 rounded-full bg-stone-900/90 border border-amber-500/40 text-amber-300 font-mono text-xs font-bold shadow-inner">
                        ⏳ 45s
                    </div>
                </div>

                {/* Bouton Quitter l'entraînement */}
                <button
                    type="button"
                    className="px-4 py-1.5 rounded-lg font-magix text-xs font-bold tracking-wider uppercase text-red-200 bg-red-950/70 hover:bg-red-900 border border-red-700/50 hover:border-red-500 shadow-sm transition-all duration-150 cursor-pointer"
                >
                    Quitter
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
                    <div className="flex flex-col items-center group cursor-pointer" title="Deck IA (25 cartes)">
                        <div className="relative w-14 h-20 rounded-lg bg-gradient-to-br from-stone-900 via-amber-950 to-stone-900 border-2 border-amber-600/50 shadow-xl flex items-center justify-center transform -rotate-3 transition-transform group-hover:-translate-y-1">
                            <div className="absolute inset-1 rounded border border-amber-500/20 flex items-center justify-center">
                                <span className="text-amber-400 text-xs font-serif">✦</span>
                            </div>
                        </div>
                        <span className="mt-1 px-2 py-0.5 rounded-full bg-stone-950/80 border border-amber-500/30 text-[10px] font-mono font-bold text-amber-200">
                            25
                        </span>
                    </div>

                    {/* Ornement central / Journal d'entraînement */}
                    <div className="w-12 h-12 rounded-full bg-stone-900/80 border border-amber-500/30 shadow-inner flex items-center justify-center text-amber-400 text-sm font-serif">
                        📜
                    </div>

                    {/* Pioche Joueur */}
                    <div className="flex flex-col items-center group cursor-pointer" title="Votre deck (20 cartes)">
                        <span className="mb-1 px-2 py-0.5 rounded-full bg-stone-950/80 border border-amber-500/30 text-[10px] font-mono font-bold text-amber-200">
                            20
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
                    
                    {/* A. SECTION HÉROS ADVERSE (IA) */}
                    <div className="flex flex-col items-center">
                        {/* Main de l'IA (cartes dos visible) */}
                        <div className="flex justify-center -space-x-3 mb-1">
                            {[1, 2, 3, 4].map((i) => (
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
                            {/* Pouvoir Héroïque IA */}
                            <div className="flex flex-col items-center" title="Pouvoir héroïque IA (2 Mana)">
                                <div className="w-11 h-11 rounded-full bg-stone-900 border-2 border-stone-600 flex items-center justify-center text-xs text-stone-400 shadow-inner">
                                    ⚡
                                </div>
                                <span className="text-[10px] text-stone-400 font-mono mt-0.5">2</span>
                            </div>

                            {/* Portrait Héros IA */}
                            <div className="flex items-center gap-3">
                                <div className="relative">
                                    <div className="w-14 h-14 rounded-full bg-stone-900 border-2 border-amber-500/60 overflow-hidden flex items-center justify-center shadow-[0_0_15px_rgba(217,119,6,0.3)]">
                                        <span className="font-magix text-lg font-bold text-amber-200">🤖</span>
                                    </div>
                                    {/* Points de vie IA */}
                                    <div className="absolute -bottom-1 -right-1 flex items-center gap-0.5">
                                        <HeartIcon className="w-3.5 h-3.5 text-red-500 fill-red-500 drop-shadow" />
                                        <div className="w-7 h-7 rounded-full bg-gradient-to-br from-red-600 to-red-950 border-2 border-red-300 flex items-center justify-center font-bold text-xs text-white shadow-md">
                                            30
                                        </div>
                                    </div>
                                </div>

                                <div className="text-left">
                                    <div className="font-magix text-xs font-bold text-amber-200 tracking-wider uppercase">
                                        Entraîneur IA
                                    </div>
                                    {/* Cristaux de Mana IA */}
                                    <div className="flex items-center gap-1 mt-0.5 text-[11px] text-sky-400 font-mono">
                                        <span>💎</span>
                                        <span>3 / 3</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* B. CHAMP DE BATAILLE (SERVITEURS AVEC IMAGE EN BACKGROUND) */}
                    <div className="my-auto w-full flex flex-col gap-2">
                        
                        {/* Rangée adverse : 7 socles */}
                        <div className="w-full h-28 sm:h-32 flex items-center justify-center gap-2 sm:gap-3 px-2">
                            {/* Socle 1 : Serviteur adverse avec Provocation */}
                            <div className="relative w-20 h-28 sm:w-24 sm:h-32 rounded-xl overflow-hidden border-3 border-amber-600 shadow-[0_0_15px_rgba(217,119,6,0.5)] transition-transform hover:scale-105 cursor-pointer group">
                                {/* Image plein format en background */}
                                <img src={imgSentinelle} alt="Sentinelle" className="absolute inset-0 w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-300" />
                                <div className="absolute inset-0 bg-gradient-to-t from-stone-950/95 via-stone-950/30 to-black/30" />
                                
                                {/* Contenu en foreground */}
                                <div className="relative z-10 flex flex-col justify-between h-full p-1.5">
                                    <span className="text-[9px] font-magix font-bold text-amber-200 text-center truncate drop-shadow">
                                        Sentinelle
                                    </span>
                                    <span className="text-[7px] text-amber-300 font-bold text-center uppercase tracking-tighter bg-stone-950/70 rounded py-0.5">
                                        Provocation
                                    </span>
                                    <div className="flex justify-between items-center text-xs font-black">
                                        <div className="flex items-center gap-0.5" title="Dégâts d'attaque : 1">
                                            <SwordIcon className="w-3 h-3 text-amber-300 drop-shadow" />
                                            <span className="w-5 h-5 rounded-full bg-amber-500 border border-amber-200 text-stone-950 flex items-center justify-center text-[10px] shadow-md">1</span>
                                        </div>
                                        <div className="flex items-center gap-0.5" title="Points de vie : 2">
                                            <HeartIcon className="w-3 h-3 text-red-500 fill-red-500 drop-shadow" />
                                            <span className="w-5 h-5 rounded-full bg-red-600 border border-red-200 text-white flex items-center justify-center text-[10px] shadow-md">2</span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Socle 2 : Serviteur adverse standard */}
                            <div className="relative w-20 h-28 sm:w-24 sm:h-32 rounded-xl overflow-hidden border-2 border-red-500/70 shadow-md transition-transform hover:scale-105 cursor-pointer group">
                                {/* Image plein format en background */}
                                <img src={imgArcher} alt="Archer" className="absolute inset-0 w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-300" />
                                <div className="absolute inset-0 bg-gradient-to-t from-stone-950/95 via-stone-950/30 to-black/30" />
                                
                                {/* Contenu en foreground */}
                                <div className="relative z-10 flex flex-col justify-between h-full p-1.5">
                                    <span className="text-[9px] font-magix font-bold text-amber-200 text-center truncate drop-shadow">
                                        Archer
                                    </span>
                                    <span className="text-[7px] text-stone-300 text-center italic bg-stone-950/60 rounded py-0.5">
                                        À distance
                                    </span>
                                    <div className="flex justify-between items-center text-xs font-black">
                                        <div className="flex items-center gap-0.5" title="Dégâts d'attaque : 3">
                                            <SwordIcon className="w-3 h-3 text-amber-300 drop-shadow" />
                                            <span className="w-5 h-5 rounded-full bg-amber-500 border border-amber-200 text-stone-950 flex items-center justify-center text-[10px] shadow-md">3</span>
                                        </div>
                                        <div className="flex items-center gap-0.5" title="Points de vie : 2">
                                            <HeartIcon className="w-3 h-3 text-red-500 fill-red-500 drop-shadow" />
                                            <span className="w-5 h-5 rounded-full bg-red-600 border border-red-200 text-white flex items-center justify-center text-[10px] shadow-md">2</span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Socles 3 à 7 : Emplacements vides */}
                            {[3, 4, 5, 6, 7].map((slot) => (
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
                                <span>Champ d'Entraînement</span>
                                <span>✦</span>
                            </div>
                            <span className="flex-1 h-px bg-gradient-to-r from-transparent via-amber-500/35 to-transparent" />
                        </div>

                        {/* Rangée joueur : 7 socles */}
                        <div className="w-full h-28 sm:h-32 flex items-center justify-center gap-2 sm:gap-3 px-2">
                            {/* Socle 1 : Serviteur Joueur Bouclier Divin */}
                            <div className="relative w-20 h-28 sm:w-24 sm:h-32 rounded-xl overflow-hidden border-2 border-emerald-400 ring-2 ring-sky-400 shadow-[0_0_15px_rgba(52,211,153,0.6)] transition-transform hover:scale-105 cursor-pointer group">
                                {/* Image plein format en background */}
                                <img src={imgPegase} alt="Pégase" className="absolute inset-0 w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-300" />
                                <div className="absolute inset-0 bg-gradient-to-t from-stone-950/95 via-stone-950/30 to-black/30" />
                                
                                {/* Contenu en foreground */}
                                <div className="relative z-10 flex flex-col justify-between h-full p-1.5">
                                    <span className="text-[9px] font-magix font-bold text-amber-200 text-center truncate drop-shadow">
                                        Pégase
                                    </span>
                                    <span className="text-[7px] text-sky-300 font-bold text-center uppercase tracking-tighter bg-stone-950/80 rounded py-0.5 border border-sky-400/40">
                                        Bouclier Divin
                                    </span>
                                    <div className="flex justify-between items-center text-xs font-black">
                                        <div className="flex items-center gap-0.5" title="Dégâts d'attaque : 3">
                                            <SwordIcon className="w-3 h-3 text-amber-300 drop-shadow" />
                                            <span className="w-5 h-5 rounded-full bg-amber-500 border border-amber-200 text-stone-950 flex items-center justify-center text-[10px] shadow-md">3</span>
                                        </div>
                                        <div className="flex items-center gap-0.5" title="Points de vie : 1">
                                            <HeartIcon className="w-3 h-3 text-red-500 fill-red-500 drop-shadow" />
                                            <span className="w-5 h-5 rounded-full bg-red-600 border border-red-200 text-white flex items-center justify-center text-[10px] shadow-md">1</span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Socle 2 : Serviteur Joueur Provocation */}
                            <div className="relative w-20 h-28 sm:w-24 sm:h-32 rounded-xl overflow-hidden border-3 border-amber-500 shadow-[0_0_15px_rgba(245,158,11,0.5)] transition-transform hover:scale-105 cursor-pointer group">
                                {/* Image plein format en background */}
                                <img src={imgHoplite} alt="Hoplite" className="absolute inset-0 w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-300" />
                                <div className="absolute inset-0 bg-gradient-to-t from-stone-950/95 via-stone-950/30 to-black/30" />
                                
                                {/* Contenu en foreground */}
                                <div className="relative z-10 flex flex-col justify-between h-full p-1.5">
                                    <span className="text-[9px] font-magix font-bold text-amber-200 text-center truncate drop-shadow">
                                        Hoplite
                                    </span>
                                    <span className="text-[7px] text-amber-300 font-bold text-center uppercase tracking-tighter bg-stone-950/80 rounded py-0.5 border border-amber-500/40">
                                        Provocation
                                    </span>
                                    <div className="flex justify-between items-center text-xs font-black">
                                        <div className="flex items-center gap-0.5" title="Dégâts d'attaque : 2">
                                            <SwordIcon className="w-3 h-3 text-amber-300 drop-shadow" />
                                            <span className="w-5 h-5 rounded-full bg-amber-500 border border-amber-200 text-stone-950 flex items-center justify-center text-[10px] shadow-md">2</span>
                                        </div>
                                        <div className="flex items-center gap-0.5" title="Points de vie : 2">
                                            <HeartIcon className="w-3 h-3 text-red-500 fill-red-500 drop-shadow" />
                                            <span className="w-5 h-5 rounded-full bg-red-600 border border-red-200 text-white flex items-center justify-center text-[10px] shadow-md">2</span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Socles 3 à 7 : Emplacements vides */}
                            {[3, 4, 5, 6, 7].map((slot) => (
                                <div 
                                    key={`player-slot-${slot}`}
                                    className="w-20 h-28 sm:w-24 sm:h-32 rounded-xl border-2 border-dashed border-stone-800/60 bg-stone-950/30 flex items-center justify-center text-stone-700 text-xs font-serif hover:border-amber-500/40 transition-colors cursor-pointer"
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
                                        30
                                    </div>
                                </div>
                            </div>

                            <div>
                                <div className="font-magix text-sm font-bold text-amber-200 tracking-wider uppercase">
                                    Apprenti Mage
                                </div>
                                {/* Jauge et Cristaux de Mana */}
                                <div className="flex items-center gap-2 mt-1">
                                    <span className="text-sky-400 text-xs">💎</span>
                                    <span className="text-xs font-mono font-bold text-sky-300">4 / 4</span>
                                    <div className="flex gap-1 ml-1">
                                        {[1, 2, 3, 4].map((crystal) => (
                                            <div 
                                                key={`mana-gem-${crystal}`}
                                                className="w-3 h-3 rounded-full bg-sky-400 shadow-[0_0_8px_rgba(56,189,248,0.9)]" 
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
                            Tour 3
                        </span>

                        {/* Bouton FIN DU TOUR imposant */}
                        <button
                            type="button"
                            className="w-24 h-24 rounded-full font-magix font-black text-xs uppercase tracking-widest text-stone-950 bg-gradient-to-br from-amber-400 via-amber-500 to-yellow-600 hover:from-amber-300 hover:via-amber-400 hover:to-yellow-500 border-4 border-amber-200 shadow-[0_0_25px_rgba(245,158,11,0.6),inset_0_2px_4px_rgba(255,255,255,0.4)] hover:shadow-[0_0_35px_rgba(245,158,11,0.85)] hover:scale-105 active:scale-95 transition-all duration-200 cursor-pointer flex flex-col items-center justify-center gap-1 text-center p-2 leading-tight"
                        >
                            <span>Fin du</span>
                            <span>Tour</span>
                        </button>
                    </div>
                </aside>
            </div>

            {/* ======================================================== */}
            {/* 3. MAIN DU JOUEUR (IMAGE EN BACKGROUND ET INFOS AU PREMIER PLAN) */}
            {/* ======================================================== */}
            <footer className="relative z-30 flex justify-center items-end -space-x-3 sm:-space-x-4 pb-2 px-4 pointer-events-auto overflow-visible">
                
                {/* CARTE 1 : Moineau d'Aphrodite (0 Mana) */}
                <div className="relative w-28 h-44 sm:w-34 sm:h-52 rounded-2xl overflow-hidden border-2 border-amber-500/80 shadow-2xl cursor-pointer transition-all duration-200 hover:-translate-y-8 hover:scale-110 hover:z-40 hover:border-amber-400 hover:shadow-[0_0_25px_rgba(245,158,11,0.8)] transform -rotate-6 group">
                    {/* Image qui prend TOUT l'espace en background */}
                    <img src={imgMoineau} alt="Moineau d'Aphrodite" className="absolute inset-0 w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-300 pointer-events-none" />
                    <div className="absolute inset-0 bg-gradient-to-t from-stone-950 via-stone-950/40 to-black/30 pointer-events-none" />

                    {/* Contenu en FOREGROUND */}
                    <div className="relative z-10 flex flex-col justify-between h-full p-2">
                        {/* Mana en haut à gauche */}
                        <div className="flex justify-between items-start">
                            <span className="w-7 h-7 rounded-full bg-gradient-to-br from-sky-400 to-sky-600 border-2 border-sky-200 text-stone-950 font-black text-xs flex items-center justify-center shadow-[0_0_10px_rgba(56,189,248,0.7)]">
                                0
                            </span>
                        </div>

                        {/* Nom et description */}
                        <div className="flex flex-col items-center gap-1">
                            <div className="w-full px-1.5 py-0.5 rounded bg-stone-950/80 backdrop-blur-xs border border-amber-500/40 text-center">
                                <span className="font-magix text-[11px] font-bold text-amber-200 truncate block">
                                    Moineau d'Aphrodite
                                </span>
                            </div>
                            <span className="text-[9px] text-stone-300 text-center italic bg-stone-950/60 px-1 rounded">
                                Créature céleste
                            </span>
                        </div>

                        {/* Statistiques ATK et HP */}
                        <div className="flex justify-between items-center text-xs font-black">
                            <div className="flex items-center gap-1" title="Dégâts d'attaque : 1">
                                <SwordIcon className="w-3.5 h-3.5 text-amber-300 drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)]" />
                                <span className="w-6 h-6 rounded-full bg-gradient-to-br from-amber-400 to-amber-600 border-2 border-amber-200 text-stone-950 flex items-center justify-center shadow-[0_0_10px_rgba(245,158,11,0.7)]">
                                    1
                                </span>
                            </div>
                            <div className="flex items-center gap-1" title="Points de vie : 1">
                                <HeartIcon className="w-3.5 h-3.5 text-red-500 fill-red-500 drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)]" />
                                <span className="w-6 h-6 rounded-full bg-gradient-to-br from-red-500 to-red-700 border-2 border-red-200 text-white flex items-center justify-center shadow-[0_0_10px_rgba(239,68,68,0.7)]">
                                    1
                                </span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* CARTE 2 : Disciple de Delphes (1 Mana, Bouclier Divin) */}
                <div className="relative w-28 h-44 sm:w-34 sm:h-52 rounded-2xl overflow-hidden border-2 border-amber-500/80 shadow-2xl cursor-pointer transition-all duration-200 hover:-translate-y-8 hover:scale-110 hover:z-40 hover:border-amber-400 hover:shadow-[0_0_25px_rgba(245,158,11,0.8)] transform -rotate-3 group">
                    {/* Image qui prend TOUT l'espace en background */}
                    <img src={imgDisciple} alt="Disciple de Delphes" className="absolute inset-0 w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-300 pointer-events-none" />
                    <div className="absolute inset-0 bg-gradient-to-t from-stone-950 via-stone-950/40 to-black/30 pointer-events-none" />

                    {/* Contenu en FOREGROUND */}
                    <div className="relative z-10 flex flex-col justify-between h-full p-2">
                        {/* Mana */}
                        <div className="flex justify-between items-start">
                            <span className="w-7 h-7 rounded-full bg-gradient-to-br from-sky-400 to-sky-600 border-2 border-sky-200 text-stone-950 font-black text-xs flex items-center justify-center shadow-[0_0_10px_rgba(56,189,248,0.7)]">
                                1
                            </span>
                        </div>

                        {/* Nom et capacité */}
                        <div className="flex flex-col items-center gap-1">
                            <div className="w-full px-1.5 py-0.5 rounded bg-stone-950/80 backdrop-blur-xs border border-amber-500/40 text-center">
                                <span className="font-magix text-[11px] font-bold text-amber-200 truncate block">
                                    Disciple de Delphes
                                </span>
                            </div>
                            <span className="text-[9px] text-sky-300 text-center font-bold uppercase tracking-tight bg-stone-950/80 px-1.5 py-0.5 rounded border border-sky-400/30">
                                Bouclier Divin
                            </span>
                        </div>

                        {/* Statistiques ATK et HP */}
                        <div className="flex justify-between items-center text-xs font-black">
                            <div className="flex items-center gap-1" title="Dégâts d'attaque : 1">
                                <SwordIcon className="w-3.5 h-3.5 text-amber-300 drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)]" />
                                <span className="w-6 h-6 rounded-full bg-gradient-to-br from-amber-400 to-amber-600 border-2 border-amber-200 text-stone-950 flex items-center justify-center shadow-[0_0_10px_rgba(245,158,11,0.7)]">
                                    1
                                </span>
                            </div>
                            <div className="flex items-center gap-1" title="Points de vie : 1">
                                <HeartIcon className="w-3.5 h-3.5 text-red-500 fill-red-500 drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)]" />
                                <span className="w-6 h-6 rounded-full bg-gradient-to-br from-red-500 to-red-700 border-2 border-red-200 text-white flex items-center justify-center shadow-[0_0_10px_rgba(239,68,68,0.7)]">
                                    1
                                </span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* CARTE 3 : Hoplite Spartiate (2 Mana, Provocation) */}
                <div className="relative w-28 h-44 sm:w-34 sm:h-52 rounded-2xl overflow-hidden border-2 border-amber-500/80 shadow-2xl cursor-pointer transition-all duration-200 hover:-translate-y-8 hover:scale-110 hover:z-40 hover:border-amber-400 hover:shadow-[0_0_25px_rgba(245,158,11,0.8)] transform rotate-0 group">
                    {/* Image qui prend TOUT l'espace en background */}
                    <img src={imgHoplite} alt="Hoplite Spartiate" className="absolute inset-0 w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-300 pointer-events-none" />
                    <div className="absolute inset-0 bg-gradient-to-t from-stone-950 via-stone-950/40 to-black/30 pointer-events-none" />

                    {/* Contenu en FOREGROUND */}
                    <div className="relative z-10 flex flex-col justify-between h-full p-2">
                        {/* Mana */}
                        <div className="flex justify-between items-start">
                            <span className="w-7 h-7 rounded-full bg-gradient-to-br from-sky-400 to-sky-600 border-2 border-sky-200 text-stone-950 font-black text-xs flex items-center justify-center shadow-[0_0_10px_rgba(56,189,248,0.7)]">
                                2
                            </span>
                        </div>

                        {/* Nom et capacité */}
                        <div className="flex flex-col items-center gap-1">
                            <div className="w-full px-1.5 py-0.5 rounded bg-stone-950/80 backdrop-blur-xs border border-amber-500/40 text-center">
                                <span className="font-magix text-[11px] font-bold text-amber-200 truncate block">
                                    Hoplite Spartiate
                                </span>
                            </div>
                            <span className="text-[9px] text-amber-300 text-center font-bold uppercase tracking-tight bg-stone-950/80 px-1.5 py-0.5 rounded border border-amber-500/30">
                                Provocation
                            </span>
                        </div>

                        {/* Statistiques ATK et HP */}
                        <div className="flex justify-between items-center text-xs font-black">
                            <div className="flex items-center gap-1" title="Dégâts d'attaque : 2">
                                <SwordIcon className="w-3.5 h-3.5 text-amber-300 drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)]" />
                                <span className="w-6 h-6 rounded-full bg-gradient-to-br from-amber-400 to-amber-600 border-2 border-amber-200 text-stone-950 flex items-center justify-center shadow-[0_0_10px_rgba(245,158,11,0.7)]">
                                    2
                                </span>
                            </div>
                            <div className="flex items-center gap-1" title="Points de vie : 2">
                                <HeartIcon className="w-3.5 h-3.5 text-red-500 fill-red-500 drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)]" />
                                <span className="w-6 h-6 rounded-full bg-gradient-to-br from-red-500 to-red-700 border-2 border-red-200 text-white flex items-center justify-center shadow-[0_0_10px_rgba(239,68,68,0.7)]">
                                    2
                                </span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* CARTE 4 : Pégase Éclaireur (3 Mana, Charge & Bouclier Divin) */}
                <div className="relative w-28 h-44 sm:w-34 sm:h-52 rounded-2xl overflow-hidden border-2 border-amber-500/80 shadow-2xl cursor-pointer transition-all duration-200 hover:-translate-y-8 hover:scale-110 hover:z-40 hover:border-amber-400 hover:shadow-[0_0_25px_rgba(245,158,11,0.8)] transform rotate-3 group">
                    {/* Image qui prend TOUT l'espace en background */}
                    <img src={imgPegase} alt="Pégase Éclaireur" className="absolute inset-0 w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-300 pointer-events-none" />
                    <div className="absolute inset-0 bg-gradient-to-t from-stone-950 via-stone-950/40 to-black/30 pointer-events-none" />

                    {/* Contenu en FOREGROUND */}
                    <div className="relative z-10 flex flex-col justify-between h-full p-2">
                        {/* Mana */}
                        <div className="flex justify-between items-start">
                            <span className="w-7 h-7 rounded-full bg-gradient-to-br from-sky-400 to-sky-600 border-2 border-sky-200 text-stone-950 font-black text-xs flex items-center justify-center shadow-[0_0_10px_rgba(56,189,248,0.7)]">
                                3
                            </span>
                        </div>

                        {/* Nom et capacité */}
                        <div className="flex flex-col items-center gap-1">
                            <div className="w-full px-1.5 py-0.5 rounded bg-stone-950/80 backdrop-blur-xs border border-amber-500/40 text-center">
                                <span className="font-magix text-[11px] font-bold text-amber-200 truncate block">
                                    Pégase Éclaireur
                                </span>
                            </div>
                            <span className="text-[9px] text-amber-300 text-center font-semibold bg-stone-950/80 px-1.5 py-0.5 rounded border border-amber-500/30">
                                Charge, Bouclier
                            </span>
                        </div>

                        {/* Statistiques ATK et HP */}
                        <div className="flex justify-between items-center text-xs font-black">
                            <div className="flex items-center gap-1" title="Dégâts d'attaque : 3">
                                <SwordIcon className="w-3.5 h-3.5 text-amber-300 drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)]" />
                                <span className="w-6 h-6 rounded-full bg-gradient-to-br from-amber-400 to-amber-600 border-2 border-amber-200 text-stone-950 flex items-center justify-center shadow-[0_0_10px_rgba(245,158,11,0.7)]">
                                    3
                                </span>
                            </div>
                            <div className="flex items-center gap-1" title="Points de vie : 1">
                                <HeartIcon className="w-3.5 h-3.5 text-red-500 fill-red-500 drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)]" />
                                <span className="w-6 h-6 rounded-full bg-gradient-to-br from-red-500 to-red-700 border-2 border-red-200 text-white flex items-center justify-center shadow-[0_0_10px_rgba(239,68,68,0.7)]">
                                    1
                                </span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* CARTE 5 : Cerbère des Enfers (6 Mana, Provocation) */}
                <div className="relative w-28 h-44 sm:w-34 sm:h-52 rounded-2xl overflow-hidden border-2 border-amber-500/80 shadow-2xl cursor-pointer transition-all duration-200 hover:-translate-y-8 hover:scale-110 hover:z-40 hover:border-amber-400 hover:shadow-[0_0_25px_rgba(245,158,11,0.8)] transform rotate-6 group">
                    {/* Image qui prend TOUT l'espace en background */}
                    <img src={imgCerbere} alt="Cerbère des Enfers" className="absolute inset-0 w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-300 pointer-events-none" />
                    <div className="absolute inset-0 bg-gradient-to-t from-stone-950 via-stone-950/40 to-black/30 pointer-events-none" />

                    {/* Contenu en FOREGROUND */}
                    <div className="relative z-10 flex flex-col justify-between h-full p-2">
                        {/* Mana */}
                        <div className="flex justify-between items-start">
                            <span className="w-7 h-7 rounded-full bg-gradient-to-br from-sky-400 to-sky-600 border-2 border-sky-200 text-stone-950 font-black text-xs flex items-center justify-center shadow-[0_0_10px_rgba(56,189,248,0.7)]">
                                6
                            </span>
                        </div>

                        {/* Nom et capacité */}
                        <div className="flex flex-col items-center gap-1">
                            <div className="w-full px-1.5 py-0.5 rounded bg-stone-950/80 backdrop-blur-xs border border-amber-500/40 text-center">
                                <span className="font-magix text-[11px] font-bold text-amber-200 truncate block">
                                    Cerbère des Enfers
                                </span>
                            </div>
                            <span className="text-[9px] text-amber-300 text-center font-bold uppercase tracking-tight bg-stone-950/80 px-1.5 py-0.5 rounded border border-amber-500/30">
                                Provocation
                            </span>
                        </div>

                        {/* Statistiques ATK et HP */}
                        <div className="flex justify-between items-center text-xs font-black">
                            <div className="flex items-center gap-1" title="Dégâts d'attaque : 5">
                                <SwordIcon className="w-3.5 h-3.5 text-amber-300 drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)]" />
                                <span className="w-6 h-6 rounded-full bg-gradient-to-br from-amber-400 to-amber-600 border-2 border-amber-200 text-stone-950 flex items-center justify-center shadow-[0_0_10px_rgba(245,158,11,0.7)]">
                                    5
                                </span>
                            </div>
                            <div className="flex items-center gap-1" title="Points de vie : 6">
                                <HeartIcon className="w-3.5 h-3.5 text-red-500 fill-red-500 drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)]" />
                                <span className="w-6 h-6 rounded-full bg-gradient-to-br from-red-500 to-red-700 border-2 border-red-200 text-white flex items-center justify-center shadow-[0_0_10px_rgba(239,68,68,0.7)]">
                                    6
                                </span>
                            </div>
                        </div>
                    </div>
                </div>

            </footer>
        </div>
    );
}
