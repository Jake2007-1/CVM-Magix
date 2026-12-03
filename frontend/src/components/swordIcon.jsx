/**
 * Icône vectorielle d'épée représentant les points d'attaque (ATK).
 * @param {object} props
 * @param {string} [props.className] - Classes CSS/Tailwind appliquées au SVG.
 */
export default function SwordIcon({ className = "w-3.5 h-3.5 text-amber-300" }) {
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
            {/* Lame, garde et pommeau de l'épée */}
            <path d="M14.5 17.5 3 6V3h3l11.5 11.5" />
            <path d="m13 19 6-6" />
            <path d="m16 16 4 4" />
            <path d="m19 21 2-2" />
        </svg>
    );
}