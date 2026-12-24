# Fabrique les visuels ISEKI / EGO du 26/12/2026 au 05/01/2027 (1080x1350).
# Charte Alliance (comme les visuels « Idée cadeau » du 10/12) : titre Lobster, texte Baloo 2,
# carte claire avec la photo produit, prix en pastille, « En stock à Ussac », plaque Alliance en bas.
# Photos : photos officielles du constructeur (sources dans PHOTOS_SOURCES ci-dessous).
# Prix : prix de vente TTC Kerix (lus le 24/12/2026). Stock relu dans Kerix le 24/12/2026.
# Lancer depuis la racine du dépôt : python3 outils/fabrique_visuels_iseki_ego.py
import os
from PIL import Image, ImageDraw, ImageFont, ImageFilter

ICI = os.path.dirname(os.path.abspath(__file__))
RACINE = os.path.dirname(ICI)
PH = os.path.join(ICI, 'photos_constructeur')
LOB = os.path.join(ICI, 'polices', 'Lobster-Regular.ttf')
BAL = os.path.join(ICI, 'polices', 'Baloo2-Variable.ttf')
PLAQUE = os.path.join(ICI, 'plaque_alliance.jpg')

PHOTOS_SOURCES = {
    'HT2411E': 'https://egopowerplus.fr/sites/default/files/2026-12/HT2411E_EGOEU_HEDGE-TRIMMER_MAIN_01.png',
    'ST1301E': 'https://egopowerplus.fr/sites/default/files/2026-12/ST1301E-S_EGOEU_LINE-TRIMMER_MAIN_01.png',
    'ST1401E': 'https://egopowerplus.fr/sites/default/files/2026-12/ST1401E-ST_EGOEU_LINE-TRIMMER_MAIN_01.png',
    'LB6151E': 'https://egopowerplus.fr/sites/default/files/2026-12/LB6151E_EGOEU_LEAF-BLOWER-KIT_MAIN_01.png',
    'WDV0900E': 'https://egopowerplus.fr/sites/default/files/2026-12/WDV0900E_EGOEU_WET-DRY-VACUUM_MAIN_01.png',
    'BA5600T': 'https://egopowerplus.fr/sites/default/files/2026-12/BA5600T_EGOEU_BATTERY_MAIN_01.png',
    'CHT2001E': 'https://egopowerplus.fr/sites/default/files/2026-08/CHT2001E_EGOEU_SHRUB%26GRASS-SHEARS_MAIN_01.png',
    'MB440L': 'https://www.iseki.fr/wp-content/uploads/2022/02/MB440L-media.png',
    'MB1925L': 'https://www.iseki.fr/wp-content/uploads/2023/02/MB1925L-media.png',
}
FICHIERS = {
    'HT2411E': 'HT2411E_EGOEU_HEDGE-TRIMMER_MAIN_01.png',
    'ST1301E': 'ST1301E-S_EGOEU_LINE-TRIMMER_MAIN_01.png',
    'ST1401E': 'ST1401E-ST_EGOEU_LINE-TRIMMER_MAIN_01.png',
    'LB6151E': 'LB6151E_EGOEU_LEAF-BLOWER-KIT_MAIN_01.png',
    'WDV0900E': 'WDV0900E_EGOEU_WET-DRY-VACUUM_MAIN_01.png',
    'BA5600T': 'BA5600T_EGOEU_BATTERY_MAIN_01.png',
    'CHT2001E': 'CHT2001E_EGOEU_SHRUBandGRASS-SHEARS_MAIN_01.png',
    'MB440L': 'MB440L-media.png',
    'MB1925L': 'MB1925L-media.png',
}

W, H = 1080, 1350
CREME = (250, 246, 238)
NOIR = (28, 32, 36)
GRIS = (95, 100, 105)
BLANC = (255, 255, 255)
JAUNE = (255, 214, 102)
VERT_STOCK = (22, 110, 60)
THEMES = {
    'EGO': {'carte': CREME, 'fond': (30, 38, 34), 'fond2': (52, 66, 58), 'accent': (122, 193, 67), 'prix': (40, 48, 44)},
    'ISEKI': {'carte': (255, 255, 255), 'fond': (10, 62, 140), 'fond2': (26, 96, 186), 'accent': (255, 214, 102), 'prix': (10, 62, 140)},
}


def baloo(t, poids='ExtraBold'):
    f = ImageFont.truetype(BAL, t)
    f.set_variation_by_name(poids)
    return f


def lobster(t):
    return ImageFont.truetype(LOB, t)


def photo(ref):
    """Photo constructeur détourée (fond transparent ou blanc rendu transparent), recadrée au plus près."""
    im = Image.open(os.path.join(PH, FICHIERS[ref])).convert('RGBA')
    if im.getextrema()[3][0] == 255:  # photo sur fond blanc : on garde le fond (carte blanche), recadrage au plus près
        from PIL import ImageChops
        diff = ImageChops.difference(im.convert('RGB'), Image.new('RGB', im.size, (255, 255, 255)))
        bb = diff.point(lambda v: 255 if v > 12 else 0).getbbox()
        return im.crop((max(0, bb[0] - 6), max(0, bb[1] - 6), min(im.width, bb[2] + 6), min(im.height, bb[3] + 6))), False
    return im.crop(im.getbbox()), True


def place(img, ref, box):
    """Pose la photo dans box (x0, y0, x1, y1), centrée, ombre douce au sol."""
    x0, y0, x1, y1 = box
    p, detouree = photo(ref)
    r = min((x1 - x0) / p.width, (y1 - y0) / p.height, 1.9 if detouree else 1.5)
    p = p.resize((round(p.width * r), round(p.height * r)), Image.LANCZOS)
    if r > 1:
        p = p.filter(ImageFilter.UnsharpMask(radius=1.2, percent=60, threshold=2))
    x = x0 + (x1 - x0 - p.width) // 2
    y = y0 + (y1 - y0 - p.height) // 2
    if not detouree:  # fond blanc de la photo : pas d'ombre ajoutée
        img.alpha_composite(p, (x, y))
        return
    ombre = Image.new('RGBA', img.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(ombre)
    d.ellipse((x + p.width * 0.12, y + p.height - 14, x + p.width * 0.88, y + p.height + 22), fill=(0, 0, 0, 70))
    img.alpha_composite(ombre.filter(ImageFilter.GaussianBlur(12)))
    img.alpha_composite(p, (x, y))


def fond(theme):
    t = THEMES[theme]
    img = Image.new('RGBA', (W, H), t['fond'] + (255,))
    d = ImageDraw.Draw(img)
    for i in range(0, H, 2):  # dégradé vertical léger
        k = i / H
        c = tuple(int(t['fond'][j] + (t['fond2'][j] - t['fond'][j]) * k) for j in range(3))
        d.line((0, i, W, i), fill=c + (255,), width=2)
    return img


def pastille(d, cx, y, txt, font, fondc, coul=BLANC, px=28, py=10):
    l, tp, r, b = d.textbbox((0, 0), txt, font=font, anchor='lt')
    w, h = r - l + 2 * px, b - tp + 2 * py
    x0 = cx - w // 2
    d.rounded_rectangle((x0, y, x0 + w, y + h), radius=h // 2 if h < 80 else 22, fill=fondc)
    d.text((cx, y + py - tp), txt, font=font, fill=coul, anchor='mt')
    return y + h


def prix_bloc(d, cx, y, txt, theme, taille=92):
    f = baloo(taille)
    l, tp, r, b = d.textbbox((0, 0), txt, font=f, anchor='lt')
    w, h = r - l + 64, b - tp + 30
    d.rounded_rectangle((cx - w // 2, y, cx + w // 2, y + h), radius=22, fill=THEMES[theme]['prix'])
    d.text((cx, y + 15 - tp), txt, font=f, fill=BLANC, anchor='mt')
    return y + h


def cadre_commun(theme, titre, sous_titre):
    img = fond(theme)
    d = ImageDraw.Draw(img)
    t = THEMES[theme]
    d.text((W // 2 + 3, 36 + 3), titre, font=lobster(88), fill=(0, 0, 0, 120), anchor='mt')
    d.text((W // 2, 36), titre, font=lobster(88), fill=t['accent'], anchor='mt')
    d.text((W // 2, 150), sous_titre, font=baloo(38, 'Bold'), fill=BLANC, anchor='mt')
    d.rounded_rectangle((36, 210, W - 36, 1135), radius=30, fill=t['carte'])
    return img, d


def pied(img, d, theme):
    d.text((W // 2, 1150), 'alliancemotoculture19.com · bourseauxaffaires.fr', font=baloo(32, 'Bold'),
           fill=THEMES[theme]['accent'], anchor='mt')
    pl = Image.open(PLAQUE).convert('RGB')
    lw = 236
    pl = pl.resize((lw, round(pl.height * lw / pl.width)), Image.LANCZOS)
    y = H - pl.height - 10
    d.rectangle((W // 2 - lw // 2 - 4, y - 4, W // 2 + lw // 2 + 4, y + pl.height + 4), fill=(60, 45, 30))
    img.paste(pl, (W // 2 - lw // 2, y))


def stock(d, y, txt='EN STOCK À USSAC'):
    return pastille(d, W // 2, y, txt, baloo(32), VERT_STOCK, px=30, py=10)


def un_produit(nom, theme, titre, sous_titre, ref, intitule, details, prix, stock_txt='EN STOCK À USSAC'):
    img, d = cadre_commun(theme, titre, sous_titre)
    place(img, ref, (110, 250, W - 110, 800))
    d.text((W // 2, 830), intitule, font=baloo(56), fill=NOIR, anchor='mt')
    d.text((W // 2, 900), details, font=baloo(32, 'Medium'), fill=GRIS, anchor='mt')
    y = prix_bloc(d, W // 2, 950, prix, theme)
    stock(d, y + 22, stock_txt)
    pied(img, d, theme)
    img.convert('RGB').save(os.path.join(RACINE, nom), quality=92)


def deux_produits(nom, theme, titre, sous_titre, gauche, droite):
    """gauche / droite = (ref, intitulé, détail, prix)."""
    img, d = cadre_commun(theme, titre, sous_titre)
    for i, (ref, intitule, detail, prix) in enumerate((gauche, droite)):
        cx = 36 + (W - 72) // 4 * (1 + 2 * i)
        place(img, ref, (cx - 225, 250, cx + 225, 760))
        d.text((cx, 790), intitule, font=baloo(46), fill=NOIR, anchor='mt')
        yy = 850
        for ligne in detail.split('\n'):
            d.text((cx, yy), ligne, font=baloo(28, 'Medium'), fill=GRIS, anchor='mt')
            yy += 36
        prix_bloc(d, cx, 940, prix, theme, taille=70)
    d.line((W // 2, 300, W // 2, 1040), fill=(220, 214, 202), width=3)
    stock(d, 1062)
    pied(img, d, theme)
    img.convert('RGB').save(os.path.join(RACINE, nom), quality=92)


def gamme(nom, theme, titre, sous_titre, refs, bas1, bas2, avec_stock=True, cases=None, y_texte=905):
    img, d = cadre_commun(theme, titre, sous_titre)
    # 2 en haut, 3 en bas
    cases = cases or [(80, 250, 520, 560), (560, 250, 1000, 560),
                      (70, 590, 370, 880), (390, 590, 690, 880), (710, 590, 1010, 880)]
    for ref, box in zip(refs, cases):
        place(img, ref, box)
    d.text((W // 2, y_texte), bas1, font=baloo(46), fill=NOIR, anchor='mt')
    d.text((W // 2, y_texte + 60), bas2, font=baloo(32, 'Medium'), fill=GRIS, anchor='mt')
    if avec_stock:
        stock(d, 1040)
    pied(img, d, theme)
    img.convert('RGB').save(os.path.join(RACINE, nom), quality=92)


if __name__ == '__main__':
    gamme('ego_gamme_2026-12-26.jpg', 'EGO', 'EGO Power+', 'Tout le jardin sur une seule batterie 56 V',
          ['HT2411E', 'LB6151E', 'ST1401E', 'BA5600T', 'CHT2001E'],
          'Sans essence · sans bruit · sans lanceur', 'Taille-haie, souffleur, coupe-bordure, batteries, cisaille')
    deux_produits('iseki_motobineuses_2026-12-27.jpg', 'ISEKI', 'Le potager 2027', 'Motobineuses ISEKI',
                  ('MB440L', 'ISEKI MB440L', 'légère et maniable\npetit potager', '479 €'),
                  ('MB1925L', 'ISEKI MB1925L', 'plus large, plus puissante\ngrandes parcelles', '798,90 €'))
    deux_produits('ego_coupe_bordures_2026-12-28.jpg', 'EGO', 'Coupe-bordures EGO', 'En pack batterie 2,5 Ah + chargeur',
                  ('ST1301E', 'EGO ST1301E-S', 'le léger\npour les bordures', '329 €'),
                  ('ST1401E', 'EGO ST1401E-ST', 'le polyvalent\navance automatique du fil', '399 €'))
    un_produit('ego_ht2411e_2026-12-29.jpg', 'EGO', 'La taille de fin d\'hiver', 'Léger, silencieux, sans essence',
               'HT2411E', 'Taille-haie EGO HT2411E', 'lame 61 cm · pack batterie 2,5 Ah + chargeur', '389 €')
    deux_produits('ego_souffleur_aspirateur_2026-12-30.jpg', 'EGO', 'Les feuilles de l\'hiver', 'En 10 minutes, sur batterie EGO',
                  ('LB6151E', 'Souffleur LB6151E', 'pack batterie 2,5 Ah\n+ chargeur', '349 €'),
                  ('WDV0900E', 'Aspirateur WDV0900E', 'eau et poussière\ngarage, atelier, voiture', '399 €'))
    un_produit('ego_ba5600t_2026-12-31.jpg', 'EGO', 'Une journée d\'autonomie', 'Va sur toutes les machines EGO 56 V',
               'BA5600T', 'Batterie EGO BA5600T', '56 V · 10 Ah · 500 Wh', '559 €')
    un_produit('ego_cht2001e_2027-01-02.jpg', 'EGO', 'Arbustes et rosiers', 'Elle tient dans une main',
               'CHT2001E', 'Cisaille EGO CHT2001E', 'pack batterie 12 V + chargeur', '99 €')
    gamme('reouverture_iseki_ego_2027-01-05.jpg', 'ISEKI', 'On rouvre aujourd\'hui !', 'Mardi 5 janvier · ISEKI et EGO à Ussac',
          ['MB1925L', 'MB440L', 'HT2411E', 'LB6151E', 'ST1401E'],
          'Lundi au samedi : 9 h-12 h / 14 h-17 h', 'Atelier, pièces d\'origine et conseils sur place', avec_stock=False,
          cases=[(80, 235, 530, 690), (550, 235, 1000, 690),
                 (60, 720, 370, 960), (385, 720, 695, 960), (710, 720, 1020, 960)], y_texte=990)
    print('ok')
