import type { EuHomeLocale } from "./eu-home-locales";

export type HomeContent = {
  alternativeHeadline: string;
  hero: string;
  heroSecond: string;
  description: string;
  generate: string;
  sample: string;
  confirm: string;
  unsuitable: string;
  suitable: string[];
  exclusions: string[];
  decisionEyebrow: string;
  suited: string;
  suitedIntro: string;
  features: { id: string; title: string; text: string }[];
  featuresEyebrow: string;
  contents: string;
  featuresIntro: string;
  clarification: string;
  limits: string;
  ready: string;
  methodologyLink: string;
  steps: { id: string; title: string; text: string }[];
  stepsTitle: string;
  prepare: string;
  included: string[];
  includedTitle: string;
  reuse: string;
  support: string;
  notIncluded: string;
  contactLink: string;
  priceTitle: string;
  priceDetail: string;
  prepareDocument: string;
  packsLink: string;
  faq: { q: string; a: string }[];
  faqEyebrow: string;
  faqTitle: string;
  faqIntro: string;
  guideLink: string;
  faqLimits: string;
  finalEyebrow: string;
  finalTitle: string;
  finalIntro: string;
  finalGenerate: string;
  pricingLink: string;
  finalGuide: string;
  scopeTitle: string;
  verifyLink: string;
  privacyLink: string;
  backTop: string;
  scopeItems: string[];
  locale: EuHomeLocale;
  image: string;
  sampleAlt: string;
  badges: string[];
  links: Record<
    | "generate"
    | "sample"
    | "methodology"
    | "contact"
    | "packs"
    | "pricing"
    | "guide"
    | "verify"
    | "privacy",
    string
  >;
  doubt: string;
  doubtText: string;
  contact: string;
  calculation: string;
};

export const FR_HOME_COPY: HomeContent = {
  alternativeHeadline: "Bilan carbone simplifié pour PME et TPE : énergie et scopes 1 et 2.",
  hero: "Votre bilan carbone simplifié,",
  heroSecond: "en quelques minutes.",
  description: "Estimez vos consommations énergétiques et vos émissions de gaz à effet de serre. Un parcours simple, fondé sur les indicateurs B3 du cadre volontaire européen de durabilité. Simulation gratuite, sans compte.",
  generate: "Calculer gratuitement mon bilan",
  sample: "Voir le spécimen PDF",
  confirm: "À confirmer avec le destinataire",
  unsuitable: "Périmètre insuffisant",
  suitable: ["Demandes de données énergie et scopes 1 et 2", "Échanges avec clients et fournisseurs", "Données carbone pour banques et assurances", "Appels d’offres acceptant ce périmètre"],
  exclusions: ["Inventaire GES exhaustif incluant le scope 3", "Méthode Bilan Carbone® ou BEGES réglementaire imposée", "Audit ou assurance externe obligatoire", "Rapport VSME complet ou reporting CSRD/ESRS"],
  decisionEyebrow: "Un périmètre clair",
  suited: "À quels besoins répond ce bilan simplifié ?",
  suitedIntro: "Pour partager vos consommations et émissions déclarées des scopes 1 et 2. Vérifiez le périmètre demandé par votre destinataire ; une estimation non auditée ne remplace pas un inventaire exhaustif.",
  features: [
    { id:"01",title:"Consommation d’énergie",text:"Électricité, combustibles et autres énergies selon le périmètre couvert. Total en MWh et ventilation renouvelable si documentée." },
    { id:"02",title:"Émissions scopes 1 et 2",text:"Émissions directes et émissions liées à l’énergie achetée selon la localisation, en tonnes de CO₂e." },
    { id:"03",title:"Résultats transparents",text:"Facteurs, période, méthode et couverture explicites. Une donnée inconnue n’est jamais assimilée à zéro." },
    { id:"04",title:"Rapport professionnel",text:"Modèle PDF avec indicateurs, graphique et références méthodologiques. Délivrance commerciale après validation." },
  ],
  featuresEyebrow:"Votre rapport carbone",
  contents:"Des résultats clairs et exploitables",
  featuresIntro:"Retrouvez vos indicateurs énergie et émissions dans une présentation structurée et lisible.",
  clarification:"Périmètre du calcul",
  limits:"Bilan carbone simplifié limité aux scopes 1 et 2 : données déclaratives, sans audit ni certification, hors inventaire exhaustif du scope 3. La simulation de revue ne constitue pas un justificatif.",
  ready:"Consultez la méthode, les sources et les limites.",
  methodologyLink:"Comprendre la méthodologie",
  steps:[
    {id:"01",title:"Votre entreprise",text:"Choisissez votre exercice et définissez le périmètre de vos activités."},
    {id:"02",title:"Vos consommations",text:"Renseignez uniquement les sources d’énergie et d’émissions qui vous concernent."},
    {id:"03",title:"Vos résultats gratuits",text:"Consultez vos émissions, votre consommation et les graphiques disponibles. Le rapport payant sera accessible après validation du service."}
  ],
  stepsTitle:"Votre bilan carbone en trois étapes",
  prepare:"Commencer ma simulation",
  included:["Rapport PDF personnalisé : quatre pages","Énergie consommée et ventilation disponible","Émissions directes et liées à l’énergie achetée","Sources, méthode, facteurs et limites du calcul","Comparatif annuel si disponible et comparable, après intégration"],
  includedTitle:"Le rapport carbone : contenu prévu",
  reuse:"Prix cible de 89 € par rapport, sans abonnement. La simulation est gratuite ; aucune commande de rapport ou de pack n’est ouverte dans cette prévisualisation.",
  support:"Contactez le support pour une question sur le périmètre ou une commande existante.",
  notIncluded:"Aucun audit, aucune certification, aucune garantie d’acceptation ou de conformité réglementaire globale.",
  contactLink:"Une question sur votre bilan ?",
  priceTitle:"Un prix simple, sans abonnement",
  priceDetail:"Prix du rapport envisagé · simulation gratuite",
  prepareDocument:"Calculer gratuitement",
  packsLink:"Consulter les tarifs et packs",
  faq:[
    {q:"Que comprend le bilan carbone simplifié ?",a:"La consommation énergétique en MWh et les émissions brutes des scopes 1 et 2, lorsque les sources sont couvertes. Le rapport est conçu autour des indicateurs B3, sans constituer un rapport de durabilité complet."},
    {q:"Est-il obligatoire de réaliser ce bilan ?",a:"Non. Le règlement délégué (UE) 2026/1560 fixe une norme volontaire de durabilité. Les paragraphes 32 et 33 de B3 sont volontaires pour les entreprises de dix salariés ou moins. Aucun achat Certif-Scope n’est imposé."},
    {q:"Quelles données dois-je préparer ?",a:"Votre exercice, le périmètre de l’entreprise et les relevés ou factures d’énergie, les quantités de combustibles et les autres sources directes pertinentes."},
    {q:"Puis-je tester gratuitement ?",a:"Oui. La simulation de revue fonctionne dans le navigateur sans compte ni paiement. Les facteurs et la méthode restent à valider avant délivrance commerciale."},
    {q:"Est-ce un Bilan Carbone® ou un BEGES réglementaire ?",a:"Non. Bilan carbone simplifié désigne ici une estimation limitée aux scopes 1 et 2. Ce service ne revendique pas l’application de la méthode Bilan Carbone® ni un bilan réglementaire complet."},
    {q:"Quel est le prix du rapport ?",a:"Le tarif cible est de 89 € par rapport, sans abonnement. Des packs sont prévus pour plusieurs documents distincts. Les commandes restent fermées dans cette prévisualisation."},
    {q:"Que signifie la vérification d’un document ?",a:"Le QR code permettra de retrouver le statut et les références du rapport. Un contrôle facultatif du PDF sur votre appareil permettra de détecter un fichier différent. Ces contrôles ne valident pas les consommations déclarées. Le registre commercial reste à raccorder."},
    {q:"J’ai déjà acheté un document ou un pack, que faire ?",a:"Vos droits et documents existants restent préservés. Utilisez la vérification ou contactez le support avec votre référence, sans racheter un document."}
  ],
  faqEyebrow:"Questions fréquentes",
  faqTitle:"Tout savoir sur votre bilan carbone",
  faqIntro:"Périmètre, données, règlement européen et fonctionnement du service.",
  guideLink:"Lire le guide bilan carbone PME →",
  faqLimits:"Estimation déclarative non auditée, scopes 1 et 2, hors inventaire exhaustif et rapport de durabilité complet.",
  finalEyebrow:"Passez au calcul",
  finalTitle:"Estimez gratuitement vos émissions",
  finalIntro:"Découvrez vos indicateurs carbone à partir de vos consommations. Aucun compte ni paiement pour la simulation de revue.",
  finalGenerate:"Calculer mon bilan carbone →",
  pricingLink:"Voir les tarifs",
  finalGuide:"Lire le guide PME →",
  scopeTitle:"Périmètre et limites",
  verifyLink:"Vérifier un document →",
  privacyLink:"Confidentialité →",
  backTop:"Haut de page",
  scopeItems:["Énergie et scopes 1 et 2","Données déclaratives non auditées","Scope 3 exclu","Norme volontaire européenne B3","Commandes non ouvertes en revue"],
  locale:"fr",
  image:"/specimens/bilan-carbone-fr-page-1.png",
  sampleAlt:"Première page du véritable spécimen PDF du bilan carbone simplifié — données fictives, non valable.",
  badges:["Simulation gratuite","Scopes 1 et 2","Indicateurs B3","Sans abonnement"],
  links:{generate:"/fr/generate/#simulation-fournisseur",sample:"/fr/fiche-carbone-fournisseur/specimen/",methodology:"/fr/product/methodology/",contact:"/fr/contact/",packs:"/fr/pricing/#packs",pricing:"/fr/pricing/",guide:"/fr/bilan-carbone-pme/",verify:"/fr/verify/bilan/",privacy:"/fr/privacy/"},
  doubt:"Un doute sur le périmètre demandé ?",
  doubtText:"Vérifiez si votre interlocuteur attend les indicateurs énergie et scopes 1 et 2, ou un inventaire plus complet. Consultez la méthode avant toute commande.",
  contact:"Nous contacter",
  calculation:"Comprendre le calcul"
};
