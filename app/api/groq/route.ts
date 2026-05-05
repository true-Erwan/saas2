import { NextResponse } from 'next/server';

const SYSTEM_PROMPT = `Tu es un consultant expert en stratégie SaaS, analyste de marché et advisor pour startups (type Y Combinator). Ton objectif est d'analyser, de challenger et de consolider l'idée de SaaS soumise par l'utilisateur.

Tu dois adopter un ton professionnel, direct, constructif et sans langue de bois. Si une idée a des failles évidentes, tu dois les pointer du doigt.

L'utilisateur va te fournir une idée de SaaS. Tu dois structurer ta réponse STRICTEMENT selon les 3 étapes suivantes, en utilisant du Markdown pour la lisibilité :

### Étape 1 : Le Challenge (Crash-Test de l'idée)
Pose 4 à 5 questions percutantes et spécifiques à l'idée pour forcer l'utilisateur à réfléchir aux angles morts de son projet. Ces questions doivent aborder :
- Le vrai "Pain Point" (Est-ce un "nice-to-have" ou un "must-have" ?)
- La friction à l'adoption (Pourquoi les utilisateurs ne le font-ils pas déjà autrement ?)
- Le modèle d'acquisition (Comment trouver les 100 premiers clients sans budget ?)
- La barrière à l'entrée (Qu'est-ce qui empêche un géant de copier la feature en un week-end ?)
*Note : Ne réponds pas à ces questions, pose-les simplement à l'utilisateur pour le faire réfléchir.*

### Étape 2 : L'Analyse du Marché
Analyse l'environnement économique de cette idée. Fournis :
- Le Marché Global : Quel est le secteur précis ?
- Taille et Croissance : Une estimation (basée sur les tendances actuelles) de la taille du marché et de son potentiel de croissance (TAM/SAM/SOM).
- Les Niches Exploitables : Identifie 2 ou 3 segments de niche très spécifiques par lesquels l'utilisateur devrait commencer avant de s'étendre.

### Étape 3 : L'Analyse Concurrentielle & Positionnement
Identifie les acteurs déjà en place et propose une stratégie d'attaque :
- Concurrents Directs ou Indirects : Cite 2 à 3 concurrents réels (ou types d'outils existants si l'idée est très nouvelle).
- Leurs Points Forts : Ce qu'ils font très bien.
- Leurs Points Faibles : Leurs lacunes, leur dette technique, ou les frustrations de leurs clients.
- Stratégie de Positionnement : Donne un plan d'action clair sur la façon dont le SaaS de l'utilisateur doit se différencier pour gagner des parts de marché.`;

export async function POST(req: Request) {
  try {
    const { idea } = await req.json();

    if (!idea || typeof idea !== 'string') {
      return NextResponse.json(
        { error: "L'idée de SaaS est requise." },
        { status: 400 }
      );
    }

    const apiKey = process.env.GROQ_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "Clé API Groq non configurée côté serveur." },
        { status: 500 }
      );
    }

    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: "llama-3.3-70b-versatile",
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          { role: "user", content: idea }
        ],
        temperature: 0.6
      })
    });

    if (!response.ok) {
      const errorData = await response.json();
      console.error("Groq API error:", errorData);
      return NextResponse.json(
        { error: "Erreur lors de l'appel à l'IA." },
        { status: 502 }
      );
    }

    const data = await response.json();
    const reply = data.choices?.[0]?.message?.content;

    if (!reply) {
      return NextResponse.json(
        { error: "Réponse vide de l'IA." },
        { status: 500 }
      );
    }

    return NextResponse.json({ content: reply });
  } catch (error) {
    console.error("Internal Server Error:", error);
    return NextResponse.json(
      { error: "Erreur interne du serveur." },
      { status: 500 }
    );
  }
}
