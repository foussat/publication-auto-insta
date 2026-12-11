/* ============================================================
   Alliance Motoculture 19 — Synchronisation des fiches (Supabase)
   ------------------------------------------------------------
   But : une fiche créée/modifiée dans l'admin est enregistrée
   dans une base partagée, donc visible sur TOUS les postes et
   (une fois "en ligne") sur le site que voient les clients.

   - Le SITE PUBLIC ne fait que LIRE (overlayFamille).
   - L'ADMIN LIT au démarrage (pullAll) et ÉCRIT (upsert) à chaque
     enregistrement.
   - Le gros catalogue existant (cat-*.js) n'est PAS touché : il
     reste la base. Cette table ne contient que les AJOUTS / MODIFS.

   Tout est en lecture seule de secours : si la base est injoignable,
   les pages affichent le catalogue existant comme avant.
   ============================================================ */
(function (global) {
  'use strict';

  var CONFIG = {
    url:   'https://eqlumarskkyvxapoiccu.supabase.co',
    key:   'sb_publishable_g4M6zXy9JRrZ6yu86y9VmQ_Pu-jyNf4',
    table: 'am19rows'
  };


  /* Photos ISEKI : le serveur myiseki refuse l'affichage public (401) -> photos iseki.fr */
  var AM19_ISEKI_PHOTOS = {"isekimt900030": ["img-produits/photo-isekimt900030.jpg"], "isekimt900032": ["img-produits/photo-isekimt900032.jpg"], "isekito900006": ["https://www.iseki.fr/wp-content/uploads/2017/04/SWE4200B4-ok-1.jpg", "https://www.iseki.fr/wp-content/uploads/2017/04/SWE4-situ.jpg", "https://www.iseki.fr/wp-content/uploads/2017/04/SWE4200B4-ok.jpg"], "isekito900007": ["https://www.iseki.fr/wp-content/uploads/2017/04/SWE5190VS4-313-240.jpg", "https://www.iseki.fr/wp-content/uploads/2017/04/swe5190-1.jpg"], "isekito900008": ["https://www.iseki.fr/wp-content/uploads/2024/07/SWE51_1.png"], "isekiro900001": ["https://www.iseki.fr/wp-content/uploads/2017/04/ITRC26S.jpg"], "isekiau900006": ["https://www.iseki.fr/wp-content/uploads/2017/06/SF370-situation.jpg"], "isekiau900024": ["https://www.iseki.fr/wp-content/uploads/2024/07/SLE115H95_1.png"], "isekiau900025": ["https://www.iseki.fr/wp-content/uploads/2017/06/SZ330-capot-ouvert.jpg", "https://www.iseki.fr/wp-content/uploads/2017/06/SZ330_det_tab_bord04.jpg", "https://www.iseki.fr/wp-content/uploads/2017/06/SZ330-sur-cric.jpg"], "isekiau900026": ["https://www.iseki.fr/wp-content/uploads/2017/06/SZ330-sur-cric.jpg", "https://www.iseki.fr/wp-content/uploads/2017/06/SZ330-capot-ouvert.jpg", "https://www.iseki.fr/wp-content/uploads/2017/06/SZ330_det_tab_bord04.jpg"], "isekiro900010": ["https://www.iseki.fr/wp-content/uploads/2017/04/IKBC48S.jpg"], "isekiau900007": ["https://www.iseki.fr/wp-content/uploads/2017/06/SF438.jpg", "https://www.iseki.fr/wp-content/uploads/2017/04/SF438.jpg"], "isekiau900020": ["https://www.iseki.fr/wp-content/uploads/2024/07/SXE213H95-media-1.png", "https://www.iseki.fr/wp-content/uploads/2024/07/SXE213H95-media.png", "https://www.iseki.fr/wp-content/uploads/2024/07/SXE213H95-home.png"], "isekiau900021": ["https://www.iseki.fr/wp-content/uploads/2024/07/SXE222HE105_1-1.png"], "isekiau900023": ["https://www.iseki.fr/wp-content/uploads/2024/07/SLE115H95_1.png"], "isekiau900029": ["https://www.iseki.fr/wp-content/uploads/2021/12/SRA950FA2.jpg", "https://www.iseki.fr/wp-content/uploads/2021/12/SRA950.jpg", "https://www.iseki.fr/wp-content/uploads/2021/12/SRA950hauteurdecoupe.jpg"], "isekimt900027": ["https://www.iseki.fr/wp-content/uploads/2017/06/TJA8080OK.jpg"], "isekiau900027": ["https://www.iseki.fr/wp-content/uploads/2021/04/540-x-380-px2.jpg", "https://www.iseki.fr/wp-content/uploads/2021/04/540-x-380-px5.jpg", "https://www.iseki.fr/wp-content/uploads/2021/04/540-x-380-px10.jpg"], "isekiau900028": ["https://www.iseki.fr/wp-content/uploads/2021/12/SRA800A.jpg", "https://www.iseki.fr/wp-content/uploads/2021/12/suspensions.jpg", "https://www.iseki.fr/wp-content/uploads/2021/12/SRA800commande.jpg"], "isekito900001": ["https://www.iseki.fr/wp-content/uploads/2017/04/SW8210BAE4.jpg", "https://www.iseki.fr/wp-content/uploads/2017/04/SWdetails.jpg"], "isekito900003": ["https://www.iseki.fr/wp-content/uploads/2017/04/SW8210.jpg", "https://www.iseki.fr/wp-content/uploads/2017/04/SWdetails.jpg", "https://www.iseki.fr/wp-content/uploads/2017/04/SW8210D.jpg"], "isekimt900023": ["https://www.iseki.fr/wp-content/uploads/2017/06/tg6407-2.png", "https://www.iseki.fr/wp-content/uploads/2017/06/TG6Hydro-3.png", "https://www.iseki.fr/wp-content/uploads/2017/06/TG6DCE.png", "https://www.iseki.fr/wp-content/uploads/2017/06/TG6DCE2.png"], "isekimt900024": ["https://www.iseki.fr/wp-content/uploads/2017/06/TG-2.png", "https://www.iseki.fr/wp-content/uploads/2017/06/TG6Hydro-3.png", "https://www.iseki.fr/wp-content/uploads/2017/06/TG6DCE.png", "https://www.iseki.fr/wp-content/uploads/2017/06/TG6DCE2.png"], "isekimt900028": ["https://www.iseki.fr/wp-content/uploads/2017/06/TJA8080OK.jpg"], "isekito900004": ["https://www.iseki.fr/wp-content/uploads/2017/04/SW8210.jpg", "https://www.iseki.fr/wp-content/uploads/2017/04/SWdetails.jpg", "https://www.iseki.fr/wp-content/uploads/2017/04/SW8210D.jpg"], "isekimt900016": ["https://www.iseki.fr/wp-content/uploads/2022/03/TLE3410-2.png", "https://www.iseki.fr/wp-content/uploads/2022/03/TLE3410-3.png", "https://www.iseki.fr/wp-content/uploads/2022/03/TLE3410-4.png", "https://www.iseki.fr/wp-content/uploads/2022/03/TLE3410-5.png"], "isekimt900025": ["https://www.iseki.fr/wp-content/uploads/2023/05/media-TG6687.png"], "isekito900005": ["https://www.iseki.fr/wp-content/uploads/2017/04/SWE4180C4-1.jpg"], "isekimt900011": ["https://www.iseki.fr/wp-content/uploads/2017/04/TracteurTH.jpg"], "isekimt900017": ["https://www.iseki.fr/wp-content/uploads/2022/03/TLE4450-4.png", "https://www.iseki.fr/wp-content/uploads/2022/03/TLE4450-3.png", "https://www.iseki.fr/wp-content/uploads/2022/03/TLE4450-2.png"], "isekimt900018": ["https://www.iseki.fr/wp-content/uploads/2017/05/TLE4490.jpg"], "isekimt900019": ["https://www.iseki.fr/wp-content/uploads/2022/03/TLE4450-2.png", "https://www.iseki.fr/wp-content/uploads/2022/03/TLE4450-3.png", "https://www.iseki.fr/wp-content/uploads/2022/03/TLE4450-4.png", "https://www.iseki.fr/wp-content/uploads/2022/03/TLE3410-5.png"], "isekimt900012": ["https://www.iseki.fr/wp-content/uploads/2017/06/TH4365.png", "https://www.iseki.fr/wp-content/uploads/2017/06/TH4365pres.png"], "isekimt900013": ["https://www.iseki.fr/wp-content/uploads/2017/06/TH5420-555x400.png", "https://www.iseki.fr/wp-content/uploads/2017/06/TH2.png", "https://www.iseki.fr/wp-content/uploads/2021/04/Pastille-2-1.jpg", "https://www.iseki.fr/wp-content/uploads/2017/06/TH-capot2.jpg"], "isekimt900014": ["https://www.iseki.fr/wp-content/uploads/2017/06/TH5420-555x400.png", "https://www.iseki.fr/wp-content/uploads/2017/06/1000004549-555x400.jpg", "https://www.iseki.fr/wp-content/uploads/2021/04/Pastille-2-1.jpg", "https://www.iseki.fr/wp-content/uploads/2017/06/TH-capot2.jpg"], "isekimt900015": ["https://www.iseki.fr/wp-content/uploads/2022/03/TLE3410-2.png", "https://www.iseki.fr/wp-content/uploads/2022/03/TLE3410-3.png", "https://www.iseki.fr/wp-content/uploads/2022/03/TLE3410-4.png", "https://www.iseki.fr/wp-content/uploads/2022/03/TLE3410-5.png"], "isekimt900007": ["https://www.iseki.fr/wp-content/uploads/2024/07/TM3267-555x400.png", "https://www.iseki.fr/wp-content/uploads/2024/07/TM3267-eco-ok-copie-555x400.jpg"], "isekimt900008": ["https://www.iseki.fr/wp-content/uploads/2024/07/TM3267-eco-ok-copie.jpg", "https://www.iseki.fr/wp-content/uploads/2024/07/TM3267-Eco_1.png", "https://www.iseki.fr/wp-content/uploads/2024/07/TM3267-Eco_0.png"], "isekimt900009": ["https://www.iseki.fr/wp-content/uploads/2024/07/TM4230-555x400.png", "https://www.iseki.fr/wp-content/uploads/2024/07/TM42_2.png", "https://www.iseki.fr/wp-content/uploads/2024/07/TM42_3.png", "https://www.iseki.fr/wp-content/uploads/2024/07/TM42_4.png"], "isekimt900010": ["https://www.iseki.fr/wp-content/uploads/2024/07/TM4270-555x400.png", "https://www.iseki.fr/wp-content/uploads/2024/07/TM42_2.png", "https://www.iseki.fr/wp-content/uploads/2024/07/TM42_3.png", "https://www.iseki.fr/wp-content/uploads/2024/07/TM42_4.png"], "isekimt900004": ["https://www.iseki.fr/wp-content/uploads/2024/07/TM3267-555x400.png", "https://www.iseki.fr/wp-content/uploads/2024/07/TM3267-eco-ok-copie-555x400.jpg"], "isekimt900005": ["https://www.iseki.fr/wp-content/uploads/2024/07/TM3267-555x400.png", "https://www.iseki.fr/wp-content/uploads/2024/07/TM3267-eco-ok-copie-555x400.jpg"], "isekiau900004": ["https://www.iseki.fr/wp-content/uploads/2020/10/Essai2.jpg", "https://www.iseki.fr/wp-content/uploads/2018/01/SF22.png", "https://www.iseki.fr/wp-content/uploads/2021/04/Pastille-2-1.jpg"], "isekiau900005": ["https://www.iseki.fr/wp-content/uploads/2017/06/SF370-situation.jpg"], "isekide900001": ["https://www.iseki.fr/wp-content/uploads/2022/09/RCBE80EVO_1.png", "https://www.iseki.fr/wp-content/uploads/2022/09/RCBE80-EVO-media1.png", "https://www.iseki.fr/wp-content/uploads/2022/09/RCBE80-EVO-media2.png"], "isekide900002": ["https://www.iseki.fr/wp-content/uploads/2024/07/RCBE95EVO_1.png"], "isekide900003": ["https://www.iseki.fr/wp-content/uploads/2024/07/e-RCBE70-EVO_1.png"], "isekimt900026": ["https://www.iseki.fr/wp-content/uploads/2023/05/media-TG6687.png"], "isekito900002": ["https://www.iseki.fr/wp-content/uploads/2017/04/SW8210BAE4.jpg", "https://www.iseki.fr/wp-content/uploads/2017/04/SWdetails.jpg"], "isekimt900021": ["https://www.iseki.fr/wp-content/uploads/2017/06/TG6400Arceau.jpg"], "isekiau900008": ["https://www.iseki.fr/wp-content/uploads/2017/06/SF438.jpg", "https://www.iseki.fr/wp-content/uploads/2017/04/SF438.jpg"], "isekiau900009": ["https://www.iseki.fr/wp-content/uploads/2017/06/SF450-bac.jpg", "https://www.iseki.fr/wp-content/uploads/2017/04/SF450.jpg"], "isekiau900010": ["https://www.iseki.fr/wp-content/uploads/2021/04/Sans-titre-34-555x400.jpg", "https://www.iseki.fr/wp-content/uploads/2021/04/223-163.jpg", "https://www.iseki.fr/wp-content/uploads/2021/04/Pastille-2.jpg", "https://www.iseki.fr/wp-content/uploads/2021/04/223-1633.jpg"], "isekiau900011": ["https://www.iseki.fr/wp-content/uploads/2021/04/Sans-titre-34-555x400.jpg", "https://www.iseki.fr/wp-content/uploads/2021/04/SF52-555x400.jpg", "https://www.iseki.fr/wp-content/uploads/2021/04/Pastille-2.jpg", "https://www.iseki.fr/wp-content/uploads/2021/04/223-1633.jpg"], "isekiau900002": ["https://www.iseki.fr/wp-content/uploads/2018/01/SF224-555x400.jpg", "https://www.iseki.fr/wp-content/uploads/2018/01/SF22.png", "https://www.iseki.fr/wp-content/uploads/2021/04/Pastille-2-1.jpg"], "isekiau900012": ["https://www.iseki.fr/wp-content/uploads/2017/06/sf900h-1.jpg"], "isekiau900013": ["https://www.iseki.fr/wp-content/uploads/2017/05/sxg216.jpg", "https://www.iseki.fr/wp-content/uploads/2021/04/Pastille-2-1.jpg"], "isekiau900018": ["https://www.iseki.fr/wp-content/uploads/2020/02/SXG326540.jpg", "https://www.iseki.fr/wp-content/uploads/2020/02/SXG3262.jpg", "https://www.iseki.fr/wp-content/uploads/2020/02/SXG326.jpg"], "isekiau900019": ["https://www.iseki.fr/wp-content/uploads/2020/02/SXG327-media.png", "https://www.iseki.fr/wp-content/uploads/2021/04/Pastille-2-1.jpg"], "isekimt900020": ["https://www.iseki.fr/wp-content/uploads/2017/06/tg6407-2.png", "https://www.iseki.fr/wp-content/uploads/2017/06/TG6Hydro-3.png", "https://www.iseki.fr/wp-content/uploads/2017/06/TG6DCE.png", "https://www.iseki.fr/wp-content/uploads/2017/06/TG6DCE2.png"], "isekide900006": ["https://www.iseki.fr/wp-content/uploads/2026/03/e-RCB60-OUV-scaled.jpeg", "https://www.iseki.fr/wp-content/uploads/2026/03/e-RCB60-moteur.jpeg", "https://www.iseki.fr/wp-content/uploads/2026/03/e-RCB60-montage-SITU-scaled.jpeg"], "isekine900001": ["https://www.iseki.fr/wp-content/uploads/2022/02/KPW510-2.png", "https://www.iseki.fr/wp-content/uploads/2022/02/KPW510-4.png", "https://www.iseki.fr/wp-content/uploads/2022/02/8.4.png"], "isekine900002": ["https://www.iseki.fr/wp-content/uploads/2022/02/KPW480-3.png", "https://www.iseki.fr/wp-content/uploads/2022/02/KPW480-2.png", "https://www.iseki.fr/wp-content/uploads/2022/02/KPW480.png"], "isekine900003": ["https://www.iseki.fr/wp-content/uploads/2022/02/KPW510-2.png", "https://www.iseki.fr/wp-content/uploads/2022/02/KPW510-4.png", "https://www.iseki.fr/wp-content/uploads/2022/02/8.4.png"], "isekiau900014": ["https://www.iseki.fr/wp-content/uploads/2017/05/sxg216.jpg", "https://www.iseki.fr/wp-content/uploads/2021/04/Pastille-2-1.jpg"], "isekiau900015": ["https://www.iseki.fr/wp-content/uploads/2017/05/sxg216.jpg", "https://www.iseki.fr/wp-content/uploads/2017/05/sxg216ok-1.jpg", "https://www.iseki.fr/wp-content/uploads/2017/05/SXG216-situation2.jpg"], "isekiau900016": ["https://www.iseki.fr/wp-content/uploads/2017/07/SXG323-accueil.jpg", "https://www.iseki.fr/wp-content/uploads/2017/05/SXG323-4.png", "https://www.iseki.fr/wp-content/uploads/2017/05/SXG323-3.png"], "isekiau900017": ["https://www.iseki.fr/wp-content/uploads/2017/07/SXG323-accueil.jpg", "https://www.iseki.fr/wp-content/uploads/2017/05/SXG323-4.png", "https://www.iseki.fr/wp-content/uploads/2017/05/SXG323-3.png"], "isekimt900022": ["https://www.iseki.fr/wp-content/uploads/2017/06/tg6407-2.png", "https://www.iseki.fr/wp-content/uploads/2017/06/TG6Hydro-3.png", "https://www.iseki.fr/wp-content/uploads/2017/06/TG6DCE.png", "https://www.iseki.fr/wp-content/uploads/2017/06/TG6DCE2.png"], "isekiau900022": ["https://www.iseki.fr/wp-content/uploads/2024/07/SXE222HE105_1.png"], "isekiro900011": ["https://www.iseki.fr/wp-content/uploads/2017/04/IMAT.png", "https://www.iseki.fr/wp-content/uploads/2017/04/IMAT2.png"], "isekiro900012": ["https://www.iseki.fr/wp-content/uploads/2017/04/IMAT.png", "https://www.iseki.fr/wp-content/uploads/2017/04/IMAT2.png"], "isekimt900001": ["https://www.iseki.fr/wp-content/uploads/2021/10/TM3187-555x400.png", "https://www.iseki.fr/wp-content/uploads/2017/03/TM.png", "https://www.iseki.fr/wp-content/uploads/2017/03/TM2.png", "https://www.iseki.fr/wp-content/uploads/2021/04/Pastille-2-1.jpg"], "isekimt900006": ["https://www.iseki.fr/wp-content/uploads/2024/07/TM3267-555x400.png", "https://www.iseki.fr/wp-content/uploads/2024/07/TM3267-eco-ok-copie-555x400.jpg"], "isekiau900003": ["https://www.iseki.fr/wp-content/uploads/2018/01/SF235-1.jpg", "https://www.iseki.fr/wp-content/uploads/2018/01/sf235-situ.jpg", "https://www.iseki.fr/wp-content/uploads/2018/01/SF235.jpg"], "isekiau900030": ["https://www.iseki.fr/wp-content/uploads/2021/12/SRA950FA2.jpg", "https://www.iseki.fr/wp-content/uploads/2021/12/SRA950.jpg", "https://www.iseki.fr/wp-content/uploads/2021/12/SRA950hauteurdecoupe.jpg"], "isekide900004": ["https://www.iseki.fr/wp-content/uploads/2025/01/RCBH53_1.png"], "isekide900005": ["https://www.iseki.fr/wp-content/uploads/2025/01/Photo-produits-site-15-555x400.png", "https://www.iseki.fr/wp-content/uploads/2025/01/RCBH70-OUV-OK-555x400.jpg", "https://www.iseki.fr/wp-content/uploads/2025/01/RCBH70-ambiance-2-OK-MOD-555x400.jpeg", "https://www.iseki.fr/wp-content/uploads/2025/01/RCBH70-2-INTER-555x400.jpg"], "isekine900009": ["https://www.iseki.fr/wp-content/uploads/2022/02/KPW900-2.png", "https://www.iseki.fr/wp-content/uploads/2022/02/KPW900-3.png", "https://www.iseki.fr/wp-content/uploads/2022/02/KPW900-4.png", "https://www.iseki.fr/wp-content/uploads/2022/02/8.9-1.png"], "isekine900004": ["https://www.iseki.fr/wp-content/uploads/2022/02/KPW-2.png", "https://www.iseki.fr/wp-content/uploads/2022/02/KPW-3.png", "https://www.iseki.fr/wp-content/uploads/2022/02/KPW-5.png", "https://www.iseki.fr/wp-content/uploads/2022/02/8.4.png"], "isekine900005": ["https://www.iseki.fr/wp-content/uploads/2017/04/KPW600HW-555x400.jpg", "https://www.iseki.fr/wp-content/uploads/2017/04/8.5.png"], "isekine900006": ["https://www.iseki.fr/wp-content/uploads/2022/02/KPW660-2.png", "https://www.iseki.fr/wp-content/uploads/2022/02/KPW660-3.png", "https://www.iseki.fr/wp-content/uploads/2022/02/KPW660-4.png", "https://www.iseki.fr/wp-content/uploads/2022/02/8.8.png"], "isekine900007": ["https://www.iseki.fr/wp-content/uploads/2022/02/KPW900-4.png", "https://www.iseki.fr/wp-content/uploads/2022/02/KPW900-3.png", "https://www.iseki.fr/wp-content/uploads/2022/02/KPW900-2.png"], "isekine900008": ["https://www.iseki.fr/wp-content/uploads/2022/02/Photo-produits-site-10-555x400.png", "https://www.iseki.fr/wp-content/uploads/2022/02/780X-3.png", "https://www.iseki.fr/wp-content/uploads/2022/02/780X-4.png", "https://www.iseki.fr/wp-content/uploads/2022/02/8.6.png"], "isekiro900002": ["https://www.iseki.fr/wp-content/uploads/2017/04/ITRC26S.jpg"], "isekiro900003": ["https://www.iseki.fr/wp-content/uploads/2017/04/ITRC26S.jpg"], "isekiro900004": ["https://www.iseki.fr/wp-content/uploads/2022/02/IBCN21S-2.png", "https://www.iseki.fr/wp-content/uploads/2022/02/IBCN21S-3.png", "https://www.iseki.fr/wp-content/uploads/2022/02/IBCN21S-4.png", "https://www.iseki.fr/wp-content/uploads/2022/02/IBCN21S-5.png"], "isekiro900005": ["https://www.iseki.fr/wp-content/uploads/2022/02/IBCN21S-2.png", "https://www.iseki.fr/wp-content/uploads/2022/02/IBCN21S-3.png", "https://www.iseki.fr/wp-content/uploads/2022/02/IBCN21S-4.png", "https://www.iseki.fr/wp-content/uploads/2022/02/IBCN21S-5.png"], "isekiro900006": ["https://www.iseki.fr/wp-content/uploads/2017/04/IBCN33W.jpg"], "isekiro900007": ["https://www.iseki.fr/wp-content/uploads/2017/04/IBCN33W.jpg"], "isekiro900008": ["https://www.iseki.fr/wp-content/uploads/2017/04/IBCN33W.jpg"], "isekiro900009": ["https://www.iseki.fr/wp-content/uploads/2017/04/IBCN33W.jpg"], "isekine900010": ["https://www.iseki.fr/wp-content/uploads/2022/09/KPWB502-2.jpg", "https://www.iseki.fr/wp-content/uploads/2022/09/8.3.jpg"], "isekine900011": ["https://www.iseki.fr/wp-content/uploads/2018/04/XV55-5.png", "https://www.iseki.fr/wp-content/uploads/2018/04/XV55-4.png", "https://www.iseki.fr/wp-content/uploads/2018/04/XV55-3.png"], "isekine900012": ["https://www.iseki.fr/wp-content/uploads/2017/06/XV55-XV55HBENBEC.jpg"], "isekine900013": ["https://www.iseki.fr/wp-content/uploads/2017/06/XV55-XV55HBENBEC.jpg", "https://www.iseki.fr/wp-content/uploads/2017/06/XV300.jpg", "https://www.iseki.fr/wp-content/uploads/2017/06/XV-situation.jpg"], "isekimt900033": ["https://www.iseki.fr/wp-content/uploads/2026/01/XG550DI-H-DET-OK-tableau-555x400.jpeg", "https://www.iseki.fr/wp-content/uploads/2026/01/XG550DI-Benbec-OK-555x400.jpeg"], "isekimt900002": ["https://www.iseki.fr/wp-content/uploads/2017/03/TM3185-web.jpg", "https://www.iseki.fr/wp-content/uploads/2017/03/TM3185-produit.jpg", "https://www.iseki.fr/wp-content/uploads/2017/03/TM3185.jpg"], "isekimt900003": ["https://www.iseki.fr/wp-content/uploads/2021/10/TM3187-555x400.png", "https://www.iseki.fr/wp-content/uploads/2017/03/TM.png", "https://www.iseki.fr/wp-content/uploads/2017/03/TM2.png", "https://www.iseki.fr/wp-content/uploads/2021/04/Pastille-2-1.jpg"], "isekimt900029": ["https://www.iseki.fr/wp-content/uploads/2017/04/XG35.png", "https://www.iseki.fr/wp-content/uploads/2017/04/XG35-1.jpg", "https://www.iseki.fr/wp-content/uploads/2017/04/XG35-2.jpg"], "isekimt900030": ["https://www.iseki.fr/wp-content/uploads/2017/04/XG35.png", "https://www.iseki.fr/wp-content/uploads/2017/04/XG35-1.jpg", "https://www.iseki.fr/wp-content/uploads/2017/04/XG35-2.jpg"], "isekimt900031": ["https://www.iseki.fr/wp-content/uploads/2026/01/XG550DI-H-DET-OK-tableau-555x400.jpeg", "https://www.iseki.fr/wp-content/uploads/2026/01/XG550DI-Benbec-OK-555x400.jpeg"], "isekimt900032": ["https://www.iseki.fr/wp-content/uploads/2026/01/XG550DI-H-DET-OK-tableau-555x400.jpeg", "https://www.iseki.fr/wp-content/uploads/2026/01/XG550DI-Benbec-OK-555x400.jpeg"]};
  function corrigerPhotos(p) {
    try {
      if (p && p.photos && p.photos.some(function (u) { return String(u).indexOf('myiseki') >= 0; })) {
        var rep = AM19_ISEKI_PHOTOS[p.id];
        var ok = p.photos.filter(function (u) { return String(u).indexOf('myiseki') < 0; });
        p.photos = rep ? rep.concat(ok) : ok;
      }
    } catch (e) {}
    return p;
  }

  function endpoint() {
    return CONFIG.url + '/rest/v1/' + CONFIG.table;
  }
  function baseHeaders() {
    return {
      'apikey': CONFIG.key,
      'Authorization': 'Bearer ' + CONFIG.key
    };
  }

  /* Récupère TOUTES les fiches partagées (pour l'admin). cb(arrayDeFiches) */
  function pullAll(cb) {
    var url = endpoint() + '?select=docjson';
    fetch(url, { headers: baseHeaders() })
      .then(function (r) { return r.ok ? r.json() : []; })
      .then(function (rows) {
        var out = (rows || []).map(function (x) { return x && x.docjson ? x.docjson : null; })
                              .filter(Boolean);
        try { cb && cb(out); } catch (e) { console.warn('AM19 pullAll cb', e); }
      })
      .catch(function (e) { console.warn('AM19 pullAll', e); try { cb && cb([]); } catch (_) {} });
  }

  /* Récupère les fiches EN LIGNE d'une famille (pour le site public). cb(arrayDeFiches) */
  function overlayFamille(famille, cb) {
    if (!famille) { try { cb && cb([]); } catch (e) {} return; }
    var url = endpoint()
            + '?select=docjson'
            + '&fam=eq.' + encodeURIComponent(famille)
            + '&stat=eq.enligne';
    fetch(url, { headers: baseHeaders() })
      .then(function (r) { return r.ok ? r.json() : []; })
      .then(function (rows) {
        var out = (rows || []).map(function (x) { return x && x.docjson ? x.docjson : null; })
                              .filter(Boolean).map(corrigerPhotos);
        try { cb && cb(out); } catch (e) { console.warn('AM19 overlay cb', e); }
      })
      .catch(function (e) { console.warn('AM19 overlayFamille', e); try { cb && cb([]); } catch (_) {} });
  }

  /* Enregistre/Met à jour UNE fiche dans la base (pour l'admin). cb(ok) */
  function upsert(prod, cb) {
    if (!prod || !prod.id) { try { cb && cb(false); } catch (e) {} return; }
    var ligne = {
      id: String(prod.id),
      fam: prod.famille || null,
      stat: prod.statut || '',
      docjson: prod,
      ts: new Date().toISOString()
    };
    var h = baseHeaders();
    h['Content-Type'] = 'application/json';
    h['Prefer'] = 'resolution=merge-duplicates';
    fetch(endpoint() + '?on_conflict=id', {
      method: 'POST',
      headers: h,
      body: JSON.stringify([ligne])
    })
      .then(function (r) { try { cb && cb(r.ok); } catch (e) {} })
      .catch(function (e) { console.warn('AM19 upsert', e); try { cb && cb(false); } catch (_) {} });
  }

  /* Enregistre plusieurs fiches d'un coup (pour une synchro complète). cb(ok) */
  function upsertMany(prods, cb) {
    var lignes = (prods || []).filter(function (p) { return p && p.id; }).map(function (p) {
      return {
        id: String(p.id),
        fam: p.famille || null,
        stat: p.statut || '',
        docjson: p,
        ts: new Date().toISOString()
      };
    });
    if (!lignes.length) { try { cb && cb(true); } catch (e) {} return; }
    var h = baseHeaders();
    h['Content-Type'] = 'application/json';
    h['Prefer'] = 'resolution=merge-duplicates';
    fetch(endpoint() + '?on_conflict=id', {
      method: 'POST',
      headers: h,
      body: JSON.stringify(lignes)
    })
      .then(function (r) { try { cb && cb(r.ok); } catch (e) {} })
      .catch(function (e) { console.warn('AM19 upsertMany', e); try { cb && cb(false); } catch (_) {} });
  }

  global.AM19_SYNC = {
    config: CONFIG,
    pullAll: pullAll,
    overlayFamille: overlayFamille,
    upsert: upsert,
    upsertMany: upsertMany
  };
})(window);

/* ============================================================
   AM19 — Branchement automatique (ajouté)
   ============================================================ */
(function (global) {
  'use strict';
  if (!global.AM19_SYNC) return;
  var S = global.AM19_SYNC;
  try {
    var _set = localStorage.setItem.bind(localStorage);
    var timer = null;
    localStorage.setItem = function (cle, val) {
      _set(cle, val);
      if (cle === 'am19_produits') {
        clearTimeout(timer);
        timer = setTimeout(function () {
          var arr = [];
          try { arr = JSON.parse(val) || []; } catch (e) {}
          if (arr.length) S.upsertMany(arr, function (ok) {
            console.log('[AM19] envoi Supabase :', ok ? 'OK' : 'echec', '(' + arr.length + ' fiches)');
          });
        }, 1200);
      }
    };
  } catch (e) { console.warn('[AM19] hook ecriture', e); }

  global.AM19_pullMerge = function (renderCb) {
    S.pullAll(function (remote) {
      if (!remote || !remote.length) { if (renderCb) try { renderCb([]); } catch (e) {} return; }
      var local = [];
      try { local = JSON.parse(localStorage.getItem('am19_produits') || '[]'); } catch (e) {}
      var parId = {};
      local.forEach(function (p) { if (p && p.id) parId[p.id] = p; });
      remote.forEach(function (r) { if (r && r.id) parId[r.id] = r; });
      var fusion = Object.keys(parId).map(function (k) { return parId[k]; });
      try { localStorage.setItem('am19_produits', JSON.stringify(fusion)); } catch (e) {}
      if (renderCb) try { renderCb(fusion); } catch (e) {}
    });
  };

  global.AM19_telechargerMAJ = function () {
    S.pullAll(function (all) {
      var enligne = (all || []).filter(function (p) { return p && p.statut === 'enligne'; });
      var contenu = '/* Mise a jour du site — ' + new Date().toLocaleString('fr-FR') +
                    ' — ' + enligne.length + ' fiches en ligne */\n' +
                    'window.AM19_ENLIGNE = ' + JSON.stringify(enligne) + ';\n';
      var blob = new Blob([contenu], { type: 'text/javascript' });
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'cat-enligne.js';
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function(){ URL.revokeObjectURL(a.href); }, 2000);
    });
  };
})(window);

/* Cartes produits compactes (toutes les familles) : caractéristiques dans « Détails »,
   référence sur l'image, énergie à côté du nom, prix et boutons plus petits. */
(function () {
  try {
    var css = '.product-card .card-specs{display:none!important;}' +
      '.product-card .card-body{padding:10px 12px!important;gap:4px!important;}' +
      '.product-card .card-ref{position:absolute;top:8px;left:8px;z-index:3;background:rgba(255,255,255,.92);color:#333!important;font-size:10.5px!important;padding:2px 7px;border-radius:8px;box-shadow:0 1px 3px rgba(0,0,0,.15);}' +
      '.product-card .card-titre-ligne{margin-bottom:0!important;}' +
      '.product-card .card-marque-inline{font-size:15px!important;}.product-card .card-nom-inline{font-size:13px!important;}' +
      '.product-card .am19-alim{font-size:10.5px;font-weight:700;color:#3a6b16;background:#eef7e4;border:1px solid #c8ecaa;border-radius:10px;padding:1px 7px;white-space:nowrap;}' +
      '.product-card .card-footer{padding-top:6px!important;gap:5px!important;}' +
      '.product-card .prix-block{margin-bottom:2px!important;}' +
      '.product-card .prix-all{font-size:19px!important;}.product-card .prix-all-lbl{font-size:8.5px!important;}' +
      '.product-card .prix-cat{font-size:11.5px!important;}' +
      '.product-card .card-actions{gap:6px!important;}' +
      '.product-card .btn-panier,.product-card .btn-details{padding:6px 10px!important;font-size:12px!important;border-radius:8px!important;}' +
      '.product-card .btn-eclate{padding:4px 8px!important;font-size:11px!important;border-radius:7px!important;margin-top:0!important;}';
    var st = document.createElement('style'); st.textContent = css;
    (document.head || document.documentElement).appendChild(st);
    var LAB = { 'Batterie': '🔋 Batterie', 'Électrique': '⚡ Électrique', 'Electrique': '⚡ Électrique', 'Thermique': '⛽ Thermique', 'Essence': '⛽ Essence', 'Diesel': '⛽ Diesel' };
    function tag(root) {
      (root.querySelectorAll ? root.querySelectorAll('.product-card') : []).forEach(function (c) {
        if (c.getAttribute('data-am19a')) return; c.setAttribute('data-am19a', '1');
        var a = c.getAttribute('data-alim') || '', t = c.querySelector('.card-titre-ligne');
        if (typeof FAMILLE_ID !== 'undefined' && FAMILLE_ID === 'robots') {
          try { var z = c.querySelector('[onclick*="ouvrirModal"]'), id = z && (z.getAttribute('onclick').match(/ouvrirModal\('([^']+)'/) || [])[1];
            var pr = id && produits.find(function (x) { return String(x.id) === id; }), sf = '';
            (pr && pr.specs || []).forEach(function (s) { if (!sf && /surface/i.test(s.k || '')) sf = s.v; });
            if (!sf && pr && pr.taille) sf = pr.taille;
            if (t && sf) { var b = document.createElement('span'); b.className = 'am19-alim'; b.textContent = '📐 ' + sf + (/m/.test(String(sf)) ? '' : ' m²'); t.appendChild(b); } } catch (e) {}
          return;
        }
        if (t && LAB[a]) { var s = document.createElement('span'); s.className = 'am19-alim'; s.textContent = LAB[a]; t.appendChild(s); }
      });
    }
    function go() {
      tag(document);
      new MutationObserver(function (m) { m.forEach(function (x) { x.addedNodes.forEach(function (n) { if (n.nodeType === 1) { if (n.classList && n.classList.contains('product-card')) tag(n.parentNode || document); else tag(n); } }); }); })
        .observe(document.body, { childList: true, subtree: true });
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
  } catch (e) {}
})();

/* Boutons « Sous-famille » (ex. Bois : Tronçonneuses / Taille-haies) */
(function () {
  var TH = /taille[- ]?haie|hedge|[ée]lagueuse|perche|\bH[SLE][A-Z]{0,2}\s?-?\d|\bHT[AX]?\s?\d|\bHC[ASR]?\s?-?\d|\bSHC|\bHCS|\bPPT|\bPAS\b|\bLHT|\bHT\s?\d/i;
  function estTH(p) { return TH.test((p.nom || '') + ' ' + (p.sousCat || '') + ' ' + ((p.description || '').slice(0, 160))); }
  window.AM19_SF = 'all';
  if (typeof window.sousFam !== 'function') {
    window.sousFam = function (k, btn) {
      document.querySelectorAll('.sf-btn').forEach(function (b) { b.classList.remove('active'); });
      if (btn) btn.classList.add('active');
      window.AM19_SF = k;
      if (typeof appliquerFiltres === 'function') appliquerFiltres();
    };
  }
  /* Nom compréhensible (type de machine devant un simple code) + jamais « Iseki » sur les EGO */
  var FAM = { tondeuses: 'Tondeuse', autoportes: 'Tondeuse autoportée', robots: 'Robot tondeuse', debroussailleuses: 'Débroussailleuse',
    souffleurs: 'Souffleur', 'micro-tracteurs': 'Micro-tracteur', motoculteurs: 'Motoculteur', pulverisateur: 'Pulvérisateur', quads: 'Quad', remorques: 'Remorque', secateurs: 'Sécateur' };
  function typeDe(p) {
    var t = '', n = String(p.nom || '').trim();
    if (/^(BA|BAX|HC)\s?\d/i.test(n)) return 'Batterie';
    if (/^CH[A-Z]{0,2}\s?\d/i.test(n)) return 'Chargeur';
    if (/^(LBP|AR\s?\d|AP\s?\d|AK\s?\d)/i.test(n)) return 'Batterie';
    if (/^AL\s?\d/i.test(n) || (/^LC\s?\d/i.test(n) && /stihl/i.test(p.marque || ''))) return 'Chargeur';
    if (/^(BH|BHX|ADB|ABH|AFH)\s?\d/i.test(n)) return 'Harnais';
    (p.specs || []).forEach(function (s) { if (!t && /^type$/i.test((s.k || '').trim()) && s.v) t = String(s.v).trim(); });
    if (t) return t.charAt(0).toUpperCase() + t.slice(1);
    if (p.famille === 'tronconneuses') return estTH(p) ? 'Taille-haie' : 'Tronçonneuse';
    return FAM[p.famille] || '';
  }
  var AUTRES_ECL = {"ego-zt5201el": "pieces-ego-zt5201e-l.html", "ego-tr4201e": "pieces-ego-tr4201e.html", "ego-bba2100": "pieces-ego-bba2100.html", "ego-bc1500e": "pieces-ego-bc1500e.html", "ego-bc3800e": "pieces-ego-bc3800e.html", "ego-bca1200e": "pieces-ego-bca1200e.html", "ego-bcx3800": "pieces-ego-bcx3800e.html", "ego-bcx3800e": "pieces-ego-bcx3800e.html", "ego-cta9500e": "pieces-ego-cta9500e.html", "ego-fn1800e": "pieces-ego-fn1800e.html", "ego-osa1000": "pieces-ego-osa1000.html", "ego-ppx1000": "pieces-ego-ppx1000.html", "ego-rta2300": "pieces-ego-rta2300-rtx2300.html", "ego-st1210e": "pieces-ego-st1210e.html", "ego-st1300e": "pieces-ego-st1300e.html", "ego-st1500e": "pieces-ego-st1500e.html", "ego-st1510e": "pieces-ego-st1510e-f.html", "ego-st1530e": "pieces-ego-st1530e.html", "ego-st1610e": "pieces-ego-st1610e-t.html", "ego-sta1500e": "pieces-ego-sta1500e.html", "ego-zt420": "pieces-ego-zt4201e.html", "echo-bcls520es": "eclate-echo-bcls-520es-38-38000001.html", "echo-dsrm310": "eclate-echo-dsrm-310-35-00000001.html", "echo-gt222es": "eclate-echo-gt-222es-37-37000001-37011942.html", "echo-rm520es": "eclate-echo-rm-520es-33-33001001.html", "echo-srm222esl": "eclate-echo-srm-222es-l-37-37000001.html", "echo-srm222esu": "eclate-echo-srm-222es-u-37-37000001.html", "echo-srm420esu": "eclate-echo-srm-420es-u-37-37000001.html", "echo-srm520esu": "eclate-echo-srm-520es-u-37-37000001.html", "echo-ppf236es": "eclate-echo-ppf-236es-37-37000001.html", "echo-ppt236es": "eclate-echo-ppt-236es-37-37000001.html", "echo-ppt2620es": "eclate-echo-ppt-2620es-37-37001001.html", "echo-ppt2620hes": "eclate-echo-ppt-2620hes-37-37001001.html", "echo-dhc310": "eclate-echo-dhc-310-35-00000001.html", "echo-hc2020": "eclate-echo-hc-2020-30-30000001.html", "echo-hc2020r": "eclate-echo-hc-2020r-38-38000001.html", "echo-hc2320": "eclate-echo-hc-2320-38-38000001.html", "echo-hc2810esr": "eclate-echo-hc-2810esr-37-37001001.html", "echo-hca236eslw": "eclate-echo-hca-236es-lw-37-37001001.html", "echo-hca2620eshd": "eclate-echo-hca-2620es-hd-37-37001001.html", "echo-hcas236eslw": "eclate-echo-hcas-236es-lw-37-37101001.html", "echo-hcas2620eshd": "eclate-echo-hcas-2620es-hd-37-37001001.html", "echo-hcr165es": "eclate-echo-hcr-165es-37-37001001.html", "echo-hcr185es": "eclate-echo-hcr-185es-37-37001001.html", "echo-hcs2810es": "eclate-echo-hcs-2810es-37-37001001.html", "echo-hcs3210es": "eclate-echo-hcs-3210es-37-37000001.html", "echo-hcs3810es": "eclate-echo-hcs-3810es-37-37001001.html", "echo-dpas2600": "eclate-echo-dpas-2600-35-35000001.html", "echo-dpas300": "eclate-echo-dpas-300-35-35001001.html", "echo-pas2620es": "eclate-echo-pas-2620es-37-37001001.html", "echo-mb5810": "eclate-echo-mb-5810-12-38-38000001.html", "echo-csg7410es": "eclate-echo-csg-7410es-12-38-38000001.html", "ego-bcx4500": "pieces-ego-bcx4500.html", "ego-rtx2300": "pieces-ego-rta2300-rtx2300.html", "ego-stx3800": "pieces-ego-stx3800e.html", "ego-stx4200": "pieces-ego-stx4200.html", "ego-stx4500": "pieces-ego-stx4500.html", "ego-ph1420e": "pieces-ego-ph1420e.html", "ego-phx1600": "pieces-ego-phx1600.html", "ego-sta1600": "pieces-ego-sta1600e.html", "ego-sta1700": "pieces-ego-sta1700.html", "ego-da1400": "pieces-ego-da1400.html", "ego-ps1000e": "pieces-ego-ps1000e.html", "ego-ht2000e": "pieces-ego-ht2000e.html", "ego-ht5110e": "pieces-ego-ht5110e.html", "ego-ht6510e": "pieces-ego-ht6510e.html", "ego-htx5300p": "pieces-ego-htx5300-pa.html", "ego-htx5300pa": "pieces-ego-htx5300-pa.html", "ego-htx7500s": "pieces-ego-htx7500s.html", "ego-rmr1500e": "pieces-ego-rmr1500e.html", "ego-rmr3000e": "pieces-ego-rmr3000e.html", "ego-rmr6000e": "pieces-ego-rmr6000e.html", "ego-rm2000e": "pieces-ego-rm2000e.html", "ego-bax1300": "pieces-ego-bax1300.html", "ego-lb4800e": "pieces-ego-lb4800e.html", "ego-lb5300e": "pieces-ego-lb5300e.html", "ego-lb5300e2": "pieces-ego-lb5300e.html", "ego-lb5750e": "pieces-ego-lb5600e-lb5750e.html", "ego-lb6000e": "pieces-ego-lb6000e.html", "ego-lbx6000": "pieces-ego-lbx6000e.html", "echo-dpb310": "eclate-echo-dpb-310-35-00000001.html", "echo-es250es": "eclate-echo-es-250es-37-37000001.html", "echo-es255es": "eclate-echo-es-255es-37-37017624.html", "echo-pb2520": "eclate-echo-pb-2520-30-30001001.html", "echo-pb255es": "eclate-echo-pb-255es-37-37006802.html", "echo-pb2620": "eclate-echo-pb-2620-38-38000001.html", "echo-pb580": "eclate-echo-pb-580-37-37000001.html", "echo-pb760ln": "eclate-echo-pb-760ln-37-37000001.html", "echo-pb770": "eclate-echo-pb-770-37.html", "echo-pb8010": "eclate-echo-pb-8010-21-21000001.html", "ego-lb5800e": "pieces-ego-lb5800e.html", "ego-lb6150e": "pieces-ego-lb6150e.html", "ego-lb6700e": "pieces-ego-lb6700e.html", "ego-lb7650e": "pieces-ego-lb7650e.html", "ego-lbp8000e": "pieces-ego-lbp8000e.html", "ego-lbpx8000": "pieces-ego-lbpx8000.html", "ego-lbpx1100": "pieces-ego-lbpx1100.html", "ego-lbx1000": "pieces-ego-lbx1000e.html", "ego-lv5000e": "pieces-ego-lv5000e.html", "ego-lm1903esp": "pieces-ego-lm1903e-sp.html", "ego-lm2001e": "pieces-ego-lm2001e.html", "ego-lm2011e": "pieces-ego-lm2011e.html", "ego-lm2024e": "pieces-ego-lm2020e-sp-lm2024e-sp.html", "ego-lm2102esp": "pieces-ego-lm2102e-sp.html", "ego-lm2122esp": "pieces-ego-lm2122e-sp.html", "ego-lm2135esp": "pieces-ego-lm2135e-sp.html", "ego-lm2021esp": "pieces-ego-lm2021e-sp.html", "ego-lmx5300sp": "pieces-ego-lmx5300-sp.html", "ego-lmx7600sp": "pieces-ego-lmx7600-sp.html", "ego-cht2001e": "pieces-ego-cht2001e.html", "ego-cs1400e": "pieces-ego-cs1400e.html", "ego-cs1610e": "pieces-ego-cs1610e.html", "ego-cs1800e": "pieces-ego-cs1800e.html", "ego-csx3000": "pieces-ego-csx3000.html", "ego-ht2400e": "pieces-ego-ht2400e.html", "ego-ht2410e": "pieces-ego-ht2410e.html", "ego-ht2600e": "pieces-ego-ht2600e.html", "ego-ht5100e": "pieces-ego-ht5100e.html", "ego-ht6500e": "pieces-ego-ht6500e.html", "ego-hta2000e": "pieces-ego-hta2000e.html", "ego-htx6500e": "pieces-ego-htx6500e.html", "ego-htx7500": "pieces-ego-htx7500e.html", "echo-cs2511wes": "eclate-echo-cs-2511wes-20-20000001.html", "echo-cs281wes": "eclate-echo-cs-281wes-37-37000001.html", "echo-cs310es": "eclate-echo-cs-310es-20.html", "echo-cs3510ac": "eclate-echo-cs-3510ac-38-38000001.html", "echo-cs3510es": "eclate-echo-cs-3510es-38-38000001.html", "echo-cs352ac": "eclate-echo-cs-352ac-38-38000001.html", "echo-cs352es": "eclate-echo-cs-352es-30-30000001-30015000.html", "echo-cs4310sx": "eclate-echo-cs-4310sx-38-38000001.html", "echo-cs501sx": "eclate-echo-cs-501sx-20-20000001.html", "echo-cs590": "eclate-echo-cs-590-24-24000001.html", "echo-cs621sx": "eclate-echo-cs-621sx-38-38000001.html", "echo-cs7310sx": "eclate-echo-cs-7310sx-38-38000001.html", "echo-dcs310": "eclate-echo-dcs-310-35-00000001.html", "echo-dcs3500": "eclate-echo-dcs-3500-35-00000001.html", "echo-cs2511tes": "eclate-echo-cs-2511tes-20c-37-37001001.html", "echo-cs280t": "eclate-echo-cs-280t-37-37000001.html", "echo-cs280tes": "eclate-echo-cs-280tes-37-37000001-37001860.html", "echo-cs303t": "eclate-echo-cs-303t-26-c31826000001.html", "echo-cs362tes": "eclate-echo-cs-362tes-38-38000001.html", "echo-dcs2500t": "eclate-echo-dcs-2500t-35-35000001.html", "ego-cs1200e": "pieces-ego-cs1200e.html", "ego-cs1810e": "pieces-ego-cs1810e.html", "ego-cs2000e": "pieces-ego-cs2000e.html", "ego-csx5000": "pieces-ego-csx5000.html", "ego-ph1400e": "pieces-ego-ph1400e.html", "ego-psa1000e": "pieces-ego-psa1000e.html", "ego-psx2500ptx5100": "pieces-ego-psx2500.html", "cc-19a70040100": "pieces-cubcadet-xz3-122-17bidghb603-2017.html", "cc-bacderamassagepourminiriderlr1ms76lr2ns7619a30014oem": "pieces-cubcadet-lr1-ms76-13a726jd603-2020.html", "ego-snt2120eap": "pieces-ego-snt2120e-ap.html", "ego-fn1000e": "pieces-ego-fn1000e.html", "ego-lt0300e": "pieces-ego-lt0300e.html", "ego-bsp3500e": "pieces-ego-bsp3500e.html", "ego-wdv0300e": "pieces-ego-wdv0300e.html", "ego-wdv0900e": "pieces-ego-wdv0900e.html", "ego-if1600e": "pieces-ego-if1600e.html", "ego-tr3801eb": "pieces-ego.html", "ego-ea0800e": "pieces-ego.html", "ego-lp8000e": "pieces-ego.html", "ego-snt2400": "pieces-ego.html", "ego-ssa1200e": "pieces-ego.html", "ego-st1400est": "pieces-ego.html", "ego-zt420volant": "pieces-ego.html", "echo-dsrm2400l": "eclates-echo.html", "echo-dsrm2400u": "eclates-echo.html", "echo-dsrm2600l": "eclate-echo-dsrm-2600-l-35-35000001.html", "echo-dsrm2600u": "eclate-echo-dsrm-2600-l-35-35000001.html", "echo-dsrm3500l": "eclates-echo.html", "echo-dsrm3500u": "eclates-echo.html", "echo-dtt2100": "eclates-echo.html", "echo-rm3020t": "eclate-echo-srm-3020tes-l.html", "echo-srm237l": "eclate-echo-srm-237-l-38-38000001.html", "echo-srm237u": "eclate-echo-srm-237-l-38-38000001.html", "echo-srm237tesl": "eclate-echo-srm-237tes-l-38-38000001.html", "echo-srm237tesu": "eclate-echo-srm-237tes-l-38-38000001.html", "echo-srm2620tesl": "eclate-echo-srm-2620tes-l-37-37000001.html", "echo-srm2620tesu": "eclate-echo-srm-2620tes-l-37-37000001.html", "echo-srm2621tesl": "eclate-echo-srm-2621tes-l-38-38000001.html", "echo-srm2621tesu": "eclate-echo-srm-2621tes-l-38-38000001.html", "echo-srm267u": "eclate-echo-srm-267-l-38-38000001.html", "echo-srm301tesu": "eclate-echo-srm-301tes-l-38-38000001.html", "echo-srm3021tesl": "eclate-echo-srm-3021tes-l-38-38000001.html", "echo-srm3021tesu": "eclate-echo-srm-3021tes-l-38-38000001.html", "echo-srm3611tu": "eclate-echo-srm-3611t-l-38-38000001.html", "echo-srm3611tl": "eclate-echo-srm-3611t-l-38-38000001.html", "echo-srm420eslwu": "eclate-echo-srm-420es-lw-37-37001001.html", "echo-dppf310": "eclates-echo.html", "echo-dppt2600lw": "eclates-echo.html", "echo-ppaahhd": "eclates-echo.html", "echo-dhc2200r": "eclates-echo.html", "echo-dhc2800r": "eclates-echo.html", "echo-dhca2600hd": "eclates-echo.html", "echo-dhca310": "eclates-echo.html", "echo-dhcas2600hd": "eclates-echo.html", "echo-dhcs2800": "eclates-echo.html", "echo-dpashca": "eclates-echo.html", "echo-dpaspp": "eclates-echo.html", "echo-dpastrim": "eclates-echo.html", "echo-mta3xt": "eclates-echo.html", "echo-mtaahhd": "eclates-echo.html", "echo-mtaahshd": "eclates-echo.html", "echo-mtadah": "eclates-echo.html", "echo-mtadpp": "eclates-echo.html", "echo-mtadtb": "eclates-echo.html", "echo-mtalee": "eclates-echo.html", "echo-mtapb": "eclates-echo.html", "echo-mtappe": "eclates-echo.html", "ego-ppsx2500": "pieces-ego.html", "ego-ppcx1000": "pieces-ego.html", "ego-ep1000": "pieces-ego.html", "ego-rm4000e": "eclate-ego-rm4000e-ego.html", "ego-ba1120e": "pieces-ego.html", "ego-ba1400t": "pieces-ego.html", "ego-ba2240e": "pieces-ego.html", "ego-ba2240t": "pieces-ego.html", "ego-ba2800e": "pieces-ego.html", "ego-ba2800t": "pieces-ego.html", "ego-ba3360e": "pieces-ego.html", "ego-ba4200e": "pieces-ego.html", "ego-ba4200t": "pieces-ego.html", "ego-ba5600t": "pieces-ego.html", "ego-bh1000adb1000": "pieces-ego.html", "ego-bhx1001": "pieces-ego.html", "echo-dpb2500": "eclates-echo.html", "echo-dpb2600": "eclates-echo.html", "echo-pb5810t": "eclates-echo.html", "echo-pb7910t": "eclates-echo.html", "echo-pb9010t": "eclates-echo.html", "ego-lm1702esp": "pieces-ego.html", "ego-lm2012esp": "pieces-ego.html", "ego-lm2024esp": "pieces-ego.html", "cc-lm1ar46": "pieces-cubcadet.html", "cc-lm1cr53": "pieces-cubcadet.html", "cc-lm2dr46es": "pieces-cubcadet.html", "cc-lm2dr46s": "pieces-cubcadet.html", "cc-lm3cr53s": "pieces-cubcadet.html", "cc-lm3dr53es": "pieces-cubcadet.html", "echo-dlm31035p": "eclate-echo-dlm-310-35p-35-00000001.html", "echo-dlm31046p": "eclate-echo-dlm-310-35p-35-00000001.html", "echo-dlm31046sp": "eclate-echo-dlm-310-35p-35-00000001.html", "echo-dlm5100sp": "eclates-echo.html", "ego-lm1701e": "pieces-ego.html", "ego-lm1710e": "pieces-ego.html", "ego-lm1710esp": "pieces-ego.html", "ego-lm1910e": "pieces-ego.html", "ego-lm1910esp": "pieces-ego.html", "ego-lm2236esp": "pieces-ego.html", "ego-ch2100echargeurstandard": "pieces-ego.html", "ego-ch5500e": "pieces-ego.html", "ego-chx5500echargeurprofessionnel": "pieces-ego.html", "ego-cs1600e": "pieces-ego.html", "ego-hta2000s": "pieces-ego.html", "echo-cs3410": "eclates-echo.html", "echo-dcs2500": "eclate-echo-dcs-2500t-35-35000001.html", "echo-dhs3006": "eclates-echo.html", "echo-cs2511tesc": "eclate-echo-cs-2511tes-20c-37-37001001.html", "echo-cs280tesc": "eclate-echo-cs-280tes-37-37000001-37001860.html", "echo-dcs3500t": "eclate-echo-dcs-3500-35-00000001.html", "echo-dcs3000t": "eclates-echo.html", "ego-cs1410e": "pieces-ego.html", "ego-ep7501e": "pieces-ego.html", "ego-pad1500e": "pieces-ego.html", "ego-pad5000e": "pieces-ego.html", "ego-hpw1800e": "pieces-ego.html", "ego-hpw2000e": "pieces-ego.html", "ego-sk1800e": "eclate-ego-sk1800e-ego.html", "ego-pha7400e": "eclate-ego-pha7400e-ego.html", "ego-lt1000e": "eclate-ego-lt1000e-ego.html", "ego-lt1000e2": "eclate-ego-lt1000e-ego.html", "ego-bhx1000": "eclate-ego-bhx1000-ego.html", "ego-abh3000": "eclate-ego-abh3000-ego.html", "hg967330101": "eclate-husqvarna-t300rh.html", "hg967100901": "eclate-husqvarna-tf-225.html", "hg967101101": "eclate-husqvarna-tf-335.html", "hg970652701": "eclate-husqvarna-tf-335.html", "hg970652801": "eclate-husqvarna-tr-348.html", "hg970652601": "eclate-husqvarna-tf-325.html", "hg967673312": "eclate-husqvarna-automower-440.html", "hg967974012": "eclate-husqvarna-automower-305.html", "hg970526812": "eclate-husqvarna-automower-315-mark-ii.html", "hg970526840": "eclate-husqvarna-automower-315-mark-ii.html", "hg970568512": "eclate-husqvarna-automower-aspire-r4.html", "hg970568540": "eclate-husqvarna-automower-aspire-r4.html", "hg970819812": "eclate-husqvarna-automower-320-nera.html", "hg967976101": "eclate-husqvarna-120ib.html", "hg967976102": "eclate-husqvarna-120ib.html", "hg970649801": "eclate-husqvarna-120ibv.html", "hg970649803": "eclate-husqvarna-120ibv.html", "hg970656101": "eclate-husqvarna-530ib.html", "hg967915503": "eclate-husqvarna-525ib-mark-ii.html", "iseki-sxe218he105": "eclate-iseki-sxe218he105.html", "stihl-fs38": "eclate-stihl-fs-38-2-mix.html", "mtferrariastral65": "eclate-ferrari-gamma-mc.html", "mtferraricobram60": "eclate-ferrari-gamma-mc.html", "mtferraricromo35": "eclate-ferrari-gamma-mc.html", "mtferraridraco85": "eclate-ferrari-gamma-mc.html", "mtferrarieastral": "eclate-ferrari-gamma-mc.html", "mtferrarifraise": "eclate-ferrari-gamma-mc.html", "mtferrarimizar70": "eclate-ferrari-gamma-mc.html", "mtferrariraptor35": "eclate-ferrari-gamma-mc.html", "mtferrariskyjumpk90": "eclate-ferrari-gamma-mc.html", "mtferraristellar85": "eclate-ferrari-gamma-mc.html", "mtferrarithor85": "eclate-ferrari-gamma-mc.html", "mtferrarithork90": "eclate-ferrari-gamma-mc.html", "mtferrarivega85": "eclate-ferrari-gamma-mc.html", "iseki-swe4200b4": "eclate-iseki-swe4200b4.html", "iseki-swe42csi4l": "eclate-iseki-swe4200b4.html", "echo-dps350": "eclate-echo-dps-350.html"};
  var EGO_PX = {"ego-lm1702esp": 729.0, "ego-lm1903esp": 829.0, "ego-lm2135esp": 1120.0, "ego-ch5500e": 109.0, "ego-cs1400e": 259.0, "ego-cs1800e": 339.0, "ego-csx3000": 399.0, "ego-ht5100e": 299.0, "ego-ht6500e": 319.0, "ego-hta2000e": 249.0, "ego-hta2000s": 229.0, "ego-htx6500e": 419.0, "ego-htx7500": 469.0, "ego-bba2100": 279.0, "ego-bc3800e": 399.0, "ego-bca1200e": 119.0, "ego-bcx3800": 469.0, "ego-bcx3800e": 469.0, "ego-cta9500e": 229.0, "ego-ea0800e": 149.0, "ego-fn1800e": 589.0, "ego-osa1000": 369.0, "ego-ppx1000": 429.0, "ego-rta2300": 299.0, "ego-ssa1200e": 249.0, "ego-st1400est": 239.0, "ego-st1510e": 279.0, "ego-st1530e": 339.0, "ego-sta1500e": 119.0, "ego-ba1400t": 139.0, "ego-ba2240t": 224.0, "ego-ba2800t": 279.0, "ego-ba4200t": 419.0, "ego-ba5600t": 559.0, "ego-lb5300e": 199.0, "ego-lb5300e2": 199.0, "ego-lb6000e": 329.0, "ego-lbx6000": 419.0, "ego-ep7501e": 119.0, "ego-pad1500e": 119.0, "ego-pad5000e": 209.0, "ego-ph1400e": 269.0, "ego-psa1000e": 169.0, "ego-lt1000e": 289.0, "ego-bsp3500e": 399.0, "ego-ch2100echargeurstandard": 69.0, "ego-chx5500echargeurprofessionnel": 159.0, "ego-cs1610e": 299.0, "ego-ht2410e": 239.0, "ego-cht2001e": 99.0, "ego-lmx7600sp": 1999.0, "ego-if1600e": 169.0};
  var STD_ECL = {"hg967330101": "eclate-husqvarna-t300rh.html", "hg967100901": "eclate-husqvarna-tf-225.html", "hg967101101": "eclate-husqvarna-tf-335.html", "hg970652701": "eclate-husqvarna-tf-335.html", "hg970448601": "eclate-husqvarna-tr-348.html", "hg970652801": "eclate-husqvarna-tr-348.html", "hg970652601": "eclate-husqvarna-tf-325.html", "hg967673312": "eclate-husqvarna-automower-440.html", "hg967974012": "eclate-husqvarna-automower-305.html", "hg970471712": "eclate-husqvarna-automower-415x.html", "hg970526812": "eclate-husqvarna-automower-315-mark-ii.html", "hg970526840": "eclate-husqvarna-automower-315-mark-ii.html", "hg970568512": "eclate-husqvarna-automower-aspire-r4.html", "hg970568540": "eclate-husqvarna-automower-aspire-r4.html", "hg970651712": "eclate-husqvarna-automower-535-awd.html", "hg970745512": "eclate-husqvarna-automower-535-awd-epos.html", "hg970730412": "eclate-husqvarna-automower-560-epos.html", "hg970803812": "eclate-husqvarna-automower-580-epos.html", "hg970730512": "eclate-husqvarna-automower-580l-epos.html", "hg970730312": "eclate-husqvarna-automower-540-epos.html", "hg970819812": "eclate-husqvarna-automower-320-nera.html", "hg970656712": "eclate-husqvarna-automower-550-epos.html", "hg970656312": "eclate-husqvarna-automower-520.html", "hg970656512": "eclate-husqvarna-automower-550.html", "hg970717812": "eclate-husqvarna-automower-520-epos.html", "hg967976101": "eclate-husqvarna-120ib.html", "hg967976102": "eclate-husqvarna-120ib.html", "hg970649801": "eclate-husqvarna-120ibv.html", "hg970649803": "eclate-husqvarna-120ibv.html", "hg970656101": "eclate-husqvarna-530ib.html", "hg967915503": "eclate-husqvarna-525ib-mark-ii.html", "ego-zt5201el": "eclate-ego-zt5201e-l-ego.html", "ego-fn1800e": "eclate-ego-fn1800e-ego.html", "ego-osa1000": "eclate-ego-osa1000-ego.html", "ego-bcx4500": "eclate-ego-bcx4500-ego.html", "ego-stx4500": "eclate-ego-stx4500-ego.html", "ego-ph1420e": "eclate-ego-ph1420e-ego.html", "ego-phx1600": "eclate-ego-phx1600-ego.html", "ego-sta1700": "eclate-ego-sta1700-ego.html", "ego-da1400": "eclate-ego-da1400-ego.html", "ego-htx5300pa": "eclate-ego-htx5300-pa-ego.html", "ego-rm2000e": "eclate-ego-rm2000e-ego.html", "ego-rm4000e": "eclate-ego-rm4000e-ego.html", "ego-lb6150e": "eclate-ego-lb6150e-ego.html", "ego-lb6700e": "eclate-ego-lb6700e-ego.html", "ego-lbp8000e": "eclate-ego-lbp8000e-ego.html", "ego-lbpx8000": "eclate-ego-lbpx8000-ego.html", "ego-lbpx1100": "eclate-ego-lbpx1100-ego.html", "ego-ht2600e": "eclate-ego-ht2600e-ego.html", "ego-cs1200e": "eclate-ego-cs1200e-ego.html", "ego-cs2000e": "eclate-ego-cs2000e-ego.html", "ego-csx5000": "eclate-ego-csx5000-ego.html", "ego-lt1000e": "eclate-ego-lt1000e-ego.html", "ego-lt1000e2": "eclate-ego-lt1000e-ego.html", "ego-fn1000e": "eclate-ego-fn1000e-ego.html", "ego-sk1800e": "eclate-ego-sk1800e-ego.html", "ego-bsp3500e": "eclate-ego-bsp3500e-ego.html", "ego-wdv0900e": "eclate-ego-wdv0900e-ego.html", "ego-pha7400e": "eclate-ego-pha7400e-ego.html", "ego-bhx1000": "eclate-ego-bhx1000-ego.html", "ego-abh3000": "eclate-ego-abh3000-ego.html"};
  var TXT_STD = {"pieces-ego-bcx4500.html": "eclate-ego-bcx4500-ego.html", "pieces-ego-cs1200e.html": "eclate-ego-cs1200e-ego.html", "pieces-ego-bsp3500e.html": "eclate-ego-bsp3500e-ego.html", "pieces-ego-cs2000e.html": "eclate-ego-cs2000e-ego.html", "pieces-ego-csx5000.html": "eclate-ego-csx5000-ego.html", "pieces-ego-da1400.html": "eclate-ego-da1400-ego.html", "pieces-ego-fn1000e.html": "eclate-ego-fn1000e-ego.html", "pieces-ego-fn1800e.html": "eclate-ego-fn1800e-ego.html", "pieces-ego-ht2600e.html": "eclate-ego-ht2600e-ego.html", "pieces-ego-htx5300-pa.html": "eclate-ego-htx5300-pa-ego.html", "pieces-ego-lb6150e.html": "eclate-ego-lb6150e-ego.html", "pieces-ego-lb6700e.html": "eclate-ego-lb6700e-ego.html", "pieces-ego-lbpx8000.html": "eclate-ego-lbpx8000-ego.html", "pieces-ego-lbp8000e.html": "eclate-ego-lbp8000e-ego.html", "pieces-ego-lbpx1100.html": "eclate-ego-lbpx1100-ego.html", "pieces-ego-lbx1000e.html": "eclate-ego-lbx1000e-ego.html", "pieces-ego-lmx5300-sp.html": "eclate-ego-lmx5300-sp-ego.html", "pieces-ego-osa1000.html": "eclate-ego-osa1000-ego.html", "pieces-ego-phx1600.html": "eclate-ego-phx1600-ego.html", "pieces-ego-ph1420e.html": "eclate-ego-ph1420e-ego.html", "pieces-ego-rm2000e.html": "eclate-ego-rm2000e-ego.html", "pieces-ego-sta1600e.html": "eclate-ego-sta1600e-ego.html", "pieces-ego-st1610e-t.html": "eclate-ego-st1610e-t-ego.html", "pieces-ego-stx3800e.html": "eclate-ego-stx3800e-ego.html", "pieces-ego-stx4500.html": "eclate-ego-stx4500-ego.html", "pieces-ego-sta1700.html": "eclate-ego-sta1700-ego.html", "pieces-ego-wdv0900e.html": "eclate-ego-wdv0900e-ego.html", "pieces-ego-zt5201e-l.html": "eclate-ego-zt5201e-l-ego.html", "pieces-iseki-ibcn26s.html": "eclate-iseki-ibcn26s.html", "pieces-iseki-ibcn33w.html": "eclate-iseki-ibcn33w.html", "pieces-iseki-ibcn26w.html": "eclate-iseki-ibcn26w.html", "pieces-iseki-ibcn48w.html": "eclate-iseki-ibcn48w.html", "pieces-iseki-ikbc48s.html": "eclate-iseki-ikbc48s.html", "pieces-iseki-itrc21s.html": "eclate-iseki-itrc21s.html", "pieces-iseki-kpw360.html": "eclate-iseki-kpw360.html", "pieces-iseki-kcr703.html": "eclate-iseki-kcr703.html", "pieces-iseki-kpw600.html": "eclate-iseki-kpw600.html", "pieces-iseki-kpw600hw.html": "eclate-iseki-kpw600hw.html", "pieces-iseki-kpw780pro.html": "eclate-iseki-kpw780pro.html", "pieces-iseki-mb1925l.html": "eclate-iseki-mb1925l.html", "pieces-iseki-kpwb502.html": "eclate-iseki-kpwb502.html", "pieces-iseki-kpw900hw.html": "eclate-iseki-kpw900hw.html", "pieces-iseki-mb260h.html": "eclate-iseki-mb260h.html", "pieces-iseki-mb605l.html": "eclate-iseki-mb605l.html", "pieces-iseki-swe4181b3.html": "eclate-iseki-swe4181b3.html", "pieces-iseki-sf437-sf452-sf1300h.html": "eclate-iseki-sf437-sf452-sf1300h.html", "pieces-iseki-swe4180b3.html": "eclate-iseki-swe4180b3.html", "pieces-iseki-sxg324-sxg327.html": "eclate-iseki-sxg324-sxg327.html", "pieces-iseki-sxg15.html": "eclate-iseki-sxg15.html", "pieces-iseki-tle3410.html": "eclate-iseki-tle3410.html", "pieces-iseki-txgs24.html": "eclate-iseki-txgs24.html", "pieces-iseki-tm4230-tm4270.html": "eclate-iseki-tm4230-tm4270.html", "pieces-iseki-tm3217-tm3247-tm3267.html": "eclate-iseki-tm3217-tm3247-tm3267.html", "pieces-iseki-ibcf48w.html": "eclate-iseki-ibcf48w-std.html", "pieces-iseki-imat21s.html": "eclate-iseki-imat21s-std.html", "pieces-iseki-sle122h110.html": "eclate-iseki-sle122h110-std.html", "pieces-iseki-sra600.html": "eclate-iseki-sra600-std.html", "pieces-iseki-sra800.html": "eclate-iseki-sra800-std.html", "pieces-iseki-sra950fa-sra950a.html": "eclate-iseki-sra950fa-sra950a-std.html", "pieces-iseki-swe5211vsb4.html": "eclate-iseki-swe5211vsb4-std.html", "pieces-iseki-sxe224he125.html": "eclate-iseki-sxe224he125-std.html", "pieces-iseki-sz152.html": "eclate-iseki-sz152-std.html"};
  var EGO_ECL = {"ego-tr4201e": "eclate-ego-tr4201e.html", "ego-lm1903esp": "eclate-ego-lm1903e-sp.html", "ego-lm2001e": "eclate-ego-lm2001e.html", "ego-lm2011e": "eclate-ego-lm2011e.html", "ego-lm2102esp": "eclate-ego-lm2102e-sp.html", "ego-lm2122esp": "eclate-ego-lm2122e-sp.html", "ego-lm2135esp": "eclate-ego-lm2135e-sp.html", "ego-lm2021esp": "eclate-ego-lm2021e-sp.html", "ego-lmx7600sp": "eclate-ego-lmx7600-sp.html", "ego-cht2001e": "eclate-ego-cht2001e.html", "ego-cs1400e": "eclate-ego-cs1400e.html", "ego-cs1610e": "eclate-ego-cs1610e.html", "ego-cs1800e": "eclate-ego-cs1800e.html", "ego-csx3000": "eclate-ego-csx3000.html", "ego-ht2400e": "eclate-ego-ht2400e.html", "ego-ht2410e": "eclate-ego-ht2410e.html", "ego-ht5100e": "eclate-ego-ht5100e.html", "ego-ht6500e": "eclate-ego-ht6500e.html", "ego-hta2000e": "eclate-ego-hta2000e.html", "ego-htx6500e": "eclate-ego-htx6500e.html", "ego-cs1810e": "eclate-ego-cs1810e.html", "ego-bba2100": "eclate-ego-bba2100.html", "ego-bc1500e": "eclate-ego-bc1500e.html", "ego-bc3800e": "eclate-ego-bc3800e.html", "ego-bca1200e": "eclate-ego-bca1200e.html", "ego-bcx3800e": "eclate-ego-bcx3800e.html", "ego-cta9500e": "eclate-ego-cta9500e.html", "ego-ea0800e": "eclate-ego-ea0800.html", "ego-ppx1000": "eclate-ego-ppx1000.html", "ego-ssa1200e": "eclate-ego-ssa1200.html", "ego-st1210e": "eclate-ego-st1210e.html", "ego-st1300e": "eclate-ego-st1300e.html", "ego-st1400est": "eclate-ego-st1400e.html", "ego-st1500e": "eclate-ego-st1500e.html", "ego-st1530e": "eclate-ego-st1530e.html", "ego-sta1500e": "eclate-ego-sta1500e.html", "ego-stx4200": "eclate-ego-stx4200.html", "ego-ppsx2500": "eclate-ego-psx2500.html", "ego-ps1000e": "eclate-ego-ps1000e.html", "ego-ht2000e": "eclate-ego-ht2000e.html", "ego-ht5110e": "eclate-ego-ht5110e.html", "ego-ht6510e": "eclate-ego-ht6510e.html", "ego-htx7500s": "eclate-ego-htx7500s.html", "ego-bax1300": "eclate-ego-bax1300.html", "ego-lb4800e": "eclate-ego-lb4800e.html", "ego-lb5300e": "eclate-ego-lb5300e.html", "ego-lb6000e": "eclate-ego-lb6000e.html", "ego-lb5800e": "eclate-ego-lb5800e.html", "ego-lb7650e": "eclate-ego-lb7650e.html", "ego-lv5000e": "eclate-ego-lv5000e.html", "ego-rmr1500e": "eclate-ego-rmr1500e.html", "ego-rmr3000e": "eclate-ego-rmr3000e.html", "ego-rmr6000e": "eclate-ego-rmr6000e.html", "ego-ep7501e": "eclate-ego-ep7501.html", "ego-ph1400e": "eclate-ego-ph1400e.html", "ego-psa1000e": "eclate-ego-psa1000e.html", "ego-psx2500ptx5100": "eclate-ego-psx2500.html", "ego-snt2120eap": "eclate-ego-snt2120e-ap.html", "ego-lt0300e": "eclate-ego-lt0300e.html", "ego-wdv0300e": "eclate-ego-wdv0300e.html", "ego-if1600e": "eclate-ego-if1600e.html"};
  var HUSQ_ECL = {"hg967178402": "", "hg967178502": "", "hg967628802": "eclate-husqvarna-rc-320ts-awd.html", "hg967648401": "eclate-husqvarna-r-420tsx-awd.html", "hg967848201": "", "hg967847201": "eclate-husqvarna-r-318x.html", "hg967847401": "eclate-husqvarna-r-316tx.html", "hg967847601": "eclate-husqvarna-r-316tx.html", "hg967847101": "", "hg970519401": "eclate-husqvarna-r-214c.html", "hg970542201": "", "hg970542301": "eclate-husqvarna-r-214tc.html", "hg970542401": "", "hg970542701": "eclate-husqvarna-r-316tx.html", "hg970542801": "eclate-husqvarna-r-316tx.html", "hg970569101": "eclate-husqvarna-r-214tc-comfort-edition.html", "hg970621101": "eclate-husqvarna-rc-318t.html", "hg970621201": "eclate-husqvarna-rc-320ts-awd.html", "hg970542501": "eclate-husqvarna-r-318x.html", "hg970649901": "eclate-husqvarna-r-200ix.html", "hg970544901": "eclate-husqvarna-r-418tsx-awd.html", "hg970728702": "", "hg970748001": "eclate-husqvarna-r-200ix-awd.html", "hg970842901": "eclate-husqvarna-r-200ix-awd.html", "hg970790801": "", "hg970843001": "eclate-husqvarna-r-214tc-103.html", "hg970841401": "", "hg960410454": "eclate-husqvarna-ts-138.html", "hg970622201": "", "hg970622301": "eclate-husqvarna-tc-114.html", "hg970622401": "eclate-husqvarna-ts-112.html", "hg970622501": "eclate-husqvarna-ts-114.html", "hg970745001": "eclate-husqvarna-tc-100i.html", "hg970745101": "eclate-husqvarna-ts-100i.html", "hg970728001": "", "hg970727701": "", "hg970728101": "", "hg970728301": "", "hg970727801": "", "hg967665704": "eclate-husqvarna-z242f.html", "hg967984602": "eclate-husqvarna-z448.html", "hg970576401": "eclate-husqvarna-z454x.html", "hg970640901": "eclate-husqvarna-z560x.html", "hg970842801": "eclate-husqvarna-z-342if.html", "hg967602001": "", "hg967985201": "", "hg967985301": "eclate-husqvarna-p-525dx.html", "hg967985401": "eclate-husqvarna-p-525dx.html", "hg967985501": "", "hg967985503": "", "hg970601501": "eclate-husqvarna-p-524x.html", "hg970601601": "eclate-husqvarna-p-524x.html", "hg970601701": "eclate-husqvarna-p-524x.html", "hg970745601": "", "hg967848801": "", "husq-p520d": "", "hg967977301": "eclate-husqvarna-lb-548i.html", "hg970482301": "", "hg970488001": "", "hg970525701": "", "hg970541001": "", "hg970609101": "eclate-husqvarna-klippo-lb-553sqe.html", "hg970609001": "eclate-husqvarna-klippo-lb-548sqe.html", "hg970617501": "eclate-husqvarna-gx-560.html", "hg970648301": "eclate-husqvarna-aspire-lc34-p4a.html", "hg970648201": "eclate-husqvarna-lb-144i.html", "hg970722101": "", "hg970722201": "", "hg970712501": "eclate-husqvarna-lb-448iv.html", "hg970787501": "", "hg970812601": "", "hg582406301": "", "hg967884711": "eclate-husqvarna-530ip4.html", "hg970515901": "eclate-husqvarna-120itk4-p.html", "hg970621401": "eclate-husqvarna-aspire-pe5-p4a.html", "hg967329601": "eclate-husqvarna-525pt5s.html", "hg967329501": "eclate-husqvarna-525p5s.html", "hg967329401": "eclate-husqvarna-525p4s.html", "hg967885111": "", "hg967884810": "eclate-husqvarna-530ipt5.html", "hg967884811": "eclate-husqvarna-530ipt5.html", "hg970621301": "eclate-husqvarna-aspire-p5-p4a.html", "hg970827501": "", "hg970827601": "", "hg970827001": "", "hg970827101": "", "hg966997212": "eclate-husqvarna-t435.html", "hg966997214": "eclate-husqvarna-t435.html", "hg967187838": "eclate-husqvarna-450-ii.html", "hg970559338": "eclate-husqvarna-450-ii.html", "hg967633411": "eclate-husqvarna-t525.html", "hg970484210": "eclate-husqvarna-t525.html", "hg970737010": "eclate-husqvarna-t525.html", "hg970737510": "eclate-husqvarna-t525.html", "hg967098201": "eclate-husqvarna-120i.html", "hg967861903": "eclate-husqvarna-120-mark-ii.html", "hg967864214": "eclate-husqvarna-340i.html", "hg967987914": "eclate-husqvarna-340i.html", "hg970716412": "eclate-husqvarna-t535i-xp.html", "hg970716414": "eclate-husqvarna-t535i-xp.html", "hg970547502": "eclate-husqvarna-225i.html", "hg970547508": "eclate-husqvarna-225i.html", "hg970572916": "eclate-husqvarna-540i-xp.html", "hg970613718": "eclate-husqvarna-455-rancher.html", "hg970663540": "eclate-husqvarna-562-xp-mark-ii.html", "hg970647014": "eclate-husqvarna-542i-xp.html", "hg970647016": "eclate-husqvarna-542i-xp.html", "hg970647116": "eclate-husqvarna-542i-xp-g.html", "hg970646814": "eclate-husqvarna-t542i-xp.html", "hg970646914": "eclate-husqvarna-t542i-xp-g.html", "hg970718214": "eclate-husqvarna-435i.html", "hg970720502": "eclate-husqvarna-aspire-c15x-p4a.html", "hg970702118": "eclate-husqvarna-445s.html", "hg970702718": "eclate-husqvarna-450s.html", "hg970711428": "eclate-husqvarna-564-xp.html", "hg970711440": "eclate-husqvarna-564-xp.html", "hg970745815": "eclate-husqvarna-550i-xp.html", "hg970746015": "eclate-husqvarna-550i-xp-g.html", "hg970792002": "", "hg970838406": "eclate-husqvarna-242i.html", "hg970838308": "eclate-husqvarna-230i.html", "hg967108401": "eclate-husqvarna-husqvarna-130-35sn-tronconneuse.html", "hg967861814": "eclate-husqvarna-135-mark-ii.html", "hg967861826": "eclate-husqvarna-135-mark-ii.html", "hg966733920": "eclate-husqvarna-husqvarna-565.html", "hg970716514": "eclate-husqvarna-535i-xp.html", "hg970493024": "eclate-husqvarna-husqvarna-585.html", "hg966733118": "eclate-husqvarna-572-xp.html", "hg966733120": "eclate-husqvarna-572-xp.html", "hg966733144": "eclate-husqvarna-572-xp.html", "hg966733420": "eclate-husqvarna-572-xp.html", "hg967690638": "eclate-husqvarna-545-mark-ii.html", "hg970793114": "eclate-husqvarna-540-xp-mark-iii.html", "hg970518114": "eclate-husqvarna-540-xp-mark-iii.html", "hg970518116": "eclate-husqvarna-540-xp-mark-iii.html", "hg970518214": "eclate-husqvarna-540-xp-mark-iii.html", "hg970517912": "eclate-husqvarna-t540-xp-mark-iii.html", "hg970517914": "eclate-husqvarna-t540-xp-mark-iii.html", "hg970793212": "eclate-husqvarna-t540-xp-mark-iii.html", "hg970793214": "eclate-husqvarna-t540-xp-mark-iii.html", "hg970572416": "eclate-husqvarna-540i-xp.html", "hg970572312": "eclate-husqvarna-t540i-xp.html", "hg970572314": "eclate-husqvarna-t540i-xp.html", "hg970601106": "eclate-husqvarna-240i.html", "hg970493124": "eclate-husqvarna-592-xp.html", "hg970493140": "eclate-husqvarna-592-xp.html", "hg967690838": "eclate-husqvarna-550-xp-mark-ii.html", "hg967690938": "eclate-husqvarna-550-xp-g-mark-ii.html", "hg970501218": "eclate-husqvarna-husqvarna-555.html", "hg970493424": "eclate-husqvarna-592-xp.html", "hg967205614": "", "hg967205716": "eclate-husqvarna-420el.html", "hg970559735": "eclate-husqvarna-435i.html", "hg970560035": "eclate-husqvarna-440-38sn.html", "hg967788735": "eclate-husqvarna-440-ii-e-series.html", "hg967156438": "eclate-husqvarna-445-ii.html", "hg970558738": "eclate-husqvarna-445-ii.html", "hg578077101": "", "hg580800301": "", "hg534100801": "", "hg967236401": "", "hg967236501": "", "hg967236601": "", "hg510192101": "", "hg546341601": "", "hg546341501": "", "hg546342101": "", "hg546342201": "", "hg522771101": "", "hg599608701": "", "hg547738401": "", "hg970702800": "", "hg966729212": "eclate-husqvarna-t536li-xp.html", "co970712301": "", "co970812901": "", "husq-440i": "", "husq-440ikit": "", "hg966779701": "eclate-husqvarna-122c.html", "hg967193201": "eclate-husqvarna-129c.html", "hg967193202": "eclate-husqvarna-129c.html", "hg967193603": "eclate-husqvarna-129lk.html", "hg970531201": "eclate-husqvarna-110il-flxi.html", "hg970531205": "eclate-husqvarna-110il-flxi.html", "hg970536004": "eclate-husqvarna-215il.html", "hg970566801": "eclate-husqvarna-325il.html", "hg970620201": "eclate-husqvarna-aspire-t28-p4a.html", "hg970551601": "eclate-husqvarna-bloc-moteur-525ilk.html", "hg970551602": "eclate-husqvarna-525ilk.html", "hg970551501": "eclate-husqvarna-525ilxt.html", "hg970732401": "", "hg970754401": "eclate-husqvarna-220ir.html", "hg967916113": "eclate-husqvarna-520ilx.html", "hg967908302": "eclate-husqvarna-325l.html", "hg967908303": "eclate-husqvarna-325l.html", "hg967148302": "eclate-husqvarna-525lk.html", "hg966532301": "eclate-husqvarna-122hd45.html", "hg966532401": "eclate-husqvarna-122hd60.html", "hg966787701": "eclate-husqvarna-325he4.html", "hg967658301": "", "hg967658401": "", "hg967658701": "", "hg967659001": "", "hg967659201": "", "hg967915811": "eclate-husqvarna-520ihe3.html", "hg967915813": "eclate-husqvarna-520ihe3.html", "hg967915605": "eclate-husqvarna-520ihd60.html", "hg967915703": "eclate-husqvarna-520ihd70.html", "hg967944901": "eclate-husqvarna-525he3.html", "hg967945101": "eclate-husqvarna-525he4.html", "hg967971201": "eclate-husqvarna-520iht4.html", "hg967971203": "eclate-husqvarna-520iht4.html", "hg970515902": "eclate-husqvarna-120itk4-h.html", "hg970536501": "eclate-husqvarna-215ihd45.html", "hg970515905": "eclate-husqvarna-120itk4-h.html", "hg970466002": "eclate-husqvarna-522ihd60.html", "hg970466102": "eclate-husqvarna-522ihd75.html", "hg970466202": "eclate-husqvarna-522ihdr60.html", "hg970466401": "eclate-husqvarna-322ihd60.html", "hg970620301": "eclate-husqvarna-aspire-h50-p4a.html", "hg970716702": "eclate-husqvarna-aspire-s20-p4a-aspire-pole-p4a.html", "hg970704903": "eclate-husqvarna-525ihe3.html", "hg970705003": "eclate-husqvarna-525ihe4.html", "hg970705103": "eclate-husqvarna-525ihf3.html", "hg966779802": "eclate-husqvarna-533rs.html", "hg970446701": "", "hg970446601": "eclate-husqvarna-525rx-mark-ii.html", "hg970566901": "eclate-husqvarna-325ir.html", "hg970567001": "eclate-husqvarna-325irj.html", "hg970551401": "eclate-husqvarna-525irxt.html", "hg970732501": "eclate-husqvarna-122rj.html", "hg966604703": "eclate-husqvarna-336fr.html", "hg967193301": "eclate-husqvarna-129r.html", "hg967193305": "eclate-husqvarna-129r.html", "hg966604802": "eclate-husqvarna-135r.html", "hg967916203": "eclate-husqvarna-520irx.html", "hg967908401": "", "hg967908403": "", "hg966015901": "eclate-husqvarna-545rx.html", "hg966015902": "eclate-husqvarna-545rx.html", "hg966780202": "eclate-husqvarna-553rbx.html", "hg967176706": "eclate-husqvarna-545rxt-autotune.html", "hg966629004": "eclate-husqvarna-husqvarna-555.html", "hg966629301": "eclate-husqvarna-husqvarna-555.html", "hg966629302": "eclate-husqvarna-husqvarna-555.html", "hg966780004": "eclate-husqvarna-553rs.html", "hg967850605": "eclate-husqvarna-535irx.html", "hg967850607": "eclate-husqvarna-535irxt.html", "hg967850504": "eclate-husqvarna-535ifr.html", "hg966777101": "eclate-husqvarna-525rjx.html", "hg966628902": "eclate-husqvarna-535rxt.html", "hg966628802": "eclate-husqvarna-535rx.html", "hg966628702": "eclate-husqvarna-535rj.html", "hg966779901": "eclate-husqvarna-543rs.html", "hg586497901": "", "hg586498101": "", "hg547280001": "eclate-husqvarna-215il.html", "hg970840702": "eclate-husqvarna-525lk.html", "hg970838902": "eclate-husqvarna-aspire-s20-p4a.html", "hg970840601": "eclate-husqvarna-525rjx.html", "husq-s138c": "", "husq-s138i": "eclate-husqvarna-s-138i.html", "husq-s138ikit": "eclate-husqvarna-s-138i.html", "husq-s500pro": "", "hg952715645": "eclate-husqvarna-125bvx.html", "hg965877501": "eclate-husqvarna-350bt.html", "hg967144304": "eclate-husqvarna-360bt.html", "hg970762101": "eclate-husqvarna-340ibt.html", "hg967915402": "eclate-husqvarna-320ib.html", "hg967991001": "eclate-husqvarna-325ib.html", "hg970466903": "eclate-husqvarna-345bt.html", "hg970620401": "eclate-husqvarna-aspire-b8x-p4a.html", "hg970649801": "eclate-husqvarna-120ibv.html", "hg970744301": "eclate-husqvarna-230ib.html", "hg970656101": "eclate-husqvarna-530ib.html", "hg952715674": "eclate-husqvarna-125bvx.html", "hg970551001": "eclate-husqvarna-590bts.html", "hg970827301": "", "hg970827401": "", "hg970827201": "", "hg967681103": "eclate-husqvarna-550ibtx.html", "hg970748203": "eclate-husqvarna-550ibtx.html", "hg967284201": "eclate-husqvarna-525bx.html", "hg967915503": "eclate-husqvarna-525ib-mark-ii.html", "hg967941402": "eclate-husqvarna-530ibx.html", "hg967941406": "eclate-husqvarna-530ibx.html", "hg966629401": "eclate-husqvarna-570bts.html", "hg966629601": "eclate-husqvarna-580bts.html", "hg967907901": "eclate-husqvarna-wdc-220.html", "hg967908104": "eclate-husqvarna-wdc-325l.html", "hg586498001": "", "hg531416201": "eclate-husqvarna-345bt.html", "hg547279801": "eclate-husqvarna-325ib.html", "hg970514902": "eclate-husqvarna-aspirateur-de-poussiere-de-110ih.html", "husq-125b": "eclate-husqvarna-husqvarna-125b-souffleur-a-main-thermique.html", "husq-570ibt": "eclate-husqvarna-husqvarna-570ibt-souffleur-a-dos-a-batterie.html", "hg967673312": "eclate-husqvarna-automower-440.html", "hg967974012": "eclate-husqvarna-automower-305.html", "hg970467901": "", "hg970468001": "", "hg970471712": "eclate-husqvarna-automower-415x.html", "hg970526812": "eclate-husqvarna-automower-315-mark-ii.html", "hg970549001": "", "hg970637101": "", "hg970568512": "eclate-husqvarna-automower-aspire-r4.html", "hg970651712": "eclate-husqvarna-automower-535-awd.html", "hg970614401": "", "hg970708401": "", "hg970654412": "eclate-husqvarna-automower-410xe-nera-avec-technologie-edgecut.html", "hg970749901": "", "hg970745512": "eclate-husqvarna-automower-535-awd-epos.html", "hg970730412": "eclate-husqvarna-automower-560-epos.html", "hg970803812": "eclate-husqvarna-automower-580-epos.html", "hg970730512": "eclate-husqvarna-automower-580l-epos.html", "hg970819612": "eclate-husqvarna-automower-305e-nera-avec-technologie-edgecut.html", "hg970730312": "eclate-husqvarna-automower-540-epos.html", "hg970819712": "eclate-husqvarna-automower-310e-nera-avec-technologie-edgecut.html", "hg970819812": "eclate-husqvarna-automower-320-nera.html", "hg970819912": "", "hg970820012": "", "hg970820112": "", "hg970820212": "", "hg970840812": "eclate-husqvarna-automower-aspire-r6v-avec-technologie-vision-ia.html", "hg970831012": "eclate-husqvarna-automower-308v-avec-technologie-vision-ia.html", "hg970831112": "eclate-husqvarna-automower-312v-avec-technologie-vision-ia.html", "hg970656712": "eclate-husqvarna-automower-550-epos.html", "hg970656312": "eclate-husqvarna-automower-520.html", "hg970656512": "eclate-husqvarna-automower-550.html", "hg970717812": "eclate-husqvarna-automower-520-epos.html", "hg597809601": "", "hg593967901": "", "hg967168214": "eclate-husqvarna-automower-330x.html", "hg970750001": "", "hg970750101": "", "co970517601": "", "co970517603": "", "co970517606": "", "co970517608": "", "co965995302": "", "co965995306": "", "co967195601": "", "co967195602": "", "co967195501": "", "co966042502": "", "co966529302": "", "co966529306": "", "co970517501": "", "co970517503": "", "co970517506": "", "co970517508": "", "co970517401": "", "co970517403": "", "co970517406": "", "co970517408": "", "co970509701": "", "co970509703": "", "co970696901": "", "hg967330101": "eclate-husqvarna-t300rh.html", "hg967100803": "eclate-husqvarna-motoculteur-tf-120.html", "hg967100901": "eclate-husqvarna-tf-225.html", "hg967101101": "eclate-husqvarna-tf-335.html", "hg967101301": "eclate-husqvarna-motoculteur-tf-435p.html", "hg970448601": "eclate-husqvarna-tr-348.html", "hg970652601": "eclate-husqvarna-tf-325.html", "hg970652701": "eclate-husqvarna-tf-335.html", "hg970652801": "eclate-husqvarna-tr-348.html"};
  var ISEKI_ECL = {"isekito900007": "pieces-iseki-swe5190-vs4.html", "isekito900008": "pieces-iseki-swe5211vsb4.html", "isekiro900010": "pieces-iseki-ikbc48s.html", "isekiau900006": "pieces-iseki-sf310-sf370.html", "isekiau900024": "pieces-iseki-sle122h110.html", "isekiau900025": "pieces-iseki-sz152.html", "isekiau900026": "pieces-iseki-sz330.html", "isekiau900007": "pieces-iseki-sf437-sf452-sf1300h.html", "isekiau900020": "pieces-iseki-sxe213-h95.html", "isekiau900021": "pieces-iseki-sxe224he125.html", "isekiau900023": "pieces-iseki-sle118-h110.html", "isekiau900029": "pieces-iseki-sra950fa-sra950a.html", "isekimt900027": "pieces-iseki-tja8080-tja8090-tja8100.html", "isekiau900027": "pieces-iseki-sra600.html", "isekiau900028": "pieces-iseki-sra800.html", "isekito900001": "pieces-iseki-sw7190be4.html", "isekito900003": "pieces-iseki-sw8210bae4.html", "isekimt900023": "pieces-iseki-tg6375-tg6405h-tg6495-tg6495h.html", "isekimt900024": "pieces-iseki-tg6507.html", "isekimt900028": "pieces-iseki-tja8080-tja8090-tja8100.html", "isekiau900001": "pieces-iseki-sf438-sf450-sf224-sf235-sf225-sf237-sf544-sf551.html", "isekito900004": "pieces-iseki-sw8210bae4.html", "isekimt900016": "pieces-iseki-tle3410.html", "isekimt900025": "pieces-iseki-tg6675.html", "isekito900005": "pieces-iseki-swe4180b3.html", "isekimt900011": "pieces-iseki-th4295-th4335-th4365.html", "isekimt900018": "pieces-iseki-tle4490.html", "isekimt900019": "pieces-iseki-tle4550.html", "isekimt900012": "pieces-iseki-th4295-th4335-th4365.html", "isekimt900013": "pieces-iseki-th5370h-th5420h.html", "isekimt900015": "pieces-iseki-tle3400.html", "isekimt900007": "pieces-iseki-tm3217-tm3247-tm3267.html", "isekimt900009": "pieces-iseki-tm4230-tm4270.html", "isekimt900010": "pieces-iseki-tm4230-tm4270.html", "isekimt900004": "pieces-iseki-tm3215.html", "isekimt900005": "pieces-iseki-tm3217-tm3247-tm3267.html", "isekiau900004": "pieces-iseki-sf438-sf450-sf224-sf235-sf225-sf237-sf544-sf551.html", "isekiau900005": "pieces-iseki-sf310-sf370.html", "isekimt900026": "pieces-iseki-tg6557-tg6687.html", "isekito900002": "pieces-iseki-sw8210bae4.html", "isekiau900008": "pieces-iseki-sf438-sf450-sf224-sf235-sf225-sf237-sf544-sf551.html", "isekiau900009": "pieces-iseki-sf438-sf450-sf224-sf235-sf225-sf237-sf544-sf551.html", "isekiau900010": "pieces-iseki-sf438-sf450-sf224-sf235-sf225-sf237-sf544-sf551.html", "isekiau900011": "pieces-iseki-sf438-sf450-sf224-sf235-sf225-sf237-sf544-sf551.html", "isekiau900002": "pieces-iseki-sf438-sf450-sf224-sf235-sf225-sf237-sf544-sf551.html", "isekiau900013": "pieces-iseki-sxg15.html", "isekiau900018": "pieces-iseki-sxg323-sxg326.html", "isekiau900019": "pieces-iseki-sxg324-sxg327.html", "isekimt900020": "pieces-iseki-tg6375-tg6405h-tg6495-tg6495h.html", "isekine900001": "pieces-iseki-kpw360.html", "isekine900002": "pieces-iseki-kpw480.html", "isekine900003": "pieces-iseki-kpw510.html", "isekiau900014": "pieces-iseki-sxg216.html", "isekiau900015": "pieces-iseki-sxg216.html", "isekiau900016": "pieces-iseki-sxg323-sxg326.html", "isekiau900017": "pieces-iseki-sxg323-sxg326.html", "isekiro900011": "pieces-iseki-imat21s.html", "isekiro900012": "pieces-iseki-imat26s.html", "isekimt900001": "pieces-iseki-tm3160.html", "isekimt900006": "pieces-iseki-tm3265.html", "isekiau900003": "pieces-iseki-sf438-sf450-sf224-sf235-sf225-sf237-sf544-sf551.html", "isekiau900030": "pieces-iseki-sra950fa-sra950a.html", "isekine900009": "pieces-iseki-kpw1080hw.html", "isekine900004": "pieces-iseki-kpw600.html", "isekine900005": "pieces-iseki-kpw600hw.html", "isekine900006": "pieces-iseki-kpw780pro.html", "isekine900007": "pieces-iseki-kpw900hw.html", "isekine900008": "pieces-iseki-kpw960tgx.html", "isekiro900002": "pieces-iseki-itrc21s.html", "isekiro900004": "pieces-iseki-ibcn26s.html", "isekiro900005": "pieces-iseki-ibcn26w.html", "isekiro900006": "pieces-iseki-ibcn33w.html", "isekiro900007": "pieces-iseki-ibcn48w.html", "isekiro900008": "pieces-iseki-ibcf33w.html", "isekiro900009": "pieces-iseki-ibcf48w.html", "isekine900010": "pieces-iseki-kpwb502.html", "isekine900011": "pieces-iseki-xv55-xv55h.html", "isekine900012": "pieces-iseki-xv55-xv55h.html", "isekine900013": "pieces-iseki-xv300.html", "isekimt900002": "pieces-iseki-tm3185.html", "isekimt900003": "pieces-iseki-tm3187.html", "isekimt900029": "pieces-iseki-xg25.html", "isekimt900030": "pieces-iseki-xg35.html", "isekimt900031": "pieces-iseki-xg500d.html", "isekimt900032": "pieces-iseki-xg550di.html", "iseki-sxg324": "pieces-iseki-sxg324-sxg327.html", "iseki-sle115h95": "pieces-iseki-sle115-h95.html", "iseki-sxe222he105": "pieces-iseki-sxe222he105.html", "iseki-txgs24": "pieces-iseki-txgs24.html", "iseki-sw7190be4": "pieces-iseki-sw7190be4.html", "iseki-sw8210bae4": "pieces-iseki-sw8210bae4.html", "iseki-sw8210bae4hd": "pieces-iseki-sw8210bae4.html", "iseki-sw8210bhae4hd": "pieces-iseki-sw8210bae4.html", "iseki-swe4180c4": "pieces-iseki-swe4180b3.html", "iseki-swe5190vs4": "pieces-iseki-swe5190-vs4.html", "iseki-swe5211vsb4": "pieces-iseki-swe5211vsb4.html", "iseki-swe4181b3": "pieces-iseki-swe4181b3.html", "iseki-swe42cr4": "pieces-iseki-swe42-cr4.html", "iseki-swe42b4": "pieces-iseki-swe42-b4.html", "iseki-swe5210vs4": "pieces-iseki-swe5210-vs4.html"};
  var DEPLACE = {"eliet-dzc450": "tondeuses", "eliet-dzc600": "tondeuses", "eliet-dzc750": "tondeuses", "eliet-c550zrcollector": "tondeuses", "eliet-e401": "tondeuses", "eliet-e450": "tondeuses", "eliet-e501": "tondeuses", "eliet-e450zre550zre650zr": "tondeuses", "eliet-e600compactor": "tondeuses", "eliet-e750tractable": "tondeuses", "eliet-e750": "tondeuses", "redexim-easycore4": "micro-tracteurs", "redexim-easycore4e": "micro-tracteurs", "redexim-pedestrianscarifierfixedblade": "micro-tracteurs", "redexim-pedestrianscarifierswingblade": "micro-tracteurs", "redexim-rinkscarifiers510": "micro-tracteurs", "redexim-vertiair400a": "micro-tracteurs", "redexim-vertiair400b": "micro-tracteurs", "redexim-vertiair400c": "micro-tracteurs", "redexim-vertiair7": "micro-tracteurs", "redexim-vertiair960": "micro-tracteurs", "solo-5001riiiv2": "tondeuses", "agria-5300": "tondeuses", "agria-5300e": "tondeuses", "isekiro900001": "debroussailleuses", "isekiro900010": "debroussailleuses", "isekiro900011": "debroussailleuses", "isekiro900012": "debroussailleuses", "isekiro900002": "debroussailleuses", "isekiro900003": "debroussailleuses", "isekiro900004": "debroussailleuses", "isekiro900005": "debroussailleuses", "isekiro900006": "debroussailleuses", "isekiro900007": "debroussailleuses", "isekiro900008": "debroussailleuses", "isekiro900009": "debroussailleuses", "agria-950070premium": "debroussailleuses", "agria-950080": "debroussailleuses", "agria-950090": "debroussailleuses", "agria-9600112": "debroussailleuses", "agria-9700e": "debroussailleuses", "iseki-xg550diha": "brouettes", "isekimt900033": "brouettes", "isekimt900032": "brouettes", "isekimt900029": "brouettes", "isekimt900030": "brouettes", "isekimt900031": "brouettes", "orec-ls360": "brouettes"};
  function cache(p) { return /^demo/i.test(String(p.id || '')) || /mcculloch|flymo/i.test(p.marque || ''); }
  function norm(p) {
    if (!p || p._am19n) return; p._am19n = 1;
    try {
      if (STD_ECL[p.id]) p.eclate = STD_ECL[p.id];
      else if (HUSQ_ECL.hasOwnProperty(p.id)) p.eclate = HUSQ_ECL[p.id];
      else if (/^pieces-husqvarna(-[a-z0-9-]+)?\.html$/.test(p.eclate || '')) p.eclate = '';
      if (!p.eclate && ISEKI_ECL[p.id]) p.eclate = ISEKI_ECL[p.id];
      if (!p.eclate && AUTRES_ECL[p.id]) p.eclate = AUTRES_ECL[p.id];
      if (TXT_STD[p.eclate]) p.eclate = TXT_STD[p.eclate];
      if (EGO_ECL[p.id] && !/^eclate-/.test(p.eclate || '')) p.eclate = EGO_ECL[p.id];
      if (/^pieces-(ego|cubcadet|echo|iseki|stihl)\.html$/.test(p.eclate || '')) p.eclate = '';
      if (/^accessoire$/i.test(p.sousCat || '') && !/^(batterie|chargeur|kit|cassette|lame|bobine|t[eê]te|bac|sac|housse|fil|disque)/i.test(p.nom || '') && (/avec\s+batterie\s+et\s+chargeur|sans\s+batterie\s+ni\s+chargeur|sans\s+chargeur\s+ni\s+batterie|kit\s+pr[eê]t\s+[aà]\s+l|(avec|sans)\s+accessoire\s+de\s+coupe|^pack\s+[aà]\s+batterie/i.test(p.nom || '') || (/^(tondeuse|souffleur|aspirateur|d[ée]broussailleuse|tron[cç]onneuse|taille-haies?|coupe-bordures?|scarificateur|robot|nettoyeur|broyeur|motobineuse)\b/i.test(p.nom || '') && !/\bpour\b/i.test(p.nom || '')))) p.sousCat = 'produit';
      if (DEPLACE[p.id]) p.famille = DEPLACE[p.id];
      if (/^(solo-5001riiiv2|agria-5300e?)$/.test(p.id) && !/faucheuse/i.test(p.nom || '')) p.nom = 'Motofaucheuse ' + p.nom;
      if (/^RCB/i.test(p.nom || '') || /^e-RCB/i.test(p.nom || '')) { if (!/télécommandée/i.test(p.nom)) p.nom = 'Débroussailleuse télécommandée ' + p.nom; }
      if ((p.marque || '').toUpperCase() === 'EGO') {
        (p.specs || []).forEach(function (s) { if (/iseki/i.test(s.k || '')) s.k = (s.k || '').replace(/\s*iseki\s*/ig, ' ').replace(/\s+/g, ' ').trim() || 'Réf.'; if (/iseki/i.test(s.v || '')) s.v = String(s.v).replace(/\s*\(?\s*(distribu\w*\s+par\s+)?iseki(\s+france)?\s*\)?/ig, ' ').trim(); });
        if (p.description) p.description = p.description.replace(/\s*\(?\s*(distribu\w*\s+(en france\s+)?par\s+)?(le réseau\s+)?iseki(\s+france)?\s*\)?/ig, ' ').replace(/\s{2,}/g, ' ');
        if (p.nom) p.nom = p.nom.replace(/\s*iseki\s*/ig, ' ').trim();
      }
      if (Array.isArray(p.photos)) { var ph0 = p.photos.length;
        p.photos = p.photos.filter(function (u) { return !/\/pim\/(150387|13748|13743|118113)\.jpg/i.test(String(u)); });
        if (ph0 && !p.photos.length) p.photos = ['img-produits/alliance-sans-photo.jpg']; }
      if (/\bgants?\b/i.test(p.nom || '') && p.prix > 0 && !p._am19rem) { p._am19rem = 1; p.prixCatalogue = p.prix; p.prix = Math.round(p.prix * 0.9 * 100) / 100; }
      if (p.famille === 'tondeuses' && /stihl/i.test(p.marque || '') && !/accessoire|consommable/i.test(p.sousCat || '') && p.prix > 0 && !p._am19rem) {
        p._am19rem = 1; p.prixCatalogue = p.prix; p.prix = Math.round(p.prix * 0.9 * 100) / 100; }
      /* Prix conseillés officiels EGO (egopowerplus.fr / iseki.fr, relevé 01/11/2026) – uniquement si aucun prix */
      if (!(p.prix > 0) && EGO_PX[p.id]) p.prix = EGO_PX[p.id];
      if ((p.marque || '').toUpperCase() === 'EGO' && /^Tronçonneuse\s+(HTX?|HT)\d/i.test(p.nom || '')) p.nom = p.nom.replace(/^Tronçonneuse/i, 'Taille-haie');
      /* PROMO NOVEMBRE 2026 : EGO -10 %, ECHO -15 % (machines uniquement, fin auto le 30/11) */
      var PRM = { EGO: 0.10, ECHO: 0.15 }, mq = (p.marque || '').toUpperCase();
      if (PRM[mq] && new Date() < new Date('2026-12-01T00:00:00+01:00') && p.prix > 0 && !p._am19rem
          && !/accessoire|consommable|pi[eè]ce|epi/i.test(p.sousCat || '') && !/^(batterie|chargeur|harnais|adaptateur|kit|tube|buse|lame|fil|t[eê]te|cha[iî]ne|guide|huile|sac)/i.test(p.nom || '') && !/^(rallonge|outil|lampe|support|housse|bidon|graisse|poign)|attachement|accessoire/i.test(p.nom || '')
          && ['Batterie', 'Chargeur', 'Harnais'].indexOf(typeDe(p)) < 0) {
        p._am19rem = 1; p._am19promo = Math.round(PRM[mq] * 100); p.prixCatalogue = p.prix; p.prix = Math.round(p.prix * (1 - PRM[mq]) * 100) / 100; }
      var al = String(p.alim || '');
      if (/batterie|\d+\s?v\b|lithium|accu|[ée]lectrique/i.test(al)) p.alim = 'Batterie';
      else if (/thermique|essence/i.test(al)) p.alim = 'Essence';
      else if (!al || /non applicable/i.test(al)) { if ((p.marque || '').toUpperCase() === 'EGO' || /batterie|chargeur|\b\d+\s?v\b/i.test(p.nom || '')) p.alim = 'Batterie'; }
      var nom = p.nom || '', mots = nom.replace(/[0-9]/g, ' ').match(/[A-Za-zÀ-ÿ]{4,}/g) || [];
      var descriptif = mots.some(function (w) { return w !== w.toUpperCase() || w.length > 6; });
      if (!/accessoire|consommable|pi[eè]ce|epi/i.test(p.sousCat || '') && !descriptif) { var t = typeDe(p); if (t && nom.toLowerCase().indexOf(t.toLowerCase()) < 0) p.nom = t + ' ' + nom; }
    } catch (e) {}
  }
  function brancher() {
    if (typeof appliquerFiltres !== 'function' || typeof produits === 'undefined' || appliquerFiltres.am19) return;
    var orig = appliquerFiltres;
    var nf = function (q, tri) {
      try { if (Array.isArray(produits)) { produits.forEach(norm);
        if (typeof FAMILLE_ID !== 'undefined') for (var i = produits.length - 1; i >= 0; i--) { var pp = produits[i]; if (pp && ((pp.famille && pp.famille !== FAMILLE_ID && DEPLACE[pp.id]) || cache(pp))) produits.splice(i, 1); } } } catch (e) {}
      var k = window.AM19_SF, acc = window.AM19_ACC, qf = window.AM19_QF;
      if ((!k || k === 'all') && !acc && !qf || !Array.isArray(produits)) return orig(q, tri);
      var sauve = produits.slice();
      var garde = sauve.filter(function (p) {
        if (qf && !qf(p)) return false;
        var isA = /accessoire|consommable/i.test(p.sousCat || '');
        if (acc && !isA) return false;
        if (!k || k === 'all') return true;
        var isB = /broyeur/i.test(p.sousCat || ''), isS = /s[eé]cateur/i.test(p.sousCat || ''), isC = /^scie$/i.test(p.sousCat || '');
        if (k === 'broyeurs') return isB;
        if (k === 'secateurs') return isS;
        if (k === 'scies') return isC;
        return k === 'taille-haies' ? (estTH(p) && !isB && !isS && !isC) : (!estTH(p) && !isB && !isS && !isC); });
      produits.length = 0; Array.prototype.push.apply(produits, garde);
      try { return orig(q, tri); } finally { produits.length = 0; Array.prototype.push.apply(produits, sauve); }
    };
    nf.am19 = 1;
    try { appliquerFiltres = nf; } catch (e) {}
    window.appliquerFiltres = nf;
    try { if (typeof filtreActif !== 'undefined' && filtreActif !== 'all') { filtreActif = 'all';
      document.querySelectorAll('.filtre-btn').forEach(function (b) { b.classList.toggle('active', /'all'/.test(b.getAttribute('onclick') || '')); }); } } catch (e) {}
    try { nf(); } catch (e) {}
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', brancher); else brancher();
})();

/* Ne jamais montrer aux clients le message technique « Catalogue non chargé » */
(function () {
  function nettoie() { document.querySelectorAll('body > div').forEach(function (d) { if (/Catalogue non chargé/.test(d.textContent || '') && d.children.length === 0) d.remove(); }); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(nettoie, 50); setTimeout(nettoie, 800); });
  else { setTimeout(nettoie, 50); setTimeout(nettoie, 800); }
})();

/* Toutes les familles (tri par défaut) : EGO, puis ECHO, puis Husqvarna, puis le reste ; machines avant accessoires ; prix affichés avant « sur demande » */
(function () {
  function rang(p) { var m = (p.marque || '').toUpperCase(), o = ['EGO', 'ECHO', 'ISEKI', 'FERRARI', 'AGRIA', 'HUSQVARNA'].indexOf(m); return o < 0 ? 6 : o; }
  function brancher() {
    if (typeof renderCatalogue !== 'function' || renderCatalogue.am19) return;
    var orig = renderCatalogue;
    var nr = function (list) {
      try { if (typeof dernierTri === 'undefined' || dernierTri === 'prix-asc') {
        list = list.map(function (p, i) { return [p, i]; }).sort(function (a, b) {
          var acc = function (q) { var nm = q.nom || ''; return (/accessoire|consommable/i.test(q.sousCat || '') || /^(batterie|chargeur|harnais|adaptateur|kit|tube|buse|rallonge)/i.test(nm) || /\battachement\b/i.test(nm) || /^(CH|BA|BAX|BH|BHX)\w{0,4}\d/i.test(nm) || (/\b(chargeur|batterie|harnais)\b/i.test(nm) && !/(tron[cç]onneuse|taille|souffleur|tondeuse|d[ée]broussailleuse|coupe|s[ée]cateur|scie|perche|avec\s+batterie|sans\s+batterie)/i.test(nm))) ? 1 : 0; }, ac = acc(a[0]), bc = acc(b[0]);
          if (ac !== bc) return ac - bc;
          var r = rang(a[0]) - rang(b[0]); if (r) return r;
          var pa = (a[0].prix > 0) ? 0 : 1, pb = (b[0].prix > 0) ? 0 : 1;
          var fa = /sans-photo/.test(((a[0].photos || [])[0]) || 'sans-photo') ? 1 : 0, fb = /sans-photo/.test(((b[0].photos || [])[0]) || 'sans-photo') ? 1 : 0; pa = pa * 2 + fa; pb = pb * 2 + fb;
          return (ac - bc) || (pa - pb) || (a[1] - b[1]); }).map(function (x) { return x[0]; }); } } catch (e) {}
      var res = orig(list);
      try { if (!list.length && Array.isArray(produits) && produits.length) { var g = document.getElementById('catalogue-grid');
        if (g) g.innerHTML = '<div style="grid-column:1/-1;text-align:center;padding:40px 10px;color:#555"><div style="font-size:40px">🔎</div><p style="font-size:16px;font-weight:700;margin:8px 0">Aucun produit avec ces filtres</p><button type="button" onclick="window.am19Tout()" style="background:#2e7d32;color:#fff;border:0;border-radius:20px;padding:10px 20px;font-weight:700;cursor:pointer">Voir tous les produits</button></div>'; } } catch (e) {}
      return res;
    };
    window.am19Tout = function () { try { if (typeof selFiltres === 'object' && selFiltres) Object.keys(selFiltres).forEach(function (k) { delete selFiltres[k]; }); } catch (e) {}
      window.AM19_SF = 'all'; window.AM19_ACC = false;
      document.querySelectorAll('.filtre-btn.active,.sf-btn.active,#am19-acc.active').forEach(function (b) { b.classList.remove('active'); });
      try { var r = document.querySelector('input[type=search],#search,input[placeholder*="Rechercher"]'); if (r) r.value = ''; } catch (e) {}
      if (typeof appliquerFiltres === 'function') appliquerFiltres(); };
    nr.am19 = 1; try { renderCatalogue = nr; } catch (e) {} window.renderCatalogue = nr;
    try { if (typeof appliquerFiltres === 'function') appliquerFiltres(); } catch (e) {}
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(brancher, 0); }); else setTimeout(brancher, 0);
})();

/* Filtres simplifiés : seulement Batterie / Essence (+ Diesel) puis les marques ; plus de « produit / accessoire » */
(function () {
  try {
    var st = document.createElement('style');
    st.textContent = '#am19-acc.filtre-btn:not(.active){background:transparent!important;font-weight:700}#am19-acc.filtre-btn.active{background:#fff3e0!important;border-color:#e8740c!important;color:#a8500a!important;font-weight:800}.filtre-btn[data-cat="sousCat"],.filtre-btn[data-cat="energie"]:not([data-val="Batterie"]):not([data-val="Essence"]):not([data-val="Diesel"]){display:none!important;}';
    (document.head || document.documentElement).appendChild(st);
    function boutonAcc() {
      try { if (!Array.isArray(produits) || !produits.some(function (p) { return /accessoire|consommable/i.test(p.sousCat || ''); })) return;
        var z = document.getElementById('filtres-zone') || document.querySelector('.famille-filtres'); if (!z || document.getElementById('am19-acc')) return;
        var b = document.createElement('button'); b.id = 'am19-acc'; b.className = 'filtre-btn'; b.textContent = '🔧 Accessoires';
        b.onclick = function () { window.AM19_ACC = !window.AM19_ACC; b.classList.toggle('active', window.AM19_ACC); if (typeof appliquerFiltres === 'function') appliquerFiltres(); };
        z.appendChild(b); } catch (e) {}
    }
    function cacheAcc() { boutonAcc(); document.querySelectorAll('.filtre-btn').forEach(function (b) { if (b.id === 'am19-acc') return; if ((!b.dataset.cat && /accessoires/i.test(b.textContent || '')) || (b.dataset.cat === 'marque' && /mcculloch|flymo/i.test(b.textContent || ''))) b.style.display = 'none'; }); }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(cacheAcc, 100); }); else setTimeout(cacheAcc, 100);
  } catch (e) {}
})();

/* Photo introuvable : on affiche le logo Alliance Motoculture 19 à la place */
document.addEventListener('error', function (e) {
  var t = e.target;
  if (t && t.tagName === 'IMG' && !t.dataset.am19f && t.closest && t.closest('.product-card,#modal-overlay,.modal')) {
    t.dataset.am19f = '1'; t.src = 'img-produits/alliance-sans-photo.jpg';
  }
}, true);

/* Bandeau défilant PROMO NOVEMBRE dans chaque famille (EGO -10 %, ECHO -15 %) + pastille sur les cartes */
(function () {
  if (new Date() >= new Date('2026-12-01T00:00:00+01:00')) return;
  var css = document.createElement('style');
  css.textContent = '.am19pr{background:linear-gradient(90deg,#c62828,#e65100);color:#fff;border-radius:12px;margin:10px 0 14px;overflow:hidden;box-shadow:0 2px 8px rgba(0,0,0,.15)}'
    + '.am19pr h2{margin:0;padding:8px 12px 4px;font-size:18px;color:#fff;text-align:center}.am19pr h2 small{display:block;font-size:12px;font-weight:600;opacity:.95}'
    + '.am19pr .vp{overflow:hidden;padding:6px 0 10px}.am19pr .tr{display:flex;gap:10px;width:max-content;animation:am19def 60s linear infinite}.am19pr:hover .tr{animation-play-state:paused}'
    + '@keyframes am19def{from{transform:translateX(0)}to{transform:translateX(-50%)}}'
    + '.am19pr .it{flex:0 0 150px;background:#fff;color:#222;border-radius:9px;padding:6px;cursor:pointer;text-align:center;position:relative}'
    + '.am19pr .it img{width:100%;height:90px;object-fit:contain}.am19pr .it b{display:block;font-size:12px;line-height:1.2;height:29px;overflow:hidden}'
    + '.am19pr .it s{color:#555;font-size:11px;margin-right:4px}.am19pr .it em{font-style:normal;color:#c62828;font-weight:800;font-size:14px}'
    + '.am19pr .it i{position:absolute;top:4px;left:4px;background:#c62828;color:#fff;font-style:normal;font-weight:800;font-size:11px;border-radius:5px;padding:1px 5px}'
    + '.am19pp{position:absolute;top:34px;left:8px;z-index:3;background:#c62828;color:#fff;font-weight:800;font-size:12px;border-radius:6px;padding:2px 7px}';
  document.head.appendChild(css);
  var TH = /taille[- ]?haie|hedge|[ée]lagueuse|perche|\bH[SLE][A-Z]{0,2}\s?-?\d|\bHT[AX]?\s?\d|\bHC[ASR]?\s?-?\d|\bSHC|\bHCS|\bPPT|\bPAS\b|\bLHT|\bHT\s?\d/i;
  function fp(v) { return (Math.round(v * 100) / 100).toFixed(2).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' €'; }
  function img(p) { var u = (p.photos || [])[0]; return u || 'img-produits/alliance-sans-photo.jpg'; }
  function fait() {
    if (typeof FAMILLE_ID === 'undefined' || document.querySelector('.am19pr')) return !!document.querySelector('.am19pr');
    if (typeof produits === 'undefined' || !Array.isArray(produits) || !produits.length) return false;
    var bois = FAMILLE_ID === 'tronconneuses';
    var L = produits.filter(function (p) { return p._am19promo && (!p.famille || p.famille === FAMILLE_ID) && !/broyeur/i.test(p.sousCat || '') && (!bois || !TH.test((p.nom || '') + ' ' + (p.description || '').slice(0, 160))); });
    if (!L.length) return false;
    var mE = L.some(function (p) { return (p.marque || '').toUpperCase() === 'EGO'; }), mC = L.some(function (p) { return (p.marque || '').toUpperCase() === 'ECHO'; });
    L.sort(function (a, b) { return (b.prix - a.prix); });
    var E = L.filter(function (p) { return (p.marque || '').toUpperCase() === 'EGO'; }), C = L.filter(function (p) { return (p.marque || '').toUpperCase() !== 'EGO'; }); L = [];
    while (E.length || C.length) { if (C.length) L.push(C.shift()); if (E.length) L.push(E.shift()); }
    var tit = bois ? (mC ? '-15 % sur toutes les tronçonneuses ECHO' : '') + (mC && mE ? ' · ' : '') + (mE ? '-10 % sur EGO' : '')
                   : (mE ? '-10 % sur toute la gamme EGO' : '') + (mC && mE ? ' · ' : '') + (mC ? '-15 % sur ECHO' : '');
    var h = L.map(function (p) { return '<div class="it" data-id="' + String(p.id).replace(/"/g, '') + '"><i>-' + p._am19promo + '%</i><img loading="lazy" src="' + img(p).replace(/"/g, '') + '" alt=""><b>' + String(p.nom).replace(/</g, '&lt;') + '</b><s>' + fp(p.prixCatalogue) + '</s><em>' + fp(p.prix) + '</em></div>'; }).join('');
    var hh = h; while (hh.split('class="it"').length - 1 < 12) hh += h; h = hh;
    var d = document.createElement('div'); d.className = 'am19pr';
    d.innerHTML = '<h2>🔥 NOVEMBRE : ' + tit + '<small>Offre valable jusqu\'au 30 novembre 2026</small></h2><div class="vp"><div class="tr">' + h + h + '</div></div>';
    d.addEventListener('click', function (e) { var it = e.target.closest('.it'); if (it && typeof ouvrirModal === 'function') ouvrirModal(it.getAttribute('data-id')); });
    var g = document.getElementById('filtres-zone') || document.getElementById('catalogue-grid');
    if (!g) return false; g.parentNode.insertBefore(d, g); return true;
  }
  function pastilles() {
    if (typeof produits === 'undefined' || !Array.isArray(produits)) return;
    var M = {}; produits.forEach(function (p) { if (p._am19promo) M[p.id] = p._am19promo; });
    document.querySelectorAll('.product-card').forEach(function (c) {
      if (c.querySelector('.am19pp')) return;
      var oc = c.getAttribute('onclick') || (c.querySelector('[onclick]') || {}).getAttribute && (c.querySelector('[onclick*="ouvrirModal"]') || { getAttribute: function () { return ''; } }).getAttribute('onclick') || '';
      var m = /ouvrirModal\(\s*['"]([^'"]+)/.exec(oc); if (!m || !M[m[1]]) return;
      var s = document.createElement('span'); s.className = 'am19pp'; s.textContent = '-' + M[m[1]] + '% novembre';
      if (getComputedStyle(c).position === 'static') c.style.position = 'relative'; c.appendChild(s);
    });
  }
  var n = 0, t = setInterval(function () { n++; var ok = fait(); pastilles(); if ((ok || n > 40) && n > 6) { clearInterval(t); } }, 500);
  function obs() { new MutationObserver(function () { pastilles(); }).observe(document.getElementById('catalogue-grid') || document.body, { childList: true, subtree: false }); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', obs); else obs();
})();

/* QUADS : filtres cumulables (Type + Énergie + Marque), boutons choisis restent en blanc ; Vilkan = accessoires, en bout de ligne */
(function () {
  if (typeof FAMILLE_ID === 'undefined' || FAMILLE_ID !== 'quads') return;
  var QS = {}, QB = {};
  var TYPES = { all: 1, Quad: 1, Moto: 1, SSV: 1 }, ENER = { Batterie: 1, Thermique: 1 };
  function estAcc(p) { return /accessoire/i.test(p.sousCat || '') || /vilkan|gruau|u-ride/i.test(p.marque || ''); }
  function typeP(p) { var sc = String(p.sousCat || ''); if (/^(Quad|Moto|SSV)$/.test(sc)) return sc; var h = ((p.marque || '') + ' ' + (p.nom || '')).toLowerCase();
    return /landmax|jobber|trooper|ssv|utv|mechron|x ?300/.test(h) ? 'SSV' : /moto|scooter|bee|sting|komodo|xxx/.test(h) ? 'Moto' : 'Quad'; }
  window.AM19_QF = null;
  function majQF() {
    window.AM19_QF = function (p) {
      var a = estAcc(p);
      if (QS.acc && !a) return false;
      if (!QS.acc && a && !(QS.m && /^(vilkan|gruau)$/i.test(QS.m))) return false;
      if (QS.t && typeP(p) !== QS.t) return false;
      if (QS.e && !a && p.alim !== QS.e) return false;
      if (QS.m && String(p.marque || '').toLowerCase() !== QS.m.toLowerCase() && !(QS.acc && /u-ride/i.test(p.marque || ''))) return false;
      return true; };
    document.querySelectorAll('#filtres-zone .filtre-btn').forEach(function (b) { b.classList.remove('active'); });
    Object.keys(QB).forEach(function (g) { if (QB[g] && QS[g]) QB[g].classList.add('active'); });
    if (!QS.t && !QS.acc && !QS.e && !QS.m && QB.tout) QB.tout.classList.add('active');
  }
  function nouveauFiltrer(val, btn) {
    try { filtreActif = 'all'; } catch (e) {}
    if (val === 'all') { QS = {}; QB = { tout: btn }; }
    else { var g = TYPES[val] ? 't' : ENER[val] ? 'e' : val === 'Accessoires' ? 'acc' : 'm';
      if (QS[g] === val || (g === 'acc' && QS.acc)) { QS[g] = null; QB[g] = null; } else { QS[g] = val; QB[g] = btn; }
      if (g === 'acc' && QS.acc) { QS.t = null; QB.t = null; } if (g === 't' && QS.t) { QS.acc = null; QB.acc = null; } }
    majQF();
    if (typeof appliquerFiltres === 'function') appliquerFiltres();
  }
  function installe() {
    window.filtrer = nouveauFiltrer; try { filtrer = nouveauFiltrer; } catch (e) {}
    var z = document.getElementById('filtres-zone'); if (!z) return;
    var acc = [].slice.call(z.querySelectorAll('.filtre-btn')).filter(function (b) { return /Accessoires/.test(b.textContent) && b.id !== 'am19-acc-top'; })[0];
    var vk = [].slice.call(z.querySelectorAll('.filtre-btn')).filter(function (b) { return b.textContent.trim().toLowerCase() === 'vilkan'; })[0];
    var gr = [].slice.call(z.querySelectorAll('.filtre-btn')).filter(function (b) { return b.textContent.trim().toLowerCase() === 'gruau'; })[0];
    var tg = [].slice.call(z.querySelectorAll('.filtre-btn')).filter(function (b) { return b.textContent.trim() === 'TGB'; })[0];
    if (tg && tg.parentNode) { [vk, gr].forEach(function (x) { if (x) { x.style.marginLeft = '0'; tg.parentNode.appendChild(x); } }); }
    var a2 = document.getElementById('am19-acc'); if (a2) a2.style.display = 'none';
    if (!document.getElementById('am19-qcss')) { var cs = document.createElement('style'); cs.id = 'am19-qcss'; cs.textContent = '#am19-acc{display:none!important}'; document.head.appendChild(cs); }
    QB.tout = [].slice.call(z.querySelectorAll('.filtre-btn')).filter(function (b) { return b.textContent.trim() === 'Tout'; })[0];
    var ssv = [].slice.call(z.querySelectorAll('.filtre-btn')).filter(function (b) { return /SSV/.test(b.textContent) && b.parentNode !== z; })[0];
    if (ssv && !document.getElementById('am19-acc-top')) { var bt = document.createElement('button'); bt.id = 'am19-acc-top'; bt.className = 'filtre-btn'; bt.textContent = '🔧 Accessoires';
      bt.addEventListener('click', function () { nouveauFiltrer('Accessoires', bt); }); ssv.parentNode.insertBefore(bt, ssv.nextSibling); }
    if (acc && acc.id !== 'am19-acc-top') acc.style.display = 'none';
    QS = {}; majQF(); if (typeof appliquerFiltres === 'function') appliquerFiltres();
  }
  window.filtrer = nouveauFiltrer;
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(installe, 400); setTimeout(installe, 1500); });
  else { setTimeout(installe, 400); setTimeout(installe, 1500); }
})();

/* Doublons volontaires : remorques, broyeurs, pulvérisateurs Vilkan/Gruau (famille Quads) aussi visibles dans Remorques, Bois > Broyeurs, Machines diverses */
(function () {
  if (typeof FAMILLE_ID === 'undefined' || ['remorques', 'tronconneuses', 'pulverisateur', 'tondeuses', 'micro-tracteurs', 'quads'].indexOf(FAMILLE_ID) < 0) return;
  function ajoute() {
    if (!Array.isArray(window.AM19_DUP) || typeof produits === 'undefined' || !Array.isArray(produits)) return false;
    var ids = {}; produits.forEach(function (p) { ids[p.id] = 1; }); var n = 0;
    window.AM19_DUP.forEach(function (p) { if (p.famille === FAMILLE_ID && !ids[p.id]) { produits.push(JSON.parse(JSON.stringify(p))); n++; } });
    if (n && typeof appliquerFiltres === 'function') appliquerFiltres(); return true;
  }
  var s = document.createElement('script'); s.src = 'am19-doublons.js?v=20261101';
  s.onload = function () { var k = 0, t = setInterval(function () { k++; if (ajoute() || k > 30) clearInterval(t); }, 400); };
  (document.head || document.documentElement).appendChild(s);
})();

/* Fiche produit : "Prix sur demande" au lieu de 0 € ; bouton Pièces détachées -> liste des pièces de la fiche (sécateurs Bahco) */
(function () {
  function brancher() {
    if (typeof ouvrirModal !== 'function' || ouvrirModal.am19) return;
    var orig = ouvrirModal;
    var nv = function (id) {
      var r = orig.apply(this, arguments);
      try {
        var p = (typeof produits !== 'undefined' && Array.isArray(produits)) ? produits.find(function (x) { return x.id === id; }) : null; if (!p) return r;
        var v = document.getElementById('modal-prix-val'); if (v) v.style.fontSize = '';
        if (!(p.prix > 0)) { if (v) { v.textContent = 'Prix sur demande'; v.style.fontSize = '26px'; } var c = document.getElementById('modal-prix-cat'); if (c) c.style.display = 'none'; }
        var hasP = (p.specs || []).some(function (s) { return /Pièces détachées/.test(s.k || ''); });
        var b = document.getElementById('modal-btn-eclate');
        if (b && hasP && !p.eclate) { b.style.display = ''; b.removeAttribute('href'); b.removeAttribute('target'); b.textContent = '🔩 Pièces détachées de ce modèle';
          b.onclick = function (e) { e.preventDefault(); var t = [].slice.call(document.querySelectorAll('#modal-specs-grid .spec-row, #modal-specs-grid > *')).filter(function (x) { return /Pièces détachées/.test(x.textContent); })[0]; if (t) t.scrollIntoView({ behavior: 'smooth', block: 'start' }); return false; }; }
      } catch (e) {}
      return r;
    };
    nv.am19 = 1; try { ouvrirModal = nv; } catch (e) {} window.ouvrirModal = nv;
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(brancher, 50); }); else setTimeout(brancher, 50);
})();

/* NOËL 2026 (1er au 24 décembre) : pack Bois de chauffage = tronçonneuse ECHO + casque + gants -> -10 % sur les 3, calculé dans le panier */
(function () {
  var D1 = new Date('2026-12-01T00:00:00+01:00'), D2 = new Date('2026-12-25T00:00:00+01:00'), now = new Date();
  if (!(now >= D1 && now < D2) && !/am19test=noel/.test(location.search)) return;
  function estTr(x) { return /tron[çc]onneuse|^(CS|DCS)-?\s?\d/i.test(x.nom || '') && /echo|^(tron[çc]onneuse\s+)?(CS|DCS)-?\s?\d/i.test((x.marque || '') + ' ' + (x.nom || '')); }
  function estCa(x) { return /^casque(?!tte)|\bcasque (forest|technical|pour travaux)/i.test(x.nom || '') && !/casquette/i.test(x.nom || ''); }
  function estGa(x) { return /^gants?\b/i.test(x.nom || ''); }
  function pack(L) { var t = L.filter(estTr), c = L.filter(estCa), g = L.filter(estGa); var n = Math.min(t.length, c.length, g.length); if (!n) return null;
    var lots = []; for (var i = 0; i < n; i++) lots.push(t[i], c[i], g[i]); var base = lots.reduce(function (s, x) { return s + (+x.prix || 0); }, 0);
    return { n: n, remise: Math.round(base * 0.10 * 100) / 100 }; }
  function brancher() {
    if (typeof ajouterPanier === 'function' && !ajouterPanier.am19n) { var oa = ajouterPanier; var na = function (id) { var r = oa.apply(this, arguments);
        try { var p = produits.find(function (x) { return x.id === id; }); if (p && panier.length) { panier[panier.length - 1].marque = p.marque || ''; sessionStorage.setItem('panier', JSON.stringify(panier)); } } catch (e) {} return r; };
      na.am19n = 1; try { ajouterPanier = na; } catch (e) {} window.ajouterPanier = na; }
    if (typeof renderPanier === 'function' && !renderPanier.am19n) { var orp = renderPanier; var nr = function () { var r = orp.apply(this, arguments);
        try { var items = document.getElementById('panier-items'), tot = document.getElementById('panier-total'); var old = document.getElementById('am19-pack'); if (old) old.remove();
          var k = pack(panier || []); if (k && items && tot) { var total = panier.reduce(function (s, x) { return s + (+x.prix || 0); }, 0) - k.remise;
            var d = document.createElement('div'); d.id = 'am19-pack'; d.className = 'panier-item'; d.style.background = '#fff3e0';
            d.innerHTML = '<div class="panier-item-img">🎄</div><div class="panier-item-info"><div class="panier-item-nom">Pack Noël Bois de chauffage (tronçonneuse ECHO + casque + gants)' + (k.n > 1 ? ' ×' + k.n : '') + '</div><div class="panier-item-prix" style="color:#c62828">−' + fmtPrix(k.remise) + '</div></div>';
            items.appendChild(d); tot.textContent = fmtPrix(Math.round(total * 100) / 100); window.AM19_PACK = k; } else window.AM19_PACK = null; } catch (e) {} return r; };
      nr.am19n = 1; try { renderPanier = nr; } catch (e) {} window.renderPanier = nr; try { nr(); } catch (e) {} }
    if (typeof envoyerDevis === 'function' && !envoyerDevis.am19n) { var oe = envoyerDevis; var ne = function () { if (window.AM19_PACK) { try { panier.push({ id: 'pack-noel', nom: 'REMISE Pack Noël Bois de chauffage -10 %', ref: 'NOEL', prix: -window.AM19_PACK.remise }); var r = oe.apply(this, arguments); panier.pop(); return r; } catch (e) {} } return oe.apply(this, arguments); };
      ne.am19n = 1; try { envoyerDevis = ne; } catch (e) {} window.envoyerDevis = ne; }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(brancher, 300); }); else setTimeout(brancher, 300);
  /* bandeau Bois */
  function bandeau() { if (typeof FAMILLE_ID === 'undefined' || ['tronconneuses', 'epi'].indexOf(FAMILLE_ID) < 0 || document.getElementById('am19-noel')) return;
    var g = document.getElementById('filtres-zone') || document.getElementById('catalogue-grid'); if (!g) return;
    var d = document.createElement('div'); d.id = 'am19-noel';
    d.style.cssText = 'background:linear-gradient(90deg,#1b5e20,#c62828);color:#fff;border-radius:12px;margin:10px 0 14px;padding:12px 16px;text-align:center;font-weight:800;font-size:17px;box-shadow:0 2px 8px rgba(0,0,0,.15)';
    d.innerHTML = '🎄 PACK NOËL BOIS DE CHAUFFAGE : tronçonneuse ECHO + casque + gants = <span style="background:#fff;color:#c62828;border-radius:6px;padding:1px 8px">-10 % sur le tout</span><div style="font-size:12px;font-weight:600;margin-top:4px;opacity:.95">Mettez les 3 dans le panier, la remise se calcule toute seule · jusqu\'au 24 décembre 2026</div>';
    g.parentNode.insertBefore(d, g); }
  var n = 0, t = setInterval(function () { n++; bandeau(); if (document.getElementById('am19-noel') || n > 30) clearInterval(t); }, 400);
})();


/* Boutons de filtre vides : un bouton qui ne donne aucun produit est masqué (marque sans article, catégorie vide) */
(function () {
  if (typeof FAMILLE_ID === 'undefined') return;
  var Q = FAMILLE_ID === 'quads';
  function n() { return document.querySelectorAll('.product-card').length; }
  function sonde() {
    var z = document.getElementById('filtres-zone'); if (!z || typeof appliquerFiltres !== 'function') return;
    var bs = [].slice.call(z.querySelectorAll('.filtre-btn')), tous = bs.filter(function (b) { return /^(tous|tout|toutes)$/i.test(b.textContent.trim()); })[0];
    if (tous) { if (!tous.classList.contains('active')) return; }
    else if (z.querySelector('.filtre-btn.active')) return; /* le client a déjà choisi un filtre : on ne touche à rien */
    var y = window.scrollX, yy = window.scrollY;
    bs.forEach(function (b) {
      if (b === tous || b.onclick || b.getAttribute('onclick') || b.getAttribute('href')) return;
      var cache = b.style.display === 'none'; if (cache && !b.dataset.am19vide) return;
      b.style.display = ''; b.click(); var c = n();
      if (Q || !tous) { if (b.classList.contains('active')) b.click();
        if (!Q && b.classList.contains('active')) { try { filtreActif = 'all'; } catch (e) {} b.classList.remove('active'); try { appliquerFiltres(); } catch (e) {} } }
      else tous.click();
      if (!c) { b.style.display = 'none'; b.dataset.am19vide = '1'; } else { delete b.dataset.am19vide; }
    });
    if (tous && !tous.classList.contains('active')) tous.click();
    if (typeof appliquerFiltres === 'function') try { appliquerFiltres(); } catch (e) {}
    window.scrollTo(y, yy);
  }
  function go() { setTimeout(sonde, 3500); setTimeout(sonde, 9000); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
})();

/* Frais de port : 17 € TTC en dessous de 100 € d'achat, offert dès 100 € (petits colis ; pas sur les grosses machines) */
(function () {
  if (typeof FAMILLE_ID === 'undefined' || ['quads', 'autoportes', 'micro-tracteurs', 'remorques', 'motoculteurs'].indexOf(FAMILLE_ID) >= 0) return;
  var PORT = 17, SEUIL = 100;
  function sousTotal() { var t = 0; try { panier.forEach(function (p) { t += +p.prix || 0; }); if (window.AM19_PACK) t -= window.AM19_PACK.remise || 0; } catch (e) {} return t; }
  function fp(v) { return (typeof fmtPrix === 'function') ? fmtPrix(v) : v.toFixed(2).replace('.', ',') + ' €'; }
  function installe() {
    if (typeof renderPanier !== 'function' || renderPanier.am19port || typeof panier === 'undefined') return;
    var or = renderPanier;
    var nr = function () {
      var r = or.apply(this, arguments);
      try { var el = document.getElementById('panier-total'), box = el && el.parentNode; if (!box) return r;
        var ln = document.getElementById('am19-port');
        if (!ln) { ln = document.createElement('div'); ln.id = 'am19-port'; ln.style.cssText = 'font-size:13px;color:#555;margin:-8px 0 12px;text-align:right'; box.parentNode.insertBefore(ln, box.nextSibling); }
        var t = sousTotal();
        if (!panier.length) { ln.textContent = ''; }
        else if (t < SEUIL) { el.textContent = fp(t + PORT); ln.innerHTML = 'dont frais de port ' + fp(PORT) + ' · <b>port offert dès ' + SEUIL + ' €</b> (encore ' + fp(SEUIL - t) + ')'; }
        else { ln.innerHTML = '<b style="color:#1b7e3c">🚚 Port offert</b>'; }
      } catch (e) {}
      return r; };
    nr.am19port = 1; try { renderPanier = nr; } catch (e) {} window.renderPanier = nr;
    if (typeof envoyerDevis === 'function' && !envoyerDevis.am19port) { var oe = envoyerDevis;
      var ne = function () { var t = sousTotal(); if (panier.length && t < SEUIL) { panier.push({ nom: 'Frais de port (offerts dès ' + SEUIL + ' €)', ref: 'PORT', prix: PORT });
          try { return oe.apply(this, arguments); } finally { panier.pop(); } } return oe.apply(this, arguments); };
      ne.am19port = 1; try { envoyerDevis = ne; } catch (e) {} window.envoyerDevis = ne; }
    try { nr(); } catch (e) {}
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(installe, 1800); }); else setTimeout(installe, 1800);
})();

/* Prix : toujours 2 chiffres après la virgule quand il y a des centimes (478,80 € et non 478,8 €) */
(function () {
  try { if (typeof fmtPrix !== 'function' || fmtPrix.am19) return;
    var nf = function (p) { var v = +p; if (!isFinite(v)) return p + ' €'; var c = Math.round(v * 100) % 100 !== 0;
      return new Intl.NumberFormat('fr-FR', { minimumFractionDigits: c ? 2 : 0, maximumFractionDigits: 2 }).format(v) + ' €'; };
    nf.am19 = 1; try { fmtPrix = nf; } catch (e) {} window.fmtPrix = nf;
  } catch (e) {}
})();

/* Paiement en ligne (PayPal / carte / 4X) */
(function () { if (window.AM19_PPL) return; window.AM19_PPL = 1; var s = document.createElement("script"); s.src = "am19-paypal.js?v=20261103"; (document.head || document.documentElement).appendChild(s); })();
