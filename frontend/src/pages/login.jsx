import { useState } from "react";
import { useNavigate } from "react-router";
import loginBackground from "../assets/img/backgrounds/login_background.png";

/**
 * Page de connexion permettant au joueur de s'authentifier via l'API Magix.
 */
export default function Login() {
    const navigate = useNavigate();
    // Affiche le bandeau d'erreur si les identifiants sont invalides
    const [showErrorMessage, setShowErrorMessage] = useState(false);
    // Déclenche l'animation de transition vers le lobby après une connexion réussie
    const [isSuccess, setIsSuccess] = useState(false);
    // Valeurs contrôlées du formulaire de connexion
    const [data, setData] = useState(() => ({
        username : localStorage.getItem("username") ?? "",
        password : ""
    }));

    // Envoie les identifiants au backend PHP et redirige vers /lobby si valide
    const handleSubmit = evt => {
      evt.preventDefault();
      let formData = new FormData();
      formData.append("username", data.username);
      formData.append("password", data.password);

      fetch("/api/login.php", {
              method: "POST",
              body: formData,
          })
          .then(reponse => reponse.json())
          .then(result => {
              if (result == "INVALID_USERNAME_PASSWORD") {
                  setShowErrorMessage(true);
              } else {
                  setIsSuccess(true);
                  // Attend la fin de l'animation de zoom avant de changer de page
                  setTimeout(() => {
                      navigate("/lobby");
                  }, 2000);
              } 
          })
    };

    return (
        <div className="relative min-h-screen w-full flex items-center justify-center overflow-hidden p-4">
            {/* Arrière-plan avec zoom cinématographique vers l'entrée du fond */}
            <div 
                className={`absolute inset-0 bg-cover bg-center bg-no-repeat transition-transform duration-[2200ms] ease-in-out ${
                    isSuccess ? "scale-[4]" : "scale-100"
                }`}
                style={{ 
                    backgroundImage: `url(${loginBackground})`,
                    transformOrigin: "50% 55%"
                }}
            />

            {/* Voile sombre qui s'estompe pour révéler la lumière dorée lors de l'entrée */}
            <div 
                className={`absolute inset-0 bg-black/65 transition-all duration-[2000ms] ease-in-out ${
                    isSuccess ? "opacity-10 backdrop-blur-none" : "opacity-100 backdrop-blur-[2px]"
                }`} 
            />

            {/* Lueur dorée d'immersion vers le portail */}
            <div 
                className={`absolute inset-0 bg-amber-400/25 pointer-events-none transition-opacity duration-[1200ms] ease-out ${
                    isSuccess ? "opacity-100 delay-1000" : "opacity-0"
                }`}
            />

            {/* Boîte de connexion qui disparaît en fondu et rétrécissement lors du succès */}
            <div 
                className={`relative z-10 w-full max-w-md bg-stone-950/85 backdrop-blur-md border border-amber-500/30 rounded-2xl p-8 shadow-[0_0_50px_rgba(0,0,0,0.85),0_0_25px_rgba(217,119,6,0.25)] text-stone-200 transition-all duration-700 ease-in-out ${
                    isSuccess 
                        ? "opacity-0 scale-75 blur-xs pointer-events-none -translate-y-4" 
                        : "opacity-100 scale-100 translate-y-0"
                }`}
            >
                {/* Titre "Magix" */}
                <div className="text-center mb-8">
                    <h1 className="font-magix text-4xl sm:text-5xl font-black tracking-widest text-transparent bg-clip-text bg-gradient-to-b from-amber-200 via-amber-400 to-amber-600 drop-shadow-[0_2px_12px_rgba(245,158,11,0.5)]">
                        Magix
                    </h1>
                    <div className="flex items-center justify-center gap-2 mt-3">
                        <span className="h-px w-14 bg-gradient-to-r from-transparent to-amber-500/60" />
                        <span className="text-amber-400 text-xs font-serif">✦</span>
                        <span className="h-px w-14 bg-gradient-to-l from-transparent to-amber-500/60" />
                    </div>
                </div>

                {/* Message d'erreur en cas d'échec d'authentification */}
                {showErrorMessage && (
                    <div className="mb-6 p-3 rounded-lg bg-red-950/80 border border-red-500/50 text-red-200 text-sm text-center shadow-[0_0_15px_rgba(239,68,68,0.25)] flex items-center justify-center gap-2">
                        <span>⚠️</span>
                        <span>Erreur d'authentification</span>
                    </div>
                )}

                {/* Formulaire de saisie des identifiants */}
                <form onSubmit={handleSubmit} className="flex flex-col gap-5">
                    {/* Champ nom d'utilisateur */}
                    <div>
                        <label 
                            htmlFor="username" 
                            className="block text-xs font-magix tracking-wider text-amber-200/90 uppercase font-semibold mb-2"
                        >
                            Nom d'utilisateur
                        </label>
                        <input 
                            id="username" 
                            type="text" 
                            name="username" 
                            required={true}
                            disabled={isSuccess}
                            value={data.username}
                            placeholder="Entrez votre nom..."
                            onChange={evt => {
                                const nextUsername = evt.target.value;
                                localStorage.setItem("username", nextUsername);
                                setData({ ...data, username: nextUsername });
                            }}
                            className="w-full px-4 py-2.5 rounded-lg bg-stone-900/90 border border-amber-700/50 text-amber-100 placeholder-stone-500 text-sm transition-all duration-200 focus:outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-500/30 focus:bg-stone-900 shadow-inner disabled:opacity-50"
                        />
                    </div>

                    {/* Champ mot de passe */}
                    <div>
                        <label 
                            htmlFor="password" 
                            className="block text-xs font-magix tracking-wider text-amber-200/90 uppercase font-semibold mb-2"
                        >
                            Mot de passe
                        </label>
                        <input 
                            id="password" 
                            type="password" 
                            name="password" 
                            required={true}
                            disabled={isSuccess}
                            value={data.password}
                            placeholder="••••••••"
                            onChange={evt => setData({ ...data, password: evt.target.value })}
                            className="w-full px-4 py-2.5 rounded-lg bg-stone-900/90 border border-amber-700/50 text-amber-100 placeholder-stone-500 text-sm transition-all duration-200 focus:outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-500/30 focus:bg-stone-900 shadow-inner disabled:opacity-50"
                        />
                    </div>

                    {/* Bouton de soumission */}
                    <div className="mt-2">
                        <button 
                            type="submit"
                            disabled={isSuccess}
                            className="w-full py-3 px-6 rounded-lg font-magix font-bold text-sm tracking-widest uppercase text-stone-950 bg-gradient-to-r from-amber-500 via-amber-400 to-yellow-500 hover:from-amber-400 hover:via-yellow-300 hover:to-amber-400 border border-amber-300/40 shadow-[0_0_20px_rgba(245,158,11,0.35)] hover:shadow-[0_0_25px_rgba(245,158,11,0.6)] cursor-pointer active:scale-[0.98] transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-75"
                        >
                            {isSuccess ? "Connexion..." : "Connecter"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}


