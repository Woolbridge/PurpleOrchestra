const pptxgen = require('pptxgenjs');
const {
  warnIfSlideHasOverlaps,
  warnIfSlideElementsOutOfBounds,
} = require('./pptxgenjs_helpers/layout');

const pptx = new pptxgen();
pptx.layout = 'LAYOUT_WIDE';
pptx.author = 'OpenAI Codex';
pptx.company = 'OpenAI';
pptx.subject = 'Suivi hebdomadaire de stage';
pptx.title = 'Suivi des stages - semaine VPS';
pptx.lang = 'fr-FR';
pptx.theme = {
  headFontFace: 'Aptos Display',
  bodyFontFace: 'Aptos',
  lang: 'fr-FR',
};

const COLORS = {
  bg: 'F7F5F0',
  title: '17324D',
  accent: '7B4B1E',
  text: '1B1F23',
  muted: '5E6B78',
  line: 'D9C6A3',
  soft: 'EEE7DA',
  paleBlue: 'E8EFF6',
  paleGold: 'F2E6D3',
  paleGreen: 'E7F0EA',
  paleRose: 'F3E3E0',
  paleGray: 'F1EFEA',
};

const OUT_PPTX = 'D:/PFE-FULL/output/presentations/suivi-stages-semaine-vps-detaille.pptx';

function addChrome(slide, title, subtitle, pageNo) {
  slide.background = { color: COLORS.bg };
  slide.addText('SUIVI DES STAGES', {
    x: 0.55,
    y: 0.3,
    w: 4.7,
    h: 0.28,
    fontFace: 'Aptos Display',
    fontSize: 21,
    bold: true,
    color: COLORS.title,
  });
  slide.addText(subtitle, {
    x: 8.15,
    y: 0.34,
    w: 4.55,
    h: 0.2,
    align: 'right',
    fontFace: 'Aptos',
    fontSize: 10,
    color: COLORS.muted,
  });
  slide.addShape(pptx.ShapeType.line, {
    x: 0.55,
    y: 0.84,
    w: 12.2,
    h: 0,
    line: { color: COLORS.line, pt: 1.1 },
  });
  slide.addText(title, {
    x: 0.55,
    y: 1.02,
    w: 8.8,
    h: 0.35,
    fontFace: 'Aptos Display',
    fontSize: 24,
    bold: true,
    color: COLORS.title,
  });
  slide.addText(String(pageNo).padStart(2, '0'), {
    x: 12.05,
    y: 6.95,
    w: 0.65,
    h: 0.18,
    fontFace: 'Aptos',
    fontSize: 9,
    color: COLORS.muted,
    align: 'right',
  });
}

function addFooter(slide, text = "Projet : plateforme de validation automatisee des regles Wazuh") {
  slide.addShape(pptx.ShapeType.line, {
    x: 0.55,
    y: 6.82,
    w: 12.2,
    h: 0,
    line: { color: 'E0D9CC', pt: 0.7 },
  });
  slide.addText(text, {
    x: 0.55,
    y: 6.88,
    w: 8.8,
    h: 0.16,
    fontFace: 'Aptos',
    fontSize: 9,
    italic: true,
    color: COLORS.muted,
  });
}

function addBullets(slide, items, x, y, w, opts = {}) {
  const fontSize = opts.fontSize || 16;
  const color = opts.color || COLORS.text;
  const bulletIndent = opts.bulletIndent || 14;
  const hanging = opts.hanging || 4;
  const paraSpaceAfterPt = opts.spaceAfterPt || 10;
  const runs = items.map((item) => ({
    text: item,
    options: {
      bullet: { indent: bulletIndent },
      hanging,
      breakLine: true,
      paraSpaceAfterPt,
    },
  }));
  slide.addText(runs, {
    x,
    y,
    w,
    h: opts.h || 4.8,
    fontFace: 'Aptos',
    fontSize,
    color,
    valign: 'top',
    margin: 0,
    breakLine: false,
  });
}

function addInfoCard(slide, title, items, x, y, w, h, fill, accentColor = COLORS.accent) {
  slide.addShape(pptx.ShapeType.roundRect, {
    x,
    y,
    w,
    h,
    rectRadius: 0.08,
    line: { color: 'D5CEC1', pt: 0.8 },
    fill: { color: fill },
  });
  slide.addText(title, {
    x: x + 0.18,
    y: y + 0.14,
    w: w - 0.36,
    h: 0.18,
    fontFace: 'Aptos',
    fontSize: 12.5,
    bold: true,
    color: accentColor,
  });
  addBullets(slide, items, x + 0.18, y + 0.42, w - 0.32, {
    fontSize: 11.5,
    h: h - 0.54,
    bulletIndent: 11,
    hanging: 3,
    spaceAfterPt: 5,
  });
}

function addKpiChip(slide, label, value, x, y, fill) {
  slide.addShape(pptx.ShapeType.roundRect, {
    x,
    y,
    w: 2.75,
    h: 0.8,
    rectRadius: 0.06,
    line: { color: 'D5CEC1', pt: 0.8 },
    fill: { color: fill },
  });
  slide.addText(value, {
    x: x + 0.15,
    y: y + 0.09,
    w: 2.35,
    h: 0.22,
    fontFace: 'Aptos Display',
    fontSize: 22,
    bold: true,
    color: COLORS.title,
  });
  slide.addText(label, {
    x: x + 0.15,
    y: y + 0.48,
    w: 2.35,
    h: 0.18,
    fontFace: 'Aptos',
    fontSize: 10.5,
    color: COLORS.muted,
    align: 'left',
  });
}

function addTwoColumnText(slide, leftTitle, leftItems, rightTitle, rightItems) {
  slide.addShape(pptx.ShapeType.roundRect, {
    x: 0.62,
    y: 1.55,
    w: 5.82,
    h: 4.95,
    rectRadius: 0.06,
    line: { color: 'D5CEC1', pt: 0.8 },
    fill: { color: 'FFFDFC' },
  });
  slide.addShape(pptx.ShapeType.roundRect, {
    x: 6.57,
    y: 1.55,
    w: 5.82,
    h: 4.95,
    rectRadius: 0.06,
    line: { color: 'D5CEC1', pt: 0.8 },
    fill: { color: 'FFFDFC' },
  });
  slide.addText(leftTitle, {
    x: 0.85,
    y: 1.76,
    w: 5.2,
    h: 0.2,
    fontFace: 'Aptos',
    fontSize: 13,
    bold: true,
    color: COLORS.accent,
  });
  slide.addText(rightTitle, {
    x: 6.8,
    y: 1.76,
    w: 5.2,
    h: 0.2,
    fontFace: 'Aptos',
    fontSize: 13,
    bold: true,
    color: COLORS.accent,
  });
  addBullets(slide, leftItems, 0.88, 2.08, 5.05, { fontSize: 13, h: 4.0, bulletIndent: 14, hanging: 4, spaceAfterPt: 9 });
  addBullets(slide, rightItems, 6.83, 2.08, 5.05, { fontSize: 13, h: 4.0, bulletIndent: 14, hanging: 4, spaceAfterPt: 9 });
}

function addTimelineStep(slide, x, title, body, fill) {
  slide.addShape(pptx.ShapeType.roundRect, {
    x,
    y: 2.5,
    w: 2.75,
    h: 2.25,
    rectRadius: 0.06,
    line: { color: 'D5CEC1', pt: 0.8 },
    fill: { color: fill },
  });
  slide.addText(title, {
    x: x + 0.16,
    y: 2.68,
    w: 2.4,
    h: 0.28,
    fontFace: 'Aptos',
    fontSize: 13,
    bold: true,
    color: COLORS.title,
    align: 'center',
  });
  slide.addText(body, {
    x: x + 0.16,
    y: 3.12,
    w: 2.4,
    h: 1.28,
    fontFace: 'Aptos',
    fontSize: 11.5,
    color: COLORS.text,
    align: 'center',
    valign: 'mid',
    margin: 0.02,
  });
}

const slides = [];

// 1. Cover
{
  const slide = pptx.addSlide();
  slides.push(slide);
  addChrome(slide, "Suivi hebdomadaire detaille", "Semaine en cours - plateforme Wazuh", 1);
  slide.addText("Solution automatisee de pentest et d'analyse des regles Wazuh", {
    x: 0.62,
    y: 1.65,
    w: 7.8,
    h: 0.55,
    fontFace: 'Aptos Display',
    fontSize: 28,
    bold: true,
    color: COLORS.title,
  });
  slide.addText(
    "Presentation detaillee des travaux realises cette semaine, des blocages rencontres, et de la decision de migrer toute l'architecture vers un VPS pour contourner les limites de l'hebergement interne.",
    {
      x: 0.62,
      y: 2.35,
      w: 7.45,
      h: 0.95,
      fontFace: 'Aptos',
      fontSize: 16,
      color: COLORS.text,
      valign: 'mid',
      margin: 0,
    }
  );
  addInfoCard(slide, 'Faits marquants', [
    "Alignement des contrats frontend/backend",
    "Execution des tests IA depuis la file de revue",
    "Controle manuel du Live Monitor",
    "Preparation de la migration complete vers VPS",
  ], 8.45, 1.7, 3.78, 3.25, COLORS.paleGold);
  addKpiChip(slide, 'modules consolides', '4', 0.7, 5.2, COLORS.paleBlue);
  addKpiChip(slide, 'decision d infra', '1', 3.7, 5.2, COLORS.paleGreen);
  addKpiChip(slide, 'priorite immediate', 'VPS', 6.7, 5.2, COLORS.paleRose);
  addFooter(slide, "Synthese : la semaine a permis de fiabiliser les briques applicatives avant la bascule d'infrastructure.");
}

// 2. Contexte
{
  const slide = pptx.addSlide();
  slides.push(slide);
  addChrome(slide, "Contexte du projet", "Rappel du sujet et de la finalite", 2);
  addTwoColumnText(
    slide,
    "Objectif general",
    [
      "Mettre en place une plateforme centralisee de validation des regles Wazuh.",
      "Automatiser le lancement de tests de detection et la collecte de resultats.",
      "Fournir une lecture exploitable des KPI et de l'etat de couverture.",
    ],
    "Valeur attendue",
    [
      "Verifier en continu l'efficacite des regles.",
      "Identifier rapidement les manques de detection.",
      "Rendre les campagnes de validation plus reproductibles et pilotables.",
    ]
  );
  addFooter(slide);
}

// 3. Objectifs week
{
  const slide = pptx.addSlide();
  slides.push(slide);
  addChrome(slide, "Objectifs de la semaine", "Ce qui etait vise avant execution", 3);
  addInfoCard(slide, 'Architecture applicative', [
    "Stabiliser les contrats d'echange entre frontend et backend.",
    "Supprimer les ecarts de champs et de formats retournes par l'API.",
  ], 0.72, 1.72, 3.8, 1.85, COLORS.paleBlue, COLORS.title);
  addInfoCard(slide, 'Flux IA', [
    "Fiabiliser la generation des tests.",
    "Permettre une revue puis une execution pilotee depuis l'interface.",
  ], 4.68, 1.72, 3.8, 1.85, COLORS.paleGold, COLORS.title);
  addInfoCard(slide, 'Supervision', [
    "Rendre le Live Monitor plus utilisable.",
    "Donner la main sur les parametres de temporisation.",
  ], 8.64, 1.72, 3.55, 1.85, COLORS.paleGreen, COLORS.title);
  addInfoCard(slide, 'Infrastructure', [
    "Evaluer les limites de l'hebergement interne.",
    "Preparer une trajectoire de migration vers un VPS.",
  ], 0.72, 4.0, 11.47, 1.75, COLORS.paleRose, COLORS.accent);
  addFooter(slide);
}

// 4. Backend
{
  const slide = pptx.addSlide();
  slides.push(slide);
  addChrome(slide, "Avancement backend", "Travaux de fond sur l'API", 4);
  addBullets(slide, [
    "Ajout et alignement des endpoints de tests generes pour la file de revue.",
    "Normalisation des formes de reponse cote KPI, campagnes, regles, scenarios et cibles.",
    "Mise en place d'un chemin d'execution reutilisable pour lancer un test approuve.",
    "Propagation des informations de securite et de statut de revue dans les objets retournes.",
  ], 0.82, 1.75, 7.0, {
    fontSize: 16,
    h: 3.9,
    bulletIndent: 16,
    hanging: 4,
    spaceAfterPt: 11,
  });
  addInfoCard(slide, 'Resultat technique', [
    "API plus coherente",
    "Moins de transformations implicites cote UI",
    "Flux de revue -> execution clarifie",
  ], 8.15, 1.9, 3.75, 2.15, COLORS.paleBlue, COLORS.title);
  addInfoCard(slide, 'Impact', [
    "Moins d'ambiguite dans les echanges.",
    "Base plus stable pour la suite de la migration.",
  ], 8.15, 4.28, 3.75, 1.55, COLORS.paleGold, COLORS.accent);
  addFooter(slide);
}

// 5. Frontend
{
  const slide = pptx.addSlide();
  slides.push(slide);
  addChrome(slide, "Avancement frontend", "Consolidation de l'interface de pilotage", 5);
  addTwoColumnText(
    slide,
    "Ce qui a ete ajuste",
    [
      "Mise a jour des services Angular pour consommer les vrais objets backend.",
      "Adaptation des pages dashboard, campagnes, regles, scenarios et cibles.",
      "Correction des enums, labels et donnees affichees dans les listes et details.",
    ],
    "Gain observe",
    [
      "Moins d'incoherence entre ce que l'UI attend et ce que l'API renvoie.",
      "Interfaces plus predictibles pour l'operateur.",
      "Moins de logique de contournement cote composant.",
    ]
  );
  addFooter(slide, "Le frontend se rapproche maintenant d'un contrat de donnees beaucoup plus stable.");
}

// 6. AI review queue
{
  const slide = pptx.addSlide();
  slides.push(slide);
  addChrome(slide, "Generation IA et file de revue", "Passage d'un flux theorique a un flux exploitable", 6);
  slide.addShape(pptx.ShapeType.line, {
    x: 1.15, y: 3.22, w: 10.5, h: 0, line: { color: COLORS.line, pt: 2.2 }
  });
  const steps = [
    ['1. Generation', "Creation d'un test a partir d'une regle et d'une cible."],
    ['2. Revue', "Validation ou rejet manuel depuis la file de revue."],
    ['3. Execution', "Lancement du payload approuve sans regeneration parasite."],
    ['4. Resultat', "Remontee du run, du statut et de la telemetrie associee."],
  ];
  let sx = 0.85;
  for (const [title, body] of steps) {
    slide.addShape(pptx.ShapeType.ellipse, {
      x: sx + 0.75, y: 2.87, w: 0.7, h: 0.7,
      line: { color: COLORS.accent, pt: 1.2 },
      fill: { color: COLORS.paleGold },
    });
    slide.addText(title, {
      x: sx, y: 1.78, w: 2.25, h: 0.28,
      fontFace: 'Aptos', fontSize: 13, bold: true, color: COLORS.title, align: 'center'
    });
    slide.addText(body, {
      x: sx - 0.05, y: 3.78, w: 2.4, h: 1.1,
      fontFace: 'Aptos', fontSize: 11.5, color: COLORS.text, align: 'center', margin: 0.02
    });
    sx += 2.95;
  }
  addFooter(slide, "Le point important : l'execution utilise maintenant le test revu, et non un nouveau test regenere.");
}

// 7. Live monitor
{
  const slide = pptx.addSlide();
  slides.push(slide);
  addChrome(slide, "Live Monitor", "Amelioration de la supervision interactive", 7);
  addInfoCard(slide, 'Avant', [
    "Detection Window fixe",
    "Refresh Every fixe",
    "Final Sweep fixe",
    "Peu de souplesse par run",
  ], 0.8, 1.82, 2.7, 2.25, COLORS.paleRose, COLORS.accent);
  addInfoCard(slide, 'Maintenant', [
    "Saisie manuelle dans l'UI",
    "Propagation des valeurs cote API",
    "Execution du monitor avec les vraies durees choisies",
  ], 3.72, 1.82, 3.45, 2.25, COLORS.paleGreen, COLORS.title);
  addInfoCard(slide, 'Interet', [
    "Tests courts pour debug rapide",
    "Fenetre plus longue pour adversary mode",
    "Ajustement selon le comportement des logs",
  ], 7.42, 1.82, 4.4, 2.25, COLORS.paleBlue, COLORS.title);
  slide.addText("Conclusion operationnelle", {
    x: 0.84, y: 4.55, w: 3.2, h: 0.24,
    fontFace: 'Aptos', fontSize: 13, bold: true, color: COLORS.accent,
  });
  slide.addText(
    "Le monitor devient un outil de pilotage plus fin, utile aussi bien pour la validation rapide que pour les executions longues et plus realistes.",
    {
      x: 0.84, y: 4.88, w: 10.9, h: 0.8,
      fontFace: 'Aptos', fontSize: 15, color: COLORS.text, margin: 0
    }
  );
  addFooter(slide);
}

// 8. Difficultes
{
  const slide = pptx.addSlide();
  slides.push(slide);
  addChrome(slide, "Difficultes et blocages", "Le frein principal n'est plus seulement logiciel", 8);
  addBullets(slide, [
    "L'hebergement interne subit des limites materielles et de performance.",
    "Certaines executions deviennent lentes ou instables lors des tests plus complets.",
    "Les validations longues sont plus difficiles a reproduire dans de bonnes conditions.",
    "La charge combinee des services applicatifs et de l'environnement de test devient penalisante.",
  ], 0.86, 1.76, 6.2, {
    fontSize: 16,
    h: 4.1,
    bulletIndent: 16,
    hanging: 4,
    spaceAfterPt: 12,
  });
  slide.addShape(pptx.ShapeType.roundRect, {
    x: 7.55, y: 1.88, w: 4.45, h: 3.85,
    rectRadius: 0.07,
    line: { color: 'D5CEC1', pt: 0.8 },
    fill: { color: COLORS.paleRose },
  });
  slide.addText("Symptomes constates", {
    x: 7.78, y: 2.08, w: 4.0, h: 0.24,
    fontFace: 'Aptos', fontSize: 14, bold: true, color: COLORS.title,
  });
  addBullets(slide, [
    "Temps de reponse moins stables",
    "Confort de debug degrade",
    "Risque de faux blocages lies a l'infra",
    "Moins bonne capacite a enchainer les campagnes",
  ], 7.78, 2.45, 3.9, {
    fontSize: 12.5,
    h: 2.7,
    bulletIndent: 12,
    hanging: 3,
    spaceAfterPt: 7,
  });
  addFooter(slide);
}

// 9. Why VPS
{
  const slide = pptx.addSlide();
  slides.push(slide);
  addChrome(slide, "Decision de migration vers un VPS", "Pourquoi la bascule devient necessaire", 9);
  slide.addShape(pptx.ShapeType.roundRect, {
    x: 0.8, y: 1.72, w: 5.55, h: 3.95,
    rectRadius: 0.06, line: { color: 'D5CEC1', pt: 0.8 }, fill: { color: 'FFFDFC' },
  });
  slide.addShape(pptx.ShapeType.roundRect, {
    x: 6.6, y: 1.72, w: 5.55, h: 3.95,
    rectRadius: 0.06, line: { color: 'D5CEC1', pt: 0.8 }, fill: { color: 'FFFDFC' },
  });
  slide.addText('Hebergement interne actuel', {
    x: 1.02, y: 1.96, w: 5.0, h: 0.24, fontFace: 'Aptos', fontSize: 14, bold: true, color: COLORS.accent,
  });
  slide.addText('Cible VPS', {
    x: 6.82, y: 1.96, w: 5.0, h: 0.24, fontFace: 'Aptos', fontSize: 14, bold: true, color: COLORS.title,
  });
  addBullets(slide, [
    "Performance variable",
    "Capacite materielle limitee",
    "Dependance a un poste local",
    "Moins bonne separation entre dev, test et exploitation",
  ], 1.02, 2.35, 4.8, { fontSize: 13, h: 2.0, bulletIndent: 14, hanging: 4, spaceAfterPt: 9 });
  addBullets(slide, [
    "Infrastructure plus stable",
    "Disponibilite continue",
    "Meilleure maitrise des ressources",
    "Base plus propre pour faire evoluer toute l'architecture",
  ], 6.82, 2.35, 4.8, { fontSize: 13, h: 2.0, bulletIndent: 14, hanging: 4, spaceAfterPt: 9 });
  slide.addText(
    "Decision retenue : migrer l'ensemble de l'architecture sur le VPS afin de lever les problemes de performance et de hardware qui freinent aujourd'hui l'avancement.",
    {
      x: 1.02, y: 5.78, w: 10.85, h: 0.5,
      fontFace: 'Aptos', fontSize: 15, bold: true, color: COLORS.title, align: 'center'
    }
  );
  addFooter(slide);
}

// 10. Migration plan
{
  const slide = pptx.addSlide();
  slides.push(slide);
  addChrome(slide, "Plan de migration VPS", "Trajectoire proposee", 10);
  slide.addShape(pptx.ShapeType.line, {
    x: 1.5, y: 3.62, w: 9.75, h: 0, line: { color: COLORS.line, pt: 2.2 }
  });
  addTimelineStep(slide, 0.72, 'Etape 1', 'Preparer le VPS et valider la base technique des services.', COLORS.paleBlue);
  addTimelineStep(slide, 3.72, 'Etape 2', 'Migrer backend, frontend et configurations critiques.', COLORS.paleGold);
  addTimelineStep(slide, 6.72, 'Etape 3', 'Reconnecter Wazuh, CALDERA et les flux de supervision.', COLORS.paleGreen);
  addTimelineStep(slide, 9.72, 'Etape 4', 'Tester les parcours critiques et stabiliser la plateforme.', COLORS.paleRose);
  addFooter(slide, "La migration vise une architecture plus stable avant d'elargir a des campagnes plus exigeantes.");
}

// 11. Next steps
{
  const slide = pptx.addSlide();
  slides.push(slide);
  addChrome(slide, "Semaine suivante et arbitrage attendu", "Cloture du point hebdomadaire", 11);
  slide.addShape(pptx.ShapeType.roundRect, {
    x: 0.62,
    y: 1.55,
    w: 5.82,
    h: 3.85,
    rectRadius: 0.06,
    line: { color: 'D5CEC1', pt: 0.8 },
    fill: { color: 'FFFDFC' },
  });
  slide.addShape(pptx.ShapeType.roundRect, {
    x: 6.57,
    y: 1.55,
    w: 5.82,
    h: 3.85,
    rectRadius: 0.06,
    line: { color: 'D5CEC1', pt: 0.8 },
    fill: { color: 'FFFDFC' },
  });
  slide.addText("Priorites immediates", {
    x: 0.85,
    y: 1.76,
    w: 5.2,
    h: 0.2,
    fontFace: 'Aptos',
    fontSize: 13,
    bold: true,
    color: COLORS.accent,
  });
  slide.addText("Arbitrage / vigilance", {
    x: 6.8,
    y: 1.76,
    w: 5.2,
    h: 0.2,
    fontFace: 'Aptos',
    fontSize: 13,
    bold: true,
    color: COLORS.accent,
  });
  addBullets(slide, [
    "Migrer la plateforme complete sur le VPS.",
    "Verifier la connectivite et la stabilite des integrations.",
    "Rejouer les flux critiques apres migration.",
  ], 0.88, 2.08, 5.05, { fontSize: 13, h: 2.7, bulletIndent: 14, hanging: 4, spaceAfterPt: 9 });
  addBullets(slide, [
    "Valider le VPS comme environnement principal.",
    "Surveiller les regressions pendant la bascule.",
    "Confirmer la persistance des logs, mappings et services relies.",
  ], 6.83, 2.08, 5.05, { fontSize: 13, h: 2.7, bulletIndent: 14, hanging: 4, spaceAfterPt: 9 });
  slide.addText("Message de synthese", {
    x: 0.85, y: 5.72, w: 2.3, h: 0.2,
    fontFace: 'Aptos', fontSize: 12.5, bold: true, color: COLORS.accent,
  });
  slide.addText(
    "La semaine a permis de consolider la plateforme. La prochaine etape logique est maintenant une migration complete vers le VPS pour sortir des limites de l'hebergement interne et poursuivre dans de meilleures conditions.",
    {
      x: 3.28, y: 5.62, w: 8.87, h: 0.74,
      fontFace: 'Aptos', fontSize: 13.5, color: COLORS.text, margin: 0
    }
  );
  addFooter(slide);
}

for (const slide of slides) {
  warnIfSlideHasOverlaps(slide, pptx, { muteContainment: true, ignoreDecorativeShapes: true });
  warnIfSlideElementsOutOfBounds(slide, pptx);
}

pptx.writeFile({ fileName: OUT_PPTX });
