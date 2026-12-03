import type { GenerationErrorCode } from "@/lib/generation/GenerationResult";

/** Message shown to the author for each generation error (one distinct message per case). */
export const GENERATION_ERROR_MESSAGES: Readonly<
  Record<GenerationErrorCode, string>
> = {
  INVALID_IDEA: "Votre idée est vide ou dépasse 1 000 caractères.",
  MISSING_API_KEY:
    "Aucune clé d'API OpenAI n'est configurée. Ajoutez OPENAI_API_KEY dans le fichier .env.local, puis redémarrez l'application.",
  INVALID_API_KEY:
    "La clé d'API OpenAI est refusée. Vérifiez OPENAI_API_KEY dans le fichier .env.local, puis redémarrez l'application.",
  NETWORK_ERROR:
    "Le service OpenAI est injoignable ou n'a pas répondu à temps. Réessayez dans un instant.",
  RATE_LIMITED:
    "Trop de demandes envoyées en peu de temps. Patientez quelques secondes, puis réessayez.",
  QUOTA_EXCEEDED:
    "Le crédit du compte OpenAI est épuisé. Vérifiez la facturation du compte.",
  REFUSED: "Le modèle a refusé de traiter cette idée. Reformulez-la.",
  INVALID_ADVENTURE:
    "L'aventure générée ne respecte pas les règles. Reformulez ou précisez votre idée, puis réessayez.",
  UNKNOWN_ERROR: "Une erreur inattendue est survenue. Réessayez.",
};
