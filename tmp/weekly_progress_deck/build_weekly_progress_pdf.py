from pathlib import Path

from reportlab.lib.colors import HexColor
from reportlab.lib.pagesizes import landscape
from reportlab.pdfbase.pdfmetrics import stringWidth
from reportlab.pdfgen import canvas
from PIL import Image, ImageDraw, ImageFont


OUTPUT_DIR = Path(r"D:\PFE-FULL\output\presentations")
PDF_PATH = OUTPUT_DIR / "suivi-stages-semaine-vps.pdf"
PNG_PATH = OUTPUT_DIR / "suivi-stages-semaine-vps-preview.png"

PAGE_WIDTH, PAGE_HEIGHT = (960, 540)
LEFT = 42
TOP = 28
CONTENT_WIDTH = 876

BG = "#F7F5F0"
TITLE = "#17324D"
ACCENT = "#7B4B1E"
TEXT = "#1B1F23"
MUTED = "#5E6B78"
LINE = "#D9C6A3"
FOOTER = "#E0D9CC"

SECTIONS = [
    ("Nom du projet", "Plateforme de validation automatisee des regles Wazuh"),
    (
        "Sujet / Rappel du contexte",
        "Developpement d'une plateforme centralisee permettant d'orchestrer des tests de detection, "
        "de lancer des scenarios ou emulations, et de suivre les KPI de performance des regles Wazuh en temps reel.",
    ),
    (
        "Travaux realises cette semaine",
        "Alignement des contrats frontend/backend sur les modules principaux. Mise en place de la file de revue "
        "pour les tests generes par l'IA avec validation et execution depuis l'interface. Ajout du controle manuel "
        "des parametres du Live Monitor. Preparation de la migration complete de l'architecture vers un VPS.",
    ),
    (
        "Difficultes / blocages si existants",
        "L'hebergement local interne atteint ses limites en performance et en capacite materielle. "
        "Ces contraintes ralentissent les tests, rendent certains services instables et compliquent la validation continue de l'environnement.",
    ),
    (
        "Objectifs de la semaine suivante",
        "Migrer l'ensemble de l'architecture sur le VPS. Reconnecter proprement les services backend, frontend, Wazuh et CALDERA "
        "sur le nouvel environnement. Revalider les parcours critiques et stabiliser les performances globales.",
    ),
    (
        "Points de vigilance / risques",
        "Risque de regression pendant la migration et necessite de verifier la connectivite reseau, les volumes de logs "
        "et la persistance des integrations.",
    ),
    (
        "Questions / Arbitrage attendu",
        "Validation de la migration complete vers le VPS comme environnement principal en raison des problemes de performance "
        "et de hardware de l'hebergement interne.",
    ),
]


def wrap_text(text: str, font_name: str, font_size: int, max_width: float) -> list[str]:
    words = text.split()
    lines: list[str] = []
    current = ""
    for word in words:
        candidate = word if not current else f"{current} {word}"
        if stringWidth(candidate, font_name, font_size) <= max_width:
            current = candidate
        else:
            if current:
                lines.append(current)
            current = word
    if current:
        lines.append(current)
    return lines


def build_pdf() -> None:
    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
    c = canvas.Canvas(str(PDF_PATH), pagesize=landscape((PAGE_HEIGHT, PAGE_WIDTH)))
    width, height = landscape((PAGE_HEIGHT, PAGE_WIDTH))

    c.setFillColor(HexColor(BG))
    c.rect(0, 0, width, height, fill=1, stroke=0)

    c.setFont("Helvetica-Bold", 20)
    c.setFillColor(HexColor(TITLE))
    c.drawString(LEFT, height - TOP - 6, "SUIVI DES STAGES")

    c.setFont("Helvetica", 10)
    c.setFillColor(HexColor(MUTED))
    subtitle = "Point hebdomadaire - semaine en cours"
    subtitle_width = stringWidth(subtitle, "Helvetica", 10)
    c.drawString(width - LEFT - subtitle_width, height - TOP - 1, subtitle)

    c.setStrokeColor(HexColor(LINE))
    c.setLineWidth(1.2)
    c.line(LEFT, height - 48, width - LEFT, height - 48)

    label_x = LEFT
    text_x = 265
    text_width = width - LEFT - text_x
    y = height - 66
    line_gap = 14

    for label, text in SECTIONS:
        c.setFont("Helvetica-Bold", 11)
        c.setFillColor(HexColor(ACCENT))
        c.drawString(label_x, y, f"{label} :")

        c.setFont("Helvetica", 11)
        c.setFillColor(HexColor(TEXT))
        lines = wrap_text(text, "Helvetica", 11, text_width)
        for line in lines:
            c.drawString(text_x, y, line)
            y -= line_gap
        y -= 6

    c.setStrokeColor(HexColor(FOOTER))
    c.setLineWidth(0.8)
    c.line(LEFT, 34, width - LEFT, 34)
    c.setFont("Helvetica-Oblique", 9)
    c.setFillColor(HexColor(MUTED))
    footer = (
        "Note cle : la migration complete vers le VPS est planifiee a cause des problemes de performance "
        "et de hardware de l'hebergement interne."
    )
    c.drawString(LEFT, 20, footer)
    c.save()


def get_font(size: int, bold: bool = False, italic: bool = False) -> ImageFont.FreeTypeFont | ImageFont.ImageFont:
    candidates = []
    if bold:
        candidates.extend([
            r"C:\Windows\Fonts\arialbd.ttf",
            r"C:\Windows\Fonts\calibrib.ttf",
        ])
    elif italic:
        candidates.extend([
            r"C:\Windows\Fonts\ariali.ttf",
            r"C:\Windows\Fonts\calibrii.ttf",
        ])
    else:
        candidates.extend([
            r"C:\Windows\Fonts\arial.ttf",
            r"C:\Windows\Fonts\calibri.ttf",
        ])
    for candidate in candidates:
        path = Path(candidate)
        if path.exists():
            return ImageFont.truetype(str(path), size=size)
    return ImageFont.load_default()


def wrap_text_image(draw: ImageDraw.ImageDraw, text: str, font, max_width: int) -> list[str]:
    words = text.split()
    lines: list[str] = []
    current = ""
    for word in words:
        candidate = word if not current else f"{current} {word}"
        bbox = draw.textbbox((0, 0), candidate, font=font)
        if bbox[2] - bbox[0] <= max_width:
            current = candidate
        else:
            if current:
                lines.append(current)
            current = word
    if current:
        lines.append(current)
    return lines


def build_preview() -> None:
    image = Image.new("RGB", (PAGE_WIDTH, PAGE_HEIGHT), BG)
    draw = ImageDraw.Draw(image)

    title_font = get_font(28, bold=True)
    body_font = get_font(15)
    label_font = get_font(15, bold=True)
    small_font = get_font(12)
    italic_font = get_font(11, italic=True)

    draw.text((LEFT, TOP), "SUIVI DES STAGES", font=title_font, fill=TITLE)
    subtitle = "Point hebdomadaire - semaine en cours"
    bbox = draw.textbbox((0, 0), subtitle, font=small_font)
    draw.text((PAGE_WIDTH - LEFT - (bbox[2] - bbox[0]), TOP + 5), subtitle, font=small_font, fill=MUTED)
    draw.line((LEFT, 48, PAGE_WIDTH - LEFT, 48), fill=LINE, width=2)

    y = 66
    text_x = 265
    text_width = PAGE_WIDTH - LEFT - text_x
    for label, text in SECTIONS:
        draw.text((LEFT, y), f"{label} :", font=label_font, fill=ACCENT)
        lines = wrap_text_image(draw, text, body_font, text_width)
        for line in lines:
            draw.text((text_x, y), line, font=body_font, fill=TEXT)
            y += 18
        y += 8

    draw.line((LEFT, PAGE_HEIGHT - 34, PAGE_WIDTH - LEFT, PAGE_HEIGHT - 34), fill=FOOTER, width=1)
    footer = (
        "Note cle : la migration complete vers le VPS est planifiee a cause des problemes de performance "
        "et de hardware de l'hebergement interne."
    )
    draw.text((LEFT, PAGE_HEIGHT - 26), footer, font=italic_font, fill=MUTED)
    image.save(PNG_PATH)


if __name__ == "__main__":
    build_pdf()
    build_preview()
