/** All copy and the (indicative) price list live here so the client can review them in one place. */

export type CategoryId = "citadine" | "berline" | "suv" | "premium";

export const categories: {
  id: CategoryId;
  name: string;
  example: string;
  perDay: number; // EUR, indicative: must be confirmed by the client
  seats: number;
  bags: string;
  gearbox: string;
}[] = [
  {
    id: "citadine",
    name: "Citadine",
    example: "Pour la ville et les trajets courts",
    perDay: 39,
    seats: 5,
    bags: "2 valises",
    gearbox: "Manuelle ou auto",
  },
  {
    id: "berline",
    name: "Berline",
    example: "Confort sur longue distance",
    perDay: 59,
    seats: 5,
    bags: "3 valises",
    gearbox: "Auto",
  },
  {
    id: "suv",
    name: "SUV",
    example: "Famille, bagages, routes variées",
    perDay: 79,
    seats: 5,
    bags: "4 valises",
    gearbox: "Auto",
  },
  {
    id: "premium",
    name: "Premium",
    example: "Mariage, rendez-vous, grande occasion",
    perDay: 149,
    seats: 5,
    bags: "3 valises",
    gearbox: "Auto",
  },
];

/** Example long-rental discount. Placeholder policy, to confirm with the client. */
export const WEEK_DISCOUNT = { fromDays: 7, rate: 0.1 };

export const steps = [
  {
    title: "Choisissez",
    text: "Catégorie et dates. Le prix s’affiche tout de suite.",
  },
  {
    title: "Confirmez",
    text: "Envoyez votre demande, nous répondons avec la disponibilité.",
  },
  {
    title: "Récupérez",
    text: "Remise des clés, état des lieux, contrat clair.",
  },
  { title: "Partez", text: "Et vous rendez la voiture à la date prévue." },
];

export const faq = [
  {
    q: "Quels documents faut-il ?",
    a: "Permis de conduire valide, pièce d’identité et moyen de paiement. À confirmer avec l’agence.",
  },
  {
    q: "Y a-t-il une caution ?",
    a: "Une caution est demandée à la remise des clés. Son montant dépend de la catégorie.",
  },
  {
    q: "Puis-je modifier ou annuler ?",
    a: "Écrivez-nous dès que possible : nous cherchons toujours une solution.",
  },
];
