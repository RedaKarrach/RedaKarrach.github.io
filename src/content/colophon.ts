import { z } from "astro/zod";
import budgetList from "./budgets.json";
import policy from "./csp.json";
import measured from "./scores.json";
import { l, type L } from "./schema";

/**
 * The page about how the site is built. Its figures are never typed here:
 * the budgets come from budgets.json, the policy from csp.json (the same file
 * the build step reads), and the measurements from scores.json, which
 * scripts/budgets.mjs rewrites each time it measures the built site.
 */

const budget = z.strictObject({
  id: z.string(),
  fr: z.string(),
  en: z.string(),
  limit: z.number(),
  keep: z.enum(["min", "max"]),
  unit: z.string(),
});

const scores = z.strictObject({
  measuredOn: z.string(),
  tool: z.string(),
  runs: z.number(),
  pages: z.array(z.string()),
  worst: z.record(z.string(), z.number()),
});

export type Budget = z.infer<typeof budget>;

export const budgets = z.array(budget).parse(budgetList);
export const latest = scores.parse(measured);
export const policyLines = z.array(z.string()).parse(policy);

export const colophon = {
  title: { fr: "Comment ce site est construit", en: "How this site is built" },
  lead: {
    fr: "Un site statique, sans traceur et sans requête vers un tiers. Voici ce qui le protège, ce qu'il pèse et comment c'est mesuré.",
    en: "A static site, with no tracker and no request to a third party. Here is what protects it, what it weighs and how that is measured.",
  },
  back: { fr: "Retour à l'accueil", en: "Back to home" },
  buildTitle: { fr: "Fabrication", en: "Build" },
  build: {
    fr: "Le site est écrit avec Astro et TypeScript en mode strict. Chaque page est du HTML écrit à la construction et se lit sans JavaScript. Le JavaScript ne sert qu'aux parties interactives : le replay, le filtre des projets, la matrice de couverture, l'agrandissement des captures et les enregistrements. Le terminal ne se télécharge que si on l'ouvre.",
    en: "The site is written with Astro and strict TypeScript. Every page is HTML written at build time and reads without JavaScript. JavaScript is only used for the interactive parts: the replay, the project filter, the coverage matrix, enlarging captures and the recordings. The terminal is downloaded only when it is opened.",
  },
  content: {
    fr: "Les textes vivent dans des fichiers typés, en français et en anglais. Un schéma les vérifie à chaque construction : une traduction manquante, une image inconnue ou un lien interne mort arrête la construction.",
    en: "The copy lives in typed files, in French and in English. A schema checks them at every build: a missing translation, an unknown image or a dead internal link stops the build.",
  },
  policyTitle: { fr: "Politique de sécurité du contenu", en: "Content Security Policy" },
  policy: {
    fr: "GitHub Pages ne permet pas d'envoyer des en-têtes HTTP. La politique est donc une balise meta, écrite dans chaque page après la construction. Chaque script en ligne est autorisé par son empreinte SHA-256, calculée pour cette page. Il n'y a pas de unsafe-inline.",
    en: "GitHub Pages cannot send HTTP headers. So the policy is a meta tag, written into every page after the build. Each inline script is allowed by its SHA-256 hash, computed for that page. There is no unsafe-inline.",
  },
  policyLimit: {
    fr: "Limite : une politique en balise meta ne peut pas porter frame-ancestors ni report-uri. Le site ne peut donc pas interdire son affichage dans un cadre, ni recevoir de rapports de violation.",
    en: "Limit: a meta tag policy cannot carry frame-ancestors or report-uri. So the site cannot forbid being shown in a frame, or receive violation reports.",
  },
  policyHashes: {
    fr: "{hashes} est remplacé, page par page, par les empreintes de ses scripts en ligne.",
    en: "{hashes} is replaced, page by page, with the hashes of its inline scripts.",
  },
  thirdTitle: { fr: "Aucune requête vers un tiers", en: "No third-party request" },
  third: {
    fr: "Les polices, les images, les enregistrements et les scripts sont servis par ce domaine. Il n'y a ni outil de mesure d'audience, ni cookie, ni réseau de diffusion externe. La construction échoue si une page charge un script ou une feuille de style depuis un autre domaine.",
    en: "Fonts, images, recordings and scripts are served from this domain. There is no analytics tool, no cookie and no external delivery network. The build fails if a page loads a script or a stylesheet from another domain.",
  },
  budgetsTitle: { fr: "Budgets et mesures", en: "Budgets and measurements" },
  budgetsLead: {
    fr: "Chaque budget bloque la mise en ligne s'il est dépassé. Les mesures sont faites sur le site construit, en émulation mobile, et la valeur retenue est la médiane de plusieurs passages de Lighthouse. Le tableau donne la pire valeur parmi les pages mesurées.",
    en: "Each budget blocks the release when it is exceeded. Measurements are taken on the built site, in mobile emulation, and the value kept is the median of several Lighthouse runs. The table gives the worst value among the pages measured.",
  },
  colBudget: { fr: "Budget", en: "Budget" },
  colLimit: { fr: "Limite", en: "Limit" },
  colMeasured: { fr: "Mesuré", en: "Measured" },
  atLeast: { fr: "au moins", en: "at least" },
  atMost: { fr: "au plus", en: "at most" },
  screens: { fr: "écrans", en: "screens" },
  measuredOn: { fr: "Dernière mesure :", en: "Last measurement:" },
  runs: { fr: "passages par page", en: "runs per page" },
  pagesMeasured: { fr: "Pages mesurées :", en: "Pages measured:" },
  notMeasured: {
    fr: "Aucune mesure n'a encore été enregistrée.",
    en: "No measurement has been recorded yet.",
  },
  typeTitle: { fr: "Polices et logos", en: "Typefaces and logos" },
  type: {
    fr: "Deux polices, servies par ce domaine et réduites aux caractères utiles : Bricolage Grotesque pour le texte, Martian Mono pour les commandes et les sorties de terminal. Les deux sont publiées sous la licence SIL Open Font. Les logos appartiennent à leurs propriétaires et ne servent qu'à nommer les outils utilisés.",
    en: "Two typefaces, served from this domain and cut down to the characters in use: Bricolage Grotesque for text, Martian Mono for commands and terminal output. Both are published under the SIL Open Font License. Logos belong to their owners and are only here to name the tools used.",
  },
  sourceTitle: { fr: "Code et signalement", en: "Code and reporting" },
  source: {
    fr: "Le code du site est public. Pour signaler un problème de sécurité, les contacts sont dans security.txt.",
    en: "The site's code is public. To report a security problem, the contacts are in security.txt.",
  },
  repo: { fr: "Code de ce site", en: "This site's code" },
  security: { fr: "security.txt", en: "security.txt" },
} as const satisfies Readonly<Record<string, L>>;

z.record(z.string(), l).parse(colophon);
