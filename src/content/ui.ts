/**
 * Words of the page furniture: titles, labels, the identity block, the
 * contact section, the footer, the 404 page and the terminal. Each language
 * is written on its own, not translated word for word.
 */
export const ui = {
  skip: { fr: "Aller au contenu", en: "Skip to content" },
  langLabel: { fr: "Langue", en: "Language" },
  meta: {
    title: {
      fr: "Mohamed Reda Karrach · Sécurité cloud, pentest, détection",
      en: "Mohamed Reda Karrach · Cloud security, pentest, detection",
    },
    field: {
      fr: "Sécurité cloud, pentest, détection",
      en: "Cloud security, pentest, detection",
    },
    description: {
      fr: "Élève ingénieur en cybersécurité à Casablanca. Un lab AWS attaqué puis défendu, rejoué étape par étape, et des outils open source de sécurité cloud, de test d'intrusion et de détection.",
      en: "Cybersecurity engineering student in Casablanca. An AWS lab attacked then defended, replayed step by step, and open-source tools for cloud security, pentest and detection.",
    },
  },
  identity: {
    lede: {
      fr: "Je construis des outils de sécurité open source, côté offensif, cloud et détection, et je les éprouve dans mon propre lab.",
      en: "I build open-source security tools across offense, cloud and detection, and prove them in my own lab.",
    },
    status: {
      fr: "Futur stagiaire Cloud SecOps (projet de fin d'études) chez Chari, Casablanca, à partir du 1er février 2027.",
      en: "Incoming Cloud SecOps intern (final-year project) at Chari, Casablanca, from 1 February 2027.",
    },
    school: {
      fr: "Élève ingénieur en 5e année de cybersécurité, EMSI Casablanca.",
      en: "5th-year cybersecurity engineering student, EMSI Casablanca.",
    },
    portraitAlt: {
      fr: "Portrait de Mohamed Reda Karrach",
      en: "Portrait of Mohamed Reda Karrach",
    },
    cv: { fr: "CV (PDF)", en: "CV (PDF)" },
    contact: { fr: "Me contacter", en: "Contact me" },
  },
  contact: {
    title: { fr: "Parlons-en.", en: "Let's talk." },
    sub: {
      fr: "Une question sur un projet, une collaboration ? J'y réponds vite.",
      en: "A question about a project, a collaboration? I reply fast.",
    },
    cv: { fr: "CV (PDF)", en: "CV (PDF)" },
  },
  foot: {
    place: { fr: "Casablanca, Maroc", en: "Casablanca, Morocco" },
    marks: {
      fr: "Les logos appartiennent à leurs propriétaires et ne servent ici qu'à nommer les outils utilisés. KALI LINUX est une marque d'OffSec.",
      en: "Logos belong to their owners and are shown here only to name the tools used. KALI LINUX is a trademark of OffSec.",
    },
    built: { fr: "Comment ce site est construit", en: "How this site is built" },
    terminal: { fr: "Terminal", en: "Terminal" },
    nav: { fr: "Pied de page", en: "Footer" },
  },
  notFound: {
    title: { fr: "Page introuvable", en: "Page not found" },
    lead: {
      fr: "Cette adresse ne mène à rien sur ce site.",
      en: "This address leads nowhere on this site.",
    },
    hint: {
      fr: "Les outils ont leur propre guide, à leur propre adresse. Voici où aller :",
      en: "The tools have their own walkthroughs, at their own addresses. Here is where to go:",
    },
    home: { fr: "L'accueil et le replay", en: "The home page and the replay" },
    work: { fr: "Les projets", en: "The projects" },
    cv: { fr: "Le CV (PDF)", en: "The CV (PDF)" },
    contact: { fr: "Me contacter", en: "Contact me" },
  },
  media: {
    play: { fr: "Lire l'enregistrement", en: "Play the recording" },
    pause: { fr: "Mettre en pause", en: "Pause" },
    recording: { fr: "Enregistrement", en: "Recording" },
  },
  terminal: {
    title: { fr: "Terminal", en: "Terminal" },
    intro: {
      fr: "Un supplément. Tapez help pour la liste des commandes, exit pour fermer.",
      en: "An extra. Type help for the list of commands, exit to close.",
    },
    input: { fr: "Commande", en: "Command" },
    close: { fr: "Fermer le terminal", en: "Close the terminal" },
    unknown: { fr: "commande inconnue. Essayez help.", en: "unknown command. Try help." },
    help: {
      fr: "help, whoami, status, work, open <projet>, cv, contact, lang, clear, exit",
      en: "help, whoami, status, work, open <project>, cv, contact, lang, clear, exit",
    },
    opening: { fr: "ouverture de", en: "opening" },
    noSuch: {
      fr: "aucun projet de ce nom. Essayez work.",
      en: "no project by that name. Try work.",
    },
  },
} as const;
