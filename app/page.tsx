"use client";

import { useState, useEffect } from "react";
import ReactMarkdown from "react-markdown";
import { Loader2, AlertCircle } from "lucide-react";

type ParseResult = {
  challenge: string;
  market: string;
  competitors: string;
};

export default function Home() {
  const [idea, setIdea] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ParseResult | null>(null);

  useEffect(() => {
    let hPresses: number[] = [];
    let lolKeys: { key: string, time: number }[] = [];
    
    // Instance audio créée une seule fois pour pouvoir la mettre en pause
    const ludenAudio = new Audio('/luden.mp3');

    const handleKeyDown = (e: KeyboardEvent) => {
      // On ignore l'événement si l'utilisateur est en train d'écrire dans le textarea
      if (e.target instanceof HTMLTextAreaElement || e.target instanceof HTMLInputElement) {
        return;
      }

      const now = Date.now();
      const key = e.key.toLowerCase();

      // --- Logique Easter Egg "H" ---
      if (key === 'h') {
        hPresses.push(now);
        
        // Ne garder que les frappes des 2 dernières secondes
        hPresses = hPresses.filter(time => now - time <= 2000);
        
        if (hPresses.length >= 6) {
          hPresses = []; // On réinitialise
          const phAudio = new Audio('/ph.mp3'); 
          phAudio.play().catch(err => console.error("Erreur audio PH :", err));
          
          // Couper le son au bout de 3 secondes
          setTimeout(() => {
            phAudio.pause();
            phAudio.currentTime = 0;
          }, 3000);
        }
      }

      // --- Logique Easter Egg "LOL" ---
      if (key === 'l' || key === 'o') {
        lolKeys.push({ key, time: now });
        
        // Garder uniquement les touches pressées dans les 3 dernières secondes
        lolKeys = lolKeys.filter(k => now - k.time <= 3000);
        
        // Récupérer la séquence sous forme de texte
        const sequence = lolKeys.map(k => k.key).join('');
        
        if (sequence.includes('lol')) {
          lolKeys = []; // On réinitialise la séquence
          
          if (!ludenAudio.paused) {
            // Si le son joue déjà, on l'arrête
            ludenAudio.pause();
            ludenAudio.currentTime = 0;
          } else {
            // Sinon on le lance
            ludenAudio.play().catch(err => console.error("Erreur audio Luden :", err));
          }
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      ludenAudio.pause(); // Nettoyage si on quitte le composant
    };
  }, []);

  const parseContent = (content: string): ParseResult => {
    // We split by the main headings the AI is forced to use
    // Using regex to handle slight variations in whitespace or newlines
    const step1Regex = /###\s*Étape 1\s*:\s*Le Challenge\s*\(Crash-Test de l'idée\)/i;
    const step2Regex = /###\s*Étape 2\s*:\s*L'Analyse du Marché/i;
    const step3Regex = /###\s*Étape 3\s*:\s*L'Analyse Concurrentielle & Positionnement/i;

    const parts1 = content.split(step1Regex);
    const afterStep1 = parts1[1] || "";

    const parts2 = afterStep1.split(step2Regex);
    const challengeText = parts2[0] || "";
    const afterStep2 = parts2[1] || "";

    const parts3 = afterStep2.split(step3Regex);
    const marketText = parts3[0] || "";
    const competitorsText = parts3[1] || "";

    return {
      challenge: challengeText.trim(),
      market: marketText.trim(),
      competitors: competitorsText.trim(),
    };
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!idea.trim()) {
      setError("Veuillez décrire votre idée avant de continuer.");
      return;
    }

    setIsLoading(true);
    setError(null);
    setResult(null);

    try {
      const res = await fetch("/api/groq", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idea }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Une erreur inattendue s'est produite.");
      }

      const parsed = parseContent(data.content);
      setResult(parsed);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="flex-1 flex flex-col items-center py-20 px-4 sm:px-6 lg:px-8 relative">
      {/* Background radial gradient simulating dark spotlight */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--color-slate)_0%,_var(--color-ink)_70%)] opacity-50 z-0"></div>

      <div className="z-10 w-full max-w-4xl flex flex-col items-center">
        {/* Hero Section */}
        <section className="text-center mb-16 space-y-6">
          <h1 className="text-5xl md:text-7xl font-bold font-heading text-[var(--color-gold)] drop-shadow-lg tracking-wide">
            SaaS Crash-Test
          </h1>
          <p className="text-lg md:text-xl text-[var(--color-ash)] max-w-2xl mx-auto font-body">
            Décrivez votre idée. Notre IA experte se chargera d'identifier vos angles morts,
            d'analyser le marché et de définir votre stratégie d'attaque.
          </p>
        </section>

        {/* Input Section */}
        <section className="w-full mb-16">
          <form onSubmit={handleSubmit} className="flex flex-col items-center space-y-8 w-full">
            <div className="w-full relative group">
              <textarea
                value={idea}
                onChange={(e) => setIdea(e.target.value)}
                placeholder="Décris ton idée de SaaS, le problème que tu résous et ta cible..."
                className="input-magic w-full h-40 resize-none text-lg"
                disabled={isLoading}
              />
              <div className="absolute -bottom-1 left-0 right-0 h-px bg-[var(--color-gold)] opacity-0 group-focus-within:opacity-100 transition-opacity duration-500 shadow-[0_0_10px_var(--color-gold)]"></div>
            </div>

            {error && (
              <div className="flex items-center space-x-2 text-[var(--color-blood)] bg-[var(--color-blood)]/10 px-4 py-3 border border-[var(--color-blood)]/30 rounded">
                <AlertCircle size={20} />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="btn-primary min-w-[250px]"
            >
              {isLoading ? (
                <>
                  <Loader2 className="animate-spin mr-3" size={20} />
                  Analyse en cours...
                </>
              ) : (
                "Challenger mon idée"
              )}
            </button>
          </form>
        </section>

        {/* Results Section */}
        {result && (
          <section className="w-full flex flex-col space-y-12 animate-slow-fluid opacity-100 translate-y-0">
            {/* Step 1 Card */}
            <div className="bg-[var(--color-slate)] border border-[var(--color-border-dim)] p-8 shadow-2xl relative overflow-hidden group">
              <div className="absolute top-0 left-0 w-1 h-full bg-[var(--color-gold)] shadow-[0_0_15px_var(--color-gold)] opacity-80"></div>
              <h2 className="text-3xl font-heading text-[var(--color-gold)] mb-6 tracking-wide">
                1. Le Challenge
              </h2>
              <div className="prose prose-invert prose-p:text-[var(--color-parchment)] prose-headings:text-[var(--color-gold)] prose-strong:text-[var(--color-gold)] max-w-none font-body text-lg leading-relaxed">
                <ReactMarkdown>{result.challenge}</ReactMarkdown>
              </div>
            </div>

            {/* Step 2 Card */}
            <div className="bg-[var(--color-slate)] border border-[var(--color-border-dim)] p-8 shadow-2xl relative overflow-hidden">
              <div className="absolute top-0 left-0 w-1 h-full bg-[var(--color-gold)] shadow-[0_0_15px_var(--color-gold)] opacity-80"></div>
              <h2 className="text-3xl font-heading text-[var(--color-gold)] mb-6 tracking-wide">
                2. L'Analyse du Marché
              </h2>
              <div className="prose prose-invert prose-p:text-[var(--color-parchment)] prose-headings:text-[var(--color-gold)] prose-strong:text-[var(--color-gold)] max-w-none font-body text-lg leading-relaxed">
                <ReactMarkdown>{result.market}</ReactMarkdown>
              </div>
            </div>

            {/* Step 3 Card */}
            <div className="bg-[var(--color-slate)] border border-[var(--color-border-dim)] p-8 shadow-2xl relative overflow-hidden">
              <div className="absolute top-0 left-0 w-1 h-full bg-[var(--color-gold)] shadow-[0_0_15px_var(--color-gold)] opacity-80"></div>
              <h2 className="text-3xl font-heading text-[var(--color-gold)] mb-6 tracking-wide">
                3. Concurrence & Positionnement
              </h2>
              <div className="prose prose-invert prose-p:text-[var(--color-parchment)] prose-headings:text-[var(--color-gold)] prose-strong:text-[var(--color-gold)] max-w-none font-body text-lg leading-relaxed">
                <ReactMarkdown>{result.competitors}</ReactMarkdown>
              </div>
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
