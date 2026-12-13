# RoMaker: plán (2026-12-02)

**Cíl (vlastník, 2026-12-02):** RoMaker má být natolik vytrénovaný, aby z **jednoho promptu** udělal celou
Roblox hru. Modely, animace, UI, mapu, skripty, zvuky, testy i přípravu k vydání si udělá sám.
„Vytrénovaný“ znamená po vzoru RoAutomation: každá role má svou stránku agenta a do ní se zapisují lekce
z tvých hodnocení.

**Priorita od 2026-12-07 (vlastník):** „nemusí to být přes noc, chci aby AI dosahovalo co nejlepších výsledků.“
Kvalita výsledku má přednost před během přes noc. Body o nočním běhu (64, 79, 80) jsou volitelné. Benchmark (79)
zatím ne. Napřed:
1. **Reference všude:** knihovna obrázků `library/ref-images` (každý obrázek z chatu, reference her, pack zvířat),
   nástroje `find_references` / `save_reference`, záložka Reference › Pictures. ✅ 2026-12-07
2. **Poučení v agentech:** lekce z Throw Spear a Snap for Animals ve stránkách `library/team/*.md`. ✅ 2026-12-07
3. **Skilly se stylovou biblí s čísly:** první je `romaker-stud-animals` (176 zvířat změřeno, builder, skóre proti
   referenci, 6 zvířat z packu otestováno). ✅ 2026-12-07 Další styly stejným postupem (UI, mapy).
4. **Kritik proti referencím + druhý názor:** skóre z obrázku vedle reference, Gemini Flash jako druhé oko.
5. **Kalibrace kritika podle tvých hodnocení** (34 + 58): kde se skóre a tvoje 👍/👎 rozcházejí, upraví se pravidla.

Každá vlna končí buildem a kontrolou v appce. Čísla jsou z obou seznamů (1–30 první, 31–60 druhý),
aby se na ně dalo odkazovat.

## Vlna A: rozběhnuté
- **Modeling** místo VFX: chat s agentem Modeler (z RoAutomation), velký 3D náhled, galerie modelů, kontrolní lišta.
- **Animace jako přehrávač:** galerie klipů a velká scéna s přehráváním. Editor zůstane v kódu.
- `npm test` (30) a **Doktor** (28).

## Vlna B: mozek (bez něj jeden prompt nejde)
- 32 Tým agentů se stránkami · 31 Režisér (Director) · 35 Tabule fází · 37 Autopilot / zastavení na schválení
- 1 Plán hry · 2 Karta hry · 3 + 36 Zálohy a checkpointy · 33 + 58 Učení z hodnocení · 34 Kritik

## Vlna C: znalosti
- 38 Knihovna hotových systémů · 39 + 4 Plány žánrů a šablony · 40 Stylové sady · 41 Čísla hry · 54 Simulace ekonomiky

## Vlna D: tvorba
- 43 UI designér · 44 Stavitel mapy · 45 Modeler v pipeline · 46 Animátor v pipeline · 47 + 25 Zvuky
- 48 + 20 Ikony a thumbnaily · 49 Texty a překlady · 50 Generátory Robloxu · 24 Správce nahrávání

## Vlna E: ověřování (aby to zvládlo samo)
- 51 + 13 Testovací bot a scénáře · 14 Výkon · 15 Mobil · 52 Vizuální kontrola · 53 Prvních 60 sekund
- 16 + 55 Schránka chyb a opravná smyčka · 12 Bezpečnost skriptů

## Vlna F: nástroje pro Studio
- 7 Build s plánem · 8 Co se změnilo · 9 Skripty · 10 Strom place · 11 Správné Studio

## Vlna G: vydání a živá hra
- 17 Kontrola před vydáním · 18 Changelog · 19 Game passy a produkty · 21 Živé přepínače · 22 Analytika
- 23 DataStore · 60 Závěrečná zpráva

## Vlna H: appka a trénink
- 5 Ctrl+K · 6 Hledání · 29 Upozornění · 30 Instalátor a aktualizace · 26 „Použito v“ · 27 Licence
- 56 Benchmark promptů · 57 Tréninkový režim · 59 Rozpočet · 42 Rozbor úspěšných her

---

## Seznam 1 (app jako celek)
1 Plán hry · 2 Karta hry · 3 Záloha place před Build · 4 Šablony her · 5 Ctrl+K · 6 Hledání ·
7 Build s plánem · 8 Co se změnilo v place · 9 Prohlížeč skriptů · 10 Strom place · 11 Hlídání správného Studia ·
12 Bezpečnost skriptů · 13 Testovací scénáře · 14 Výkon · 15 Mobil · 16 Schránka chyb ·
17 Kontrola před vydáním · 18 Changelog · 19 Game passy · 20 Ikona a thumbnaily · 21 ConfigService ·
22 Analytika · 23 DataStore · 24 Správce nahrávání · 25 Zvuky · 26 Použito v · 27 Licence ·
28 Doktor · 29 Upozornění · 30 Instalátor a `npm test`

## Seznam 2 (hra z jednoho promptu)
31 **Režisér:** prompt → brief → fáze → specialisté → kontrola → zpráva. Políčko v Overview spustí celou pipeline.
32 **Tým agentů se stránkami:** Director, Game designer, World builder, Scripter, UI designer, Modeler,
   Animator, Sound designer, Critic, QA tester. Každý v `library/agents/<role>.md`.
33 **Učení z hodnocení:** 👍/👎 a komentář u výsledku se zapíše jako lekce do stránky agenta. Coach je jednou za čas shrne do pravidel.
34 **Kritik:** hodnotí výstup každé fáze (screenshoty, rendery, reporty) proti briefu a stylu, známka 1–10, pro projití 8, a vrací konkrétní opravy.
35 **Tabule fází:** Design → Mapa → Systémy → UI → Modely → Animace → Zvuk → Playtest → Polish, se stavem, výstupem, časem a cenou. Každá fáze jde spustit znovu.
36 **Checkpoint po každé fázi:** záloha place. Když fáze selže, vrátí se jen ona.
37 **Autopilot, nebo zastavení** po designu či po první hratelné verzi. Nastavíš si sám.
38 **Knihovna ověřených systémů (Luau):** ukládání dat, měna, obchod, inventář, peti, rebirth, questy, žebříčky,
   hitboxy, kola, tutoriál. Otestované a popsané, takže Scripter skládá místo psaní od nuly.
39 **Plány žánrů:** core loop, potřebné systémy, obrazovky UI, rozvržení mapy, monetizace a první session pro každý žánr.
40 **Stylové sady:** paleta, materiály, světlo, fonty a vzhled UI, jednotně pro mapu, UI i modely.
41 **Čísla hry:** ekonomika, ceny a křivky postupu jako tabulka, ne jen text.
42 **Rozbor úspěšných her** z veřejných informací: proč fungují, pro inspiraci, bez kopírování.
43 **UI designér a UI kit:** HUD, obchod, inventář, nastavení a tutoriál, rozvržení pro mobil a PC, kontrola screenshotem.
44 **Stavitel mapy:** zóny, cesty, spawn, terén a světlo z rozvržení, s modely z knihovny a kontrolou pohledem shora.
45 **Modeler v pipeline:** vyrobí potřebné modely ze seznamu v rozpočtu a nahraje je a vloží do hry.
46 **Animátor v pipeline:** potřebné R6 animace hry (idle, běh, útoky, emoty) přes skill romaker-animator, s kontrolou check.mjs, nahráním a napojením na skripty.
47 **Zvukař:** SFX a hudba pro každou událost, hlasitosti a napojení na události.
48 **Ikony a thumbnaily** hry, itemů a petů podle stylové sady.
49 **Texty a překlady:** texty ve hře, tutoriál, popisy a LocalizationTable (cs/en/es/pt).
50 **Generátory Robloxu** (generate_mesh / material / texture ve Studio MCP), když Blender není potřeba.
51 **Testovací bot:** prochází core loop (spawn → sběr → nákup → upgrade) a hlásí, kde se zasekl.
52 **Vizuální kontrola:** screenshoty klíčových míst. Kritik hledá prázdnou mapu, létající party a rozbité UI.
53 **Prvních 60 sekund:** čas do první odměny a počet kliků do prvního nákupu.
54 **Simulace ekonomiky** před stavbou: čas do rebirthu, výdělky, místa, kde se grindí moc.
55 **Opravná smyčka:** chyby a neprošlé testy jdou s logem zpět správnému agentovi, dokud není zeleno (max N kol).
56 **Benchmark:** 10 pevných promptů na celé hry, pouštěné pravidelně. Hodnotí se hratelnost, chyby, známka Kritika, čas a cena, takže je vidět, jestli se RoMaker zlepšuje.
57 **Tréninkový režim:** cvičné úkoly (pet, obchod, útok mečem), tvoje rychlé hodnocení a zapsané lekce.
58 **Stránka lekcí:** co se který agent naučil. Špatnou lekci jde vypnout.
59 **Rozpočet času a peněz** na hru a model podle agenta (levný na jednoduché, silný na režiséra).
60 **Závěrečná zpráva:** screenshoty, co je hotovo, co chybí, známé chyby, další kroky a video z testovacího bota.

## Seznam 3 (před první hrou, 2026-12-02)
Pořadí: A musí být hotové, než hra poběží přes noc sama. B udělá z výsledku hratelnou hru. C je kvalita a trénink.

**A: aby noc doběhla sama a nic se neztratilo**
61 **Záloha práce v gitu** před nocí. Zatím není nic commitnuté a přes noc pracuje víc sezení najednou.
62 **Doktor** (28): jedno tlačítko zkontroluje Studio MCP, to správné Studio, pluginy Eclipse a Moon, Blender, Node, disk a klíče.
63 **Pokračování po pádu:** Režisér naváže od poslední hotové fáze po pádu appky, Studia nebo po limitu. (1. 12. ve 21:03 spadlo 5 sezení najednou.)
64 **Rozpočet na noc** (59): strop na čas a cenu za hru i za fázi. Po překročení se běh zastaví a zapíše proč.
65 **Ukládání place hry:** trvalé svolení jen pro place, který RoMaker sám vytvořil (`games/<id>/`). Bez něj pád Studia v noci smaže všechno. Rozhoduje vlastník.
66 **Studio při běhu bez dozoru:** před screenshotem obnovit okno bez fokusu, protože minimalizované Studio dává černé snímky. Video nahrávat až po načtení hry, jinak zachytí jen loading screen.
67 **Ranní zpráva** (60) a **upozornění** (29): screenshoty, video z testu, známka Kritika, co je hotovo a co čeká na vlastníka.

**B: aby první hra byla hratelná**
68 **R6 v pipeline natvrdo:** zkontrolovat typ avatara, do nastavení R6 použít StarterCharacter. Animátor sám napojí idle, chůzi a běh (postup v `library/team/animator.md`).
69 **Fronta nahrávání** (24): co nahrává jen vlastník (animace, modely, obrázky), se sbírá na seznam „ráno nahrát“. Ve Studiu mezitím jedou dočasná ID a po nahrání se nová ID samy dosadí do skriptů.
70 **Knihovna ověřených systémů** (38), aspoň: ukládání dat, měna, obchod, inventář, žebříček, tutoriál.
71 **Plán žánru pro první hru** (39): core loop, obrazovky, mapa a čísla jednoho vybraného žánru.
72 **Testovací bot** (51): projde spawn → sběr → nákup → upgrade a hlásí, kde se zasekl.
73 **Opravná smyčka** (55): chyba z konzole nebo neprošlý test jde s logem zpět Scripterovi, nejvýš 3 kola.
74 **Vizuální kontrola Kritikem** (52): prázdná mapa, létající díly, rozbité UI, postava zapadlá v zemi.
75 **Stylová sada** (40): jedna paleta, materiály, světlo a fonty pro mapu, UI i modely.

**C: kvalita a trénink**
76 **Prvních 60 sekund** (53): čas do první odměny a počet kliků do prvního nákupu.
77 **Výkon a mobil** (14, 15): počet dílů a skriptů, FPS, UI na telefonu.
78 **Lekce z 2. 12. do stránek agentů:**
   - Eclipse pózuje přes Motor6D.C0.
   - Hráč má R15, dokud se nenastaví R6.
   - Moon chce HumanoidRootPart jako PrimaryPart.
   - Video nahrávat až po načtení hry.
79 **Benchmark** (56): tři pevné prompty, každou noc jeden, aby bylo vidět zlepšení.
80 **Tlačítko „Péct přes noc“** v Režisérovi spojí do jednoho autopilot bez zastavení, rozpočet, pokračování po pádu a ranní zprávu.
