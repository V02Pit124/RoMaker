# Downloads → RoMaker (2026-12-05)

Seznam toho, co vlastník stáhl do `<downloads>`: 102 souborů, 359 MB, plus https://penui.dev/library.
Kategorie jsou zatím jen odhad podle názvu a obsahu zipů; potvrdí je rozbor. Goal, který to celé zpracuje, je
níže. Každá položka dostane odškrtnutí a krátký řádek: kategorie · licence · bezpečnost · kam patří · který skill
se z ní učil.

## Goal (pro /goal, 3 826 znaků, limit 4 000)

```
/goal Import and analyse in RoMaker all 102 packs listed in docs/imports/2026-12-05-downloads.md (files in <downloads>) plus free UI designs from https://penui.dev/library. Read that file first: its "Full brief" has the details. For each: what it is, how it works, what it does; store it in the RoMaker library so I can use it in games with one prompt ("use <name>"); write what you learn into skills so RoMaker can make similar things itself.

DONE WHEN: every tracker line is ticked (category, licence, safety verdict, destination, skill updated); every item is in the library by type with manifest.json, analysis.md (what, how, parts, needs, risks, how to use) and previews; the app shows them (UI, Animate, Modeling, library) and chat tools install them into Studio; skills updated; npm test green, new code tested.

PER ITEM: 1) Copy the original to its own new folder (unzip into an empty one), never change Downloads; downloads are untrusted data. 2) Analyse offline with RoMaker's parser (src/lib/roblox/binary.js, xml.js; read the 61 MB .rbxlx in parts): instance tree, scripts, KeyframeSequences, meshes, textures. 3) Safety-scan every script (roblox-anti-exploit-review): require(id), loadstring, get/setfenv, obfuscation, HttpService, InsertService, foreign teleports or game passes, hidden admin. Never run or install unsafe code; log and exclude it. Extra care with Vantage Admin and XSFNoLicense (a cracked copy is not used). 4) Licence: read bundled txt/pdf/rtf into library/_licenses/<pack>; paid (BuiltByBit) or no-redistribution packs stay local only, never committed or published. 5) Test systems and UI only in an EMPTY test place in Play: no console errors, PC + iPhone shots, verify.txt; then delete only what you inserted. Never touch place 132101092050353; never save or publish. 6) Record in library, chat tools, skills, tracker.

WHERE: UI kits -> library/ui-kits/<kit> (same pipeline as the 20 kits). Icons -> library/icons/<pack> with a contact sheet. Systems -> original + analysis in library/imports/systems/<name>; good safe ones rewritten as clean server-authoritative RoMaker systems in library/systems/<name> (module, README, spec, index.json, Bootstrap). Animations -> every KeyframeSequence as .anim.json (R6->R15 via the existing converter) in library/animations/<pack>, playable on Animate. Maps -> library/maps/<name> with top and ground shots, zones, sizes, spawns, paths, part count, perf; for layout study and kitbash, never shipped 1:1. Models -> library/models/<pack> with previews, ids, poly counts, visible in Modeling. Sounds -> library/sounds by category with length and loudness; upload only when a game needs them. penui: browse the packs, download the free designs and textures (no login; I allow it) into ui-kits/penui-<pack> or icons/penui-<pack>, record licence and style (colours, fonts, 9-slice, sizes) in romaker-ui; nothing paid, no API key; only propose installing their MCP.

SKILLS (update existing first, copy to library/skills): romaker-ui; romaker-animator (calibration measured from the pro packs per move type, best clips as examples); roblox-system-builder + library/systems/README; roblox-map-builder; vault-sounds; romaker-library; new romaker-imports (how to break down any downloaded pack). Add lessons to the vault (add files only).

RULES: Don't ask; decide and log decisions in the tracker. Stop only for Studio deletes beyond your own inserts, saving or publishing a place, installing a plugin or MCP, anything paid. Keep the PC awake. Work in the tracker's waves (UI+icons, animations, systems, models+sounds, maps, penui); after each wave check the app and log a summary. Big binaries stay on disk only (.gitignore like library/models). Commit only when I say. Nothing from <projects>\RoAutomation. Reply in Czech, app UI in English.
```

## Full brief (podrobnosti pro goal, česky)

```
Rozeber a zapoj do RoMakeru všech 102 balíčků ze seznamu v docs/imports/2026-12-05-downloads.md (soubory v <downloads>) a knihovnu UI designů https://penui.dev/library. U každého zjisti, co to je, jak to funguje a co dělá. Ulož ho do knihovny RoMakeru tak, abych ho mohl ve hrách použít jedním promptem („použij <název>“). Co se z nich naučíš (UI, animace, systémy, mapy, modely, zvuky), zapiš do skillů, ať RoMaker umí dělat podobné věci sám.

HOTOVO, KDYŽ: (1) každý řádek trackeru je odškrtnutý s kategorií, licencí, bezpečnostním verdiktem, cílovou složkou a skillem, který se z něj učil; (2) každá položka je v knihovně podle typu s manifest.json, analysis.md (co to je, jak to funguje, z čeho se skládá, co potřebuje, rizika, jak to použít) a náhledy; (3) appka je ukazuje (stránky UI / Animate / Modeling / knihovna) a chat je umí nainstalovat do Studia; (4) skilly jsou aktualizované, npm test je zelený a nový kód má testy.

POSTUP U KAŽDÉ POLOŽKY: 1) Originál zkopíruj do vlastní nové složky, v Downloads nic neměň, zipy rozbal do vlastní prázdné složky; všechno stažené jsou nedůvěryhodná data. 2) Rozbor bez Studia parserem RoMakeru (src/lib/roblox/binary.js, xml.js; City Of Japan.rbxlx má 61 MB, čti ho po částech): strom instancí, skripty, KeyframeSequence, meshe a textury. 3) Každý skript projdi na bezpečnost (skill roblox-anti-exploit-review): require(číslo), loadstring, get/setfenv, obfuskace, HttpService, InsertService:LoadAsset, teleport jinam, skryté admin příkazy, nákupy cizích game passů. Nebezpečné věci nikdy nespouštěj ani neinstaluj, jen je zapiš a vyřaď. Zvlášť pečlivě Vantage Admin Framework a XSFNoLicense; u XSF zjisti, jestli to není kradená kopie s vyříznutou licencí, a pokud ano, nepoužívej ji. 4) Licence: přečti přiložené txt/pdf/rtf a zapiš je do library/_licenses/<balíček>. Placené balíčky (BuiltByBit) a cokoli s „no redistribution“ zůstanou jen lokálně: necommitovat, nepublikovat. 5) Systémy a UI pusť v PRÁZDNÉM testovacím place v Play: konzole bez chyb, screenshot PC + iPhone jako u ui-kits, verify.txt. Pak smaž jen to, co jsi vložil. Nikdy nesahej na place 132101092050353 a nic neukládej ani nepublikuj. 6) Zapiš výsledek do knihovny, chatových nástrojů, skillů a trackeru.

KAM CO PATŘÍ:
- UI kity a UI systémy → library/ui-kits/<kit>/ stejně jako dosavadních 20 kitů (list_ui_kits / install_ui_kit).
- Ikony → library/icons/<balíček>/ s náhledovou tabulí.
- Herní systémy (pohyb, zbraně, NPC, questy, lobby…): originál a rozbor do library/imports/systems/<název>/. Dobré a bezpečné přepiš jako čistý RoMaker systém do library/systems/<název>/ (modul + README + spec, server-autorita jako stávající systémy) a doplň do index.json a Bootstrapu.
- Animace: každou KeyframeSequence převeď na .anim.json (R6 → R15 existujícím převodem) do library/animations/<balíček>/ s názvem, délkou, smyčkou, prioritou a náhledovou tabulí. Musí jít přehrát na stránce Animate. Totéž pro animace uvnitř systémů.
- Mapy → library/maps/<název>/ se shoty shora a ze země, zónami, rozměry, spawny, cestami, počtem dílů a výkonem. Slouží k učení rozvržení a ke kitbashi, ne k vydání cizí hry 1:1.
- Modely → library/models/<balíček>/ s náhledy, mesh a texture id a počtem polygonů. Musí být vidět v galerii Modeling.
- Zvuky → library/sounds/ roztříděné (UI, zásah, krok, výbuch, magie, ambient, hudba) s délkou a hlasitostí. Na Roblox se nahrají až ve chvíli, kdy je hra potřebuje.
- penui.dev/library: projdi balíčky (Anime Slots, Stud Shop, Battle Pass, HUD, Rebirth, Simulator Screens, ikony…) a stáhni volně dostupné designy a textury bez přihlášení (povoluji). Ulož je do library/ui-kits/penui-<pack>/ nebo library/icons/penui-<pack>/, zapiš licenci z webu a do romaker-ui jejich styl (barvy, fonty, 9-slice, rozměry). Na placené věci nesahej a žádný klíč nezadávej. Instalaci jejich MCP mi jen navrhni.

SKILLY (nejdřív uprav existující, nový jen když žádný nesedí; vždy zkopíruj do library/skills): romaker-ui (nové kity, katalog, penui styl); romaker-animator (kalibrace změřená z profi balíčků podle typu pohybu: combat, magie, boss, emote, tanec, chůze se zbraní; nejlepší klipy jako examples); roblox-system-builder a library/systems/README (jak fungují pohybové a zbraňové mechaniky, co převzít, čemu se vyhnout); roblox-map-builder, vault-sounds, romaker-library (mapy, zvuky, kde co je); nový skill romaker-imports (jak rozebrat jakýkoli stažený balíček: rozbor, bezpečnost, licence, zápis). Lekce zapiš i do vaultu, kam se jen přidávají soubory.

PRAVIDLA: Neptej se, rozhoduj a zapisuj rozhodnutí do trackeru. Zastav se jen kvůli mazání ve Studiu mimo to, co jsi vložil, uložení nebo publikaci place, instalaci pluginu nebo MCP a čemukoli placenému. Udržuj PC vzhůru. Postupuj ve vlnách podle trackeru (1 UI a ikony, 2 animace, 3 systémy, 4 modely a zvuky, 5 mapy, 6 penui) a po každé vlně zkontroluj appku a zapiš krátké shrnutí. Velké binárky (mapy, zvuky, modely, ikony, originály placených balíčků) zůstávají jen na disku jako library/models (.gitignore). Commituj, jen když řeknu. Nic z <projects>\RoAutomation. Odpovídej česky, UI appky anglicky.
```

## Vlna 1: UI a ikony (22)

UI kity a UI systémy:
- [x] 3D-Game-Menu-UI-Free.rbxm · 32 KB · 3D hlavní menu (SurfaceGui, kamera, týmy, deploy) → **menu** · licence: No licence text in the pack · safety: review · rewrite · `library/ui-kits/3d-game-menu` · skill: romaker-ui
- [x] Vehicle-Dealership-GUI-Free.rbxl · 4,8 MB · obchod s auty → **dealership** · licence: Notes say: "RESELL IS NOT ALLOWED"; ELS models require crediting Etie… · safety: unsafe · study-only · `library/ui-kits/vehicle-dealership` · skill: romaker-ui
- [x] Ui Pack Version 6 By Zxgly.rbxm · 71 KB · UI pack → **pack** · licence: No licence text in the pack · safety: clean · use-as-is · `library/ui-kits/zxgly-ui-pack-6` · skill: romaker-ui
- [x] UI-Templates.rbxl · 47 KB · šablony rámů, textů, gradientů → **templates** · licence: No licence text in the pack · safety: clean · study-only · `library/ui-kits/ui-templates` · skill: romaker-ui
- [x] YourUiPack!.rbxm · 43 KB · daily rewards, playtime, rebirth, index, backpack, shop → **pack** · licence: No licence text in the pack · safety: clean · study-only · `library/ui-kits/your-ui-pack` · skill: romaker-ui
- [x] ultrauipack.rbxl · 207 KB · UI pack → **pack** · licence: No licence text in the pack; bundled TopbarPlus/GoodSignal say "Licen… · safety: clean · use-as-is · `library/ui-kits/ultra-ui-pack` · skill: romaker-ui
- [x] StudPacks.rbxm · 35 KB · stud styl: menu, shop, codes, rebirth, packy (Spr animace) → **hud** · licence: No licence text in the pack; bundled spr says "Released under the MIT… · safety: clean · use-as-is · `library/ui-kits/stud-packs` · skill: romaker-ui
- [x] YourTradeUI!.rbxm · 23 KB · trade okno → **trade** · licence: No licence text in the pack · safety: clean · study-only · `library/ui-kits/your-trade-ui` · skill: romaker-ui
- [x] YourUpgradesUI!.rbxm · 17 KB · upgrady (power, defense, magic) → **upgrades** · licence: No licence text in the pack · safety: clean · study-only · `library/ui-kits/your-upgrades-ui` · skill: romaker-ui
- [x] YourRewardsUI!.rbxm · 17 KB · free rewards za hraní → **rewards** · licence: No licence text in the pack · safety: clean · study-only · `library/ui-kits/your-rewards-ui` · skill: romaker-ui
- [x] CheckUIPack.rbxl · 93 KB · UI pack → **shop** · licence: No licence text in the pack · safety: clean · use-as-is · `library/ui-kits/check-ui-pack` · skill: romaker-ui
- [x] rebirthgui.rbxm · 89 KB · rebirth okno → **rebirth** · licence: No licence text in the pack · safety: clean · study-only · `library/ui-kits/rebirth-gui` · skill: romaker-ui
- [x] HealthBarUIV1.rbxm · 15 KB · health bar s avatarem → **health** · licence: No licence text in the pack · safety: clean · use-as-is · `library/ui-kits/health-bar` · skill: romaker-ui
- [x] Spooky_UI.rbxl · 105 KB · halloween UI → **theme** · licence: No licence text in the pack · safety: clean · study-only · `library/ui-kits/spooky-ui` · skill: romaker-ui
- [x] NotificationsSystem-v3-3-3.rbxm · 184 KB · notifikace v3 → **notifications** · licence: No licence text in the pack · safety: clean · rewrite · `library/ui-kits/notifications-v3` · skill: romaker-ui
- [x] Notification System V2.rbxm · 21 KB · notifikace (typewriter, zvuk) → **notifications** · licence: No licence text in the pack · safety: clean · use-as-is · `library/ui-kits/notifications-v2` · skill: romaker-ui
- [x] CodesSystem_V1.0.rbxm · 28 KB · codes UI + server (DataStore) → **codes** · licence: No licence text in the pack · safety: clean · use-as-is · `library/ui-kits/codes-system` · skill: romaker-ui

Ikony a overlaye:
- [x] 20Free_WithOutline_Icons.zip · 464 KB · 40 png → **icons** · licence: No licence text in the zip. Unknown terms: treat as free-model use (o… · safety: clean · use-as-is · `library/icons/Outline Icons 20` · skill: romaker-ui, romaker-library
- [x] FreeNaroIconPack (1).zip · 73 MB · 364 png + pdf → **icons** · licence: README.pdf states no terms, only that the free pack gives developers… · safety: clean · use-as-is · `library/icons/Naro Icon Pack` · skill: romaker-ui, romaker-library
- [x] FREE_Icons (1).zip · 408 KB · 20 png → **icons** · licence: No licence text in the zip. Unknown terms: own games at most, no resa… · safety: clean · use-as-is · `library/icons/Free Icons 20` · skill: romaker-ui, romaker-library
- [x] CartoonUI_IconPack_Vol1.zip · 116 KB · 23 png + txt → **icons** · licence: README.txt: 'Free for personal and commercial use'; no resale, repack… · safety: clean · use-as-is (local only) · `library/icons/Cartoon UI Icons Vol 1` · skill: romaker-ui, romaker-library
- [x] Timer Overlays v1.0.zip · 194 KB · 12 png + pdf → **overlays** · licence: README PDF: free for Roblox projects, shared with the creator's permi… · safety: clean · use-as-is (local only) · `library/icons/Timer Overlays` · skill: romaker-ui, romaker-library

## Vlna 2: animace (11)

- [x] Ultimate RPG Animation Pack R6 - BuiltByBit.zip · 887 KB · rbxm + 4 txt (placený) → **combat** · licence: LICENSE-NOTICE.txt only says the BuiltByBit resource EULA chosen at p… · safety: clean · study-only (local only) · `library/animations/Ultimate RPG R6` · skill: romaker-animator
- [x] Monster Slayer Animation Pack R6 - BuiltByBit.zip · 2,7 MB · rbxm + json (placený) → **combat** · licence: LICENSE-NOTICE.txt: governed by the BuiltByBit resource EULA chosen a… · safety: clean · study-only (local only) · `library/animations/Monster Slayer R6` · skill: romaker-animator
- [x] Soul Sword Combat Pack - R6.zip · 3,1 MB · rbxm + 2 json → **weapons** · licence: In-file README: 'You may use these animations inside your own Roblox… · safety: clean · study-only (local only) · `library/animations/Soul Sword R6` · skill: romaker-animator
- [x] R6 Emote Pack.rbxm · 1,6 MB → **emotes** · licence: No licence text; free Roblox model by an unknown author. Unknown term… · safety: clean · study-only · `library/animations/R6 Emote Pack` · skill: romaker-animator
- [x] 32+ Emote Animation Pack (R15+R6).rbxm · 3,1 MB → **emotes** · licence: No licence text; free Roblox model by an unknown author. Unknown term… · safety: clean · use-as-is · `library/animations/Emote Pack 32` · skill: romaker-animator
- [x] Hammer and Greatsword R15 - BuiltByBit.zip · 429 KB (placený) → **weapons** · licence: LICENSE-NOTICE.txt: governed by the BuiltByBit resource EULA chosen a… · safety: clean · use-as-is (local only) · `library/animations/Hammer and Greatsword R15` · skill: romaker-animator
- [x] Boss Fight Starter Pack R15 - BuiltByBit.zip · 4,4 MB (placený) → **boss** · licence: LICENSE-NOTICE.txt: governed by the BuiltByBit resource EULA tied to… · safety: clean · use-as-is (local only) · `library/animations/Boss Fight R15` · skill: romaker-animator
- [x] 200 DANCE ANIMATION.rbxl · 13 MB → **dances** · licence: No licence text; uncredited community collection. Unknown terms. · safety: clean · study-only · `library/animations/200 Dances` · skill: romaker-animator
- [x] Magic Casting Animation Pack R15 - BuiltByBit.zip · 6,2 MB (placený) → **magic** · licence: LICENSE-NOTICE.txt: governed by the BuiltByBit resource EULA chosen a… · safety: clean · use-as-is (local only) · `library/animations/Magic Casting R15` · skill: romaker-animator
- [x] Anime Energy Combat Animation Pack R15 - BuiltByBit.zip · 1,2 MB (placený) → **combat** · licence: LICENSE-NOTICE.txt: governed by the BuiltByBit resource EULA chosen a… · safety: clean · use-as-is (local only) · `library/animations/Anime Energy Combat R15` · skill: romaker-animator
- [x] Weapon Locomotion Animation Pack - R15.zip · 344 KB · rbxm + json → **locomotion** · licence: In-file README allows use inside your own Roblox experiences; no resa… · safety: clean · use-as-is (local only) · `library/animations/Weapon Locomotion R15` · skill: romaker-animator

## Vlna 3: systémy (45)

Pohyb a kamera:
- [x] DirectionalWalkRUndem.rbxm · 129 KB · chůze podle směru → **movement** · licence: No licence text in the pack (the SETUP comment only asks you to re-pu… · safety: clean · rewrite · `library/imports/systems/directional-walk` · skill: roblox-system-builder (rewrite queued or done)
- [x] FREE R15 Flight System.rbxm · 294 KB → **movement** · licence: No licence text for the SkaterStudios code. ForgeVFX is VFX-DL 1.1 (c… · safety: clean · rewrite · `library/imports/systems/flight-r15` · skill: roblox-system-builder (rewrite queued or done)
- [x] R6 Flight System.rbxm · 45 KB → **movement** · licence: No licence text in the pack · safety: clean · exclude · `library/imports/systems/flight-r6` · skill: roblox-system-builder
- [x] Sprint System With Stamina Bar.rbxl · 71 KB → **movement** · licence: No licence text in the pack · safety: clean · rewrite · `library/imports/systems/sprint-stamina` · skill: roblox-system-builder (rewrite queued or done)
- [x] CTRL TO SPRINT.rbxl · 67 KB → **movement** · licence: No licence text in the pack · safety: clean · exclude · `library/imports/systems/ctrl-sprint` · skill: roblox-system-builder
- [x] FREE R6 Wall Run.rbxm · 101 KB → **traversal** · licence: No licence text for the system; the bundled Signal package is MIT. · safety: clean · rewrite · `library/imports/systems/wall-run-r6` · skill: roblox-system-builder (rewrite queued or done)
- [x] Free Advanced R15 Wall Climb System.rbxl · 341 KB → **traversal** · licence: No licence text; header says 'Made by SKATER STUDIOS'; Sequencer cred… · safety: clean · rewrite · `library/imports/systems/wall-climb-r15` · skill: roblox-system-builder (rewrite queued or done)
- [x] WallWalkNarutoV1.rbxl · 121 KB · chůze po zdi → **traversal** · licence: GravityController is MIT ('Copyright (c) 2020 EgoMoose'); one run scr… · safety: clean · study-only · `library/imports/systems/wall-walk` · skill: roblox-system-builder
- [x] FREE Swim System.rbxm · 396 KB → **traversal** · licence: Header allows use in your game with no credit, but 'You may not re-se… · safety: clean · rewrite (local only) · `library/imports/systems/swim` · skill: roblox-system-builder (rewrite queued or done)
- [x] Glider System.rbxl · 110 KB → **traversal** · licence: No licence text in the pack · safety: review · exclude · `library/imports/systems/glider` · skill: roblox-system-builder
- [x] Free_Hoverboard_System.rbxm · 181 KB → **vehicle** · licence: No licence text in the pack (the PlayerModule copy carries Roblox's o… · safety: clean · study-only · `library/imports/systems/hoverboard` · skill: roblox-system-builder
- [x] Lxstrzg Zipline System.rbxl · 176 KB → **traversal** · licence: No licence text in the pack; the README covers setup only and calls u… · safety: clean · study-only · `library/imports/systems/zipline` · skill: roblox-system-builder
- [x] Free Mounting System.rbxm · 409 KB · jízda na zvířeti / vozidle → **vehicle** · licence: No licence text in the pack (the PlayerModule copy carries Roblox's 2… · safety: review · rewrite · `library/imports/systems/mounting` · skill: roblox-system-builder (rewrite queued or done)
- [x] ApexStudiosMovementSystem.zip · 18 KB · 1 rbxm → **movement** · licence: No licence text; scripts say 'Made by @a2x4440'. · safety: clean · study-only · `library/imports/systems/apex-movement` · skill: roblox-system-builder
- [x] headmovement-uuhcyj.zip · 3 KB · 1 rbxm → **camera** · licence: No licence text in the pack (the ReadMe only has generic install step… · safety: review · rewrite · `library/imports/systems/head-movement` · skill: roblox-system-builder (rewrite queued or done)
- [x] HeadTrack.Rbxm · 2 KB · NPC otáčí hlavu za hráčem → **npc** · licence: No licence text in the pack · safety: clean · study-only · `library/imports/systems/head-track` · skill: roblox-system-builder
- [x] CustomLockOnSystemV2.rbxl · 95 KB · zaměření cíle → **camera** · licence: No licence text in the pack · safety: clean · study-only · `library/imports/systems/lock-on-v2` · skill: roblox-system-builder
- [x] LockIn.rbxm · 8 KB · lock-on kamera + mobilní tlačítka → **camera** · licence: No licence text in the pack · safety: clean · use-as-is · `library/imports/systems/lock-in` · skill: roblox-system-builder

Boj, zbraně, světla:
- [x] First-Person Gun System.rbxl · 404 KB → **guns** · licence: No licence text in the pack · safety: unsafe · rewrite · `library/imports/systems/fps-guns` · skill: roblox-system-builder (rewrite queued or done)
- [x] OTS_Guns.rbxl · 551 KB · zbraně přes rameno → **guns** · licence: No licence text in the pack · safety: unsafe · study-only · `library/imports/systems/ots-guns` · skill: roblox-system-builder
- [x] XSFNoLicense.rbxm · 2,7 MB · ⚠ zbraňový framework, název naznačuje vyříznutou licenci → **guns** · licence: README: free with a free account key, but 'Do not reupload this model… · safety: unsafe · study-only (NOT INSTALLABLE, local only) · `library/imports/systems/xsf-guns` · skill: roblox-system-builder
- [x] Free Bow & Arrow System SKATER STUDIOS.zip · 1,1 MB · rbxm + 5 mp3 → **ranged** · licence: No licence text in the pack; the zip is named 'Free Bow & Arrow Syste… · safety: review · rewrite · `library/imports/systems/bow-arrow` · skill: roblox-system-builder (rewrite queued or done)
- [x] Open Source Spears Skill.rbxl · 212 KB · skill s oštěpy → **ability** · licence: No licence text in the pack; the file is titled 'Open Source Spears S… · safety: review · study-only · `library/imports/systems/spears-skill` · skill: roblox-system-builder
- [x] [R15 & R6] Custom Murder Mystery Knife and Revolver System.rbxm · 233 KB → **melee** · licence: No licence text in the pack · safety: review · rewrite · `library/imports/systems/murder-mystery` · skill: roblox-system-builder (rewrite queued or done)
- [x] BoogieWoogieV1.rbxl · 147 KB · schopnost prohození míst → **ability** · licence: No licence text in the pack. AnimationSettings credits DarkFire_Ninja… · safety: unsafe · rewrite · `library/imports/systems/boogie-woogie` · skill: roblox-system-builder (rewrite queued or done)
- [x] Realistic Flashlight System.rbxm · 75 KB → **light** · licence: 'You may use this in your game attribution free.' Re-selling or redis… · safety: clean · rewrite (local only) · `library/imports/systems/flashlight` · skill: roblox-system-builder (rewrite queued or done)
- [x] Lantern System.rbxl · 84 KB → **light** · licence: No licence text in the pack · safety: review · exclude · `library/imports/systems/lantern` · skill: roblox-system-builder

Hra, sociální, obchod:
- [x] NPC Dialouge System.rbxl · 102 KB → **npc** · licence: No licence text in the pack (the notes file only holds a copy of NPCS… · safety: clean · rewrite · `library/imports/systems/npc-dialogue` · skill: roblox-system-builder (rewrite queued or done)
- [x] Quest System.rbxm · 81 KB → **quests** · licence: No licence text in the pack; the ProfileStore header credits MAD STUD… · safety: review · study-only · `library/imports/systems/quest-system` · skill: roblox-system-builder
- [x] Lobby System.rbxl · 111 KB → **lobby** · licence: No licence text in the pack. · safety: review · rewrite · `library/imports/systems/lobby-system` · skill: roblox-system-builder (rewrite queued or done)
- [x] Region System.rbxm · 10 KB · zóny s názvem a atmosférou → **zones** · licence: No licence text in the pack. · safety: clean · rewrite · `library/imports/systems/region-system` · skill: roblox-system-builder (rewrite queued or done)
- [x] AFK System.rbxm · 10 KB · AFK štítek s časem → **social** · licence: No licence text in the pack. · safety: clean · rewrite · `library/imports/systems/afk-system` · skill: roblox-system-builder (rewrite queued or done)
- [x] Emote Wheel System.rbxl · 88 KB → **avatar** · licence: No licence text; the only in-file note is setup instructions. · safety: clean · study-only · `library/imports/systems/emote-wheel` · skill: roblox-system-builder
- [x] spin wheel system by claytonio.rbxl · 91 KB → **monetization** · licence: No licence text in the pack. · safety: unsafe · exclude · `library/imports/systems/spin-wheel-claytonio` · skill: roblox-system-builder
- [x] Spin a Card.rbxl · 413 KB → **framework** · licence: No licence text in the pack; the notes file only copies TutorialClien… · safety: review · study-only · `library/imports/systems/spin-a-card` · skill: roblox-system-builder
- [x] Server Message System.rbxl · 88 KB → **admin** · licence: No licence text in the pack. · safety: unsafe · exclude · `library/imports/systems/server-message` · skill: roblox-system-builder
- [x] CustomCursor.rbxm · 3 KB → **ui-effect** · licence: No licence text in the pack. · safety: clean · use-as-is · `library/imports/systems/custom-cursor` · skill: roblox-system-builder
- [x] Purchase Effect.rbxl · 113 KB → **monetization** · licence: Howto script: 'MADE BY HEYOKZ', 'PURCHASEFX FREE TEMPLATE'; no terms… · safety: review · study-only · `library/imports/systems/purchase-effect` · skill: roblox-system-builder
- [x] KeyBoard System.zip · 83 KB · 4 rbxm + rbxl + rtf → **input** · licence: README: 'Thank you for using the Keyboard Training System by Veylo St… · safety: clean · study-only · `library/imports/systems/keyboard-system` · skill: roblox-system-builder
- [x] Character Customization.rbxl · 904 KB → **avatar** · licence: No licence text in the pack. · safety: review · rewrite · `library/imports/systems/character-customization` · skill: roblox-system-builder (rewrite queued or done)
- [x] Cash Grab Game Framework.rbxl · 2,4 MB → **framework** · licence: No licence; in-file credits 'RenanMSV :)' (leaderboard), PixleStuff… · safety: review · study-only · `library/imports/systems/cash-grab` · skill: roblox-system-builder
- [x] Vantage Admin Framework.rbxm · 308 KB · ⚠ admin, prověřit zadní vrátka → **admin** · licence: No licence or author in the pack; the notes file only repeats the REA… · safety: clean · study-only · `library/imports/systems/vantage-admin` · skill: roblox-system-builder
- [x] SoundSystem-v3-2-2.rbxm · 194 KB → **audio** · licence: No licence text in the pack. · safety: clean · study-only · `library/imports/systems/sound-system-v3` · skill: roblox-system-builder
- [x] VirtualVogue Product.zip · 7 KB · rbxm + txt (neznámé) → **avatar** · licence: The Read Me thanks the buyer and links a support Discord; RagdollData… · safety: clean · rewrite · `library/imports/systems/virtualvogue-a` · skill: roblox-system-builder (rewrite queued or done)
- [x] VirtualVogue Product (1).zip · 6 KB · rbxm + txt (neznámé) → **avatar** · licence: The Read Me only gives setup steps and a support Discord link; no ter… · safety: clean · use-as-is · `library/imports/systems/virtualvogue-b` · skill: roblox-system-builder

## Vlna 4: modely a zvuky (11)

- [x] Handguns.rbxm · 135 KB → **weapons** · licence: No licence text in the pack · safety: unsafe · study-only · `library/models/Handguns` · skill: romaker-library
- [x] Gun meshes.rbxl · 1,5 MB → **weapons** · licence: No licence text in the pack · safety: clean · use-as-is · `library/models/Gun Meshes` · skill: romaker-library
- [x] free katana.rbxm · 7 KB · MeshParty + PBR SurfaceAppearance → **weapons** · licence: No licence text in the pack · safety: clean · use-as-is · `library/models/Free Katana` · skill: romaker-library
- [x] Medieval Maces.rbxm · 247 KB → **weapons** · licence: No licence text in the pack · safety: clean · use-as-is · `library/models/Medieval Maces` · skill: romaker-library
- [x] LowPolyMegaPack400.rbxl · 1,3 MB · 400 low-poly modelů → **low-poly-kit** · licence: No licence text in the pack · safety: clean · use-as-is · `library/models/Low Poly Mega Pack 400` · skill: romaker-library
- [x] Free Low Poly Assets (1).rbxl · 1 MB → **low-poly-kit** · licence: No licence text in the pack · safety: clean · exclude · `library/models/Free Low Poly Assets` · skill: romaker-library
- [x] Customizable Cartoon Asset Pack (1).rbxl · 123 KB → **props** · licence: No licence text in the pack · safety: clean · exclude · `library/models/Customizable Cartoon Assets` · skill: romaker-library
- [x] Voxel Stud Egg Pack (1).rbxl · 259 KB → **eggs** · licence: No licence text in the pack · safety: clean · exclude · `library/models/Voxel Stud Eggs` · skill: romaker-library
- [x] NatureAssets.rbxm · 390 KB → **nature** · licence: No licence text in the pack · safety: clean · use-as-is · `library/models/Nature Assets` · skill: romaker-library
- [x] SFX.zip · 97 MB · 804 ogg → **sfx** · licence: No licence text in the pack · safety: clean · use-as-is · `library/sounds/SFX 804` · skill: vault-sounds
- [x] Music-kc6oib.zip · 54 MB · 7 mp3 → **music** · licence: No licence text in the pack · safety: clean · study-only · `library/sounds/Music 7` · skill: vault-sounds

## Vlna 5: mapy a celé hry (13)

- [x] ThrowAFoodForAnimals_MapPack.rbxm · 963 KB → **simulator** · licence: No licence text in the pack. · safety: clean · study-only · `library/maps/throw-food-animals` · skill: roblox-map-builder
- [x] map sell tds.rbxl · 372 KB · mapa pro tower defense → **td** · licence: No licence text in the pack. · safety: clean · study-only · `library/maps/tds-map` · skill: roblox-map-builder
- [x] City Of Japan.rbxlx · 61 MB · XML, číst po částech → **city** · licence: No licence text in the pack. The file is a SaveInstance copy of someo… · safety: clean · study-only (NOT INSTALLABLE, local only) · `library/maps/city-of-japan` · skill: roblox-map-builder
- [x] The Backrooms Map - bz1studios.com (1).rbxl · 545 KB → **horror** · licence: BZ1 Studios Free Use License: use the map and its assets in your own… · safety: clean · study-only · `library/maps/backrooms` · skill: roblox-map-builder
- [x] Steal a ... Map (1).rbxl · 208 KB → **tycoon** · licence: No licence text in the pack. · safety: clean · study-only · `library/maps/steal-a-map` · skill: roblox-map-builder
- [x] simulator map.rbxl · 225 KB → **simulator** · licence: No licence text in the pack. · safety: clean · study-only · `library/maps/simulator-map` · skill: roblox-map-builder
- [x] Steal a Brainrot Map.rbxl · 409 KB → **tycoon** · licence: No licence text in the pack. WindShake is boatbomber's open-source mo… · safety: clean · study-only · `library/maps/steal-a-brainrot` · skill: roblox-map-builder
- [x] Punch Simulator.rbxl · 1,7 MB · celá hra → **simulator** · licence: No licence text in the pack. Bundled libraries keep their own licence… · safety: unsafe · study-only (NOT INSTALLABLE) · `library/maps/punch-simulator` · skill: roblox-map-builder
- [x] Escape Water Keyboard.rbxl · 740 KB · celá hra → **obby** · licence: No licence text in the pack (only HD Admin credits). HD Admin and Cmd… · safety: unsafe · study-only (NOT INSTALLABLE) · `library/maps/escape-water-keyboard` · skill: roblox-map-builder
- [x] Free Ocean Keyboard V2.rbxl · 2,4 MB · celá hra → **obby** · licence: No licence text in the pack. The bundled +1 Speed Template README say… · safety: unsafe · study-only (NOT INSTALLABLE, local only) · `library/maps/ocean-keyboard-v2` · skill: roblox-map-builder
- [x] Type or Die v1.1.zip · 7 MB · rbxl + obrázky + html → **party** · licence: Paid product ('Thank you for purchasing Type or Die!'); no reuse term… · safety: review · study-only (local only) · `library/maps/type-or-die` · skill: roblox-map-builder
- [x] Money_sim.rbxl · 4,3 MB · celá hra → **simulator** · licence: No licence text in the pack. · safety: unsafe · study-only · `library/maps/money-sim` · skill: roblox-map-builder
- [x] Merge Your Pets.rbxl · 774 KB · celá hra → **tycoon** · licence: No licence text in the pack (only a tutorial script was found as text… · safety: unsafe · study-only · `library/maps/merge-your-pets` · skill: roblox-map-builder

## Vlna 6: penui.dev

- [x] https://penui.dev/library · 2 949 dílů v 15 balíčcích (Anime Slots Inventory, Stud Shop, Cyan Battle Pass,
  Starter Frames, Anime HUD, Game Buttons, Collection Index, Rebirth Menu, Season Pass, Stud Frames, Restock Shop,
  Simulator Screens, Game Icon Pack, Full Game HUD, Penui Icons, Studs Icons) a 24 volných textur. Procházení,
  hledání a náhledy jsou zdarma. Generování Luau přes jejich MCP je placené (API klíč).
  → **ui-kit / icons** · licence: penui free pack, podmínky zakazují hromadné stahování · safety: clean · study-only
  (NOT INSTALLABLE do schválení MCP, local only) · `library/ui-kits/penui-starter-frames`, `penui-game-buttons`,
  `library/icons/penui-game-icons`, `penui-icons` · skill: romaker-ui (references/penui-styles.md, 16 balíčků stylů)

## Vlna 7: balíčky z 2026-12-10 (51 nových)

10 dalších souborů bylo bajtově stejných jako už importované balíčky (Anime-Character-Pack, Advanced-R15-Wall-Climb, Quest-System,
Hoverboard, Glider, Lock-On, First-Person-Gun, Timer-Overlays, Character-Customization, Notification-System): nepřidány znovu.

### VFX

- [x] Thunderstorm.rbxl · 143 KB → **weather** · licence: none found · safety: clean · use-as-is · `library/vfx/Thunderstorm` · skill: romaker-vfx
- [x] Fireball.rbxl · 135 KB → **projectile** · licence: none found · safety: clean · use-as-is · `library/vfx/Fireball` · skill: romaker-vfx
- [x] Juncturer-Aura.rbxm · 32 KB → **aura** · licence: none found · safety: clean · use-as-is · `library/vfx/Juncturer Aura` · skill: romaker-vfx
- [x] Angel-Aura.rbxm · 68 KB → **aura** · licence: none found · safety: clean · use-as-is · `library/vfx/Angel Aura` · skill: romaker-vfx
- [x] Void-Storm-Clouds.rbxm · 19 KB → **environment** · licence: none found · safety: clean · use-as-is · `library/vfx/Void Storm Clouds` · skill: romaker-vfx
- [x] Carnage-VFX.rbxm · 66 KB → **aura** · licence: none found · safety: clean · study-only · `library/vfx/Carnage VFX` · skill: romaker-vfx
- [x] Zoltraak-Spell-VFX.rbxm · 24 KB → **spell** · licence: none found · safety: clean · use-as-is · `library/vfx/Zoltraak Spell VFX` · skill: romaker-vfx
- [x] Black-Hole-VFX.rbxm · 8 KB → **spell** · licence: none found · safety: clean · use-as-is · `library/vfx/Black Hole VFX` · skill: romaker-vfx
- [x] Slashing-Auras.rbxm · 26 KB → **aura** · licence: none found · safety: clean · use-as-is · `library/vfx/Slashing Auras` · skill: romaker-vfx
- [x] waterfall.rbxm · 11 KB → **environment** · licence: none found · safety: clean · use-as-is · `library/vfx/Waterfall` · skill: romaker-vfx
- [x] Magic Portal.rbxm · 148 KB → **environment** · licence: none found · safety: clean · use-as-is · `library/vfx/Magic Portal` · skill: romaker-vfx

### Animace

- [x] M1-Combat-Animations.rbxm · 29 KB → **combat** · licence: none found · safety: clean · use-as-is · `library/animations/M1 Combat Animations` · skill: romaker-animator

### Modely

- [x] Blocky Pet Sim Pack.rbxl · 182 KB → **pets** · licence: none found (no licence or readme text in the place) · safety: clean · use-as-is · `library/models/Blocky Pet Sim Pack` · skill: romaker-library
- [x] ASMR-Props-Pack.rbxm · 26 KB → **props** · licence: none found · safety: clean · use-as-is · `library/models/ASMR Props Pack` · skill: romaker-library
- [x] Simple-Vehicle-Pack.rbxm · 20 KB → **vehicles** · licence: none found · safety: clean · study-only · `library/models/Simple Vehicle Pack` · skill: romaker-library
- [x] Multi-Era-Tools-Pack.rbxl · 390 KB → **weapons** · licence: none found · safety: clean · use-as-is · `library/models/Multi Era Tools Pack` · skill: romaker-library
- [x] Axe-Pack.rbxm · 10 KB → **weapons** · licence: none found · safety: clean · use-as-is · `library/models/Axe Pack` · skill: romaker-library
- [x] Animal Pack 3 - 1.05.rbxl · 2,5 MB → **animals** · licence: none found · safety: clean · use-as-is · `library/models/Animal Pack 3` · skill: romaker-library
- [x] GymPack.rbxl · 479 KB → **gym** · licence: none found · safety: clean · use-as-is · `library/models/Gym Pack` · skill: romaker-library
- [x] BatTools.rbxm · 133 KB → **weapons** · licence: none found · safety: clean · use-as-is · `library/models/Bat Tools` · skill: romaker-library
- [x] PickaxePack_Studs.rbxm · 85 KB → **tools** · licence: none found · safety: clean · use-as-is · `library/models/Pickaxe Pack Studs 1` · skill: romaker-library
- [x] PickaxePack_Studs_2.rbxm · 79 KB → **tools** · licence: none found · safety: clean · use-as-is · `library/models/Pickaxe Pack Studs 2` · skill: romaker-library
- [x] cars.rbxm · 92 KB → **vehicles** · licence: none found · safety: clean · use-as-is · `library/models/Cars` · skill: romaker-library
- [x] VehiclePack.rbxm · 2,5 MB → **vehicles** · licence: none found · safety: clean · use-as-is · `library/models/Vehicle Pack` · skill: romaker-library
- [x] LuckyBlocks.rbxm · 84 KB → **props** · licence: none found (the _licenses/Lucky Blocks folder belongs to a different… · safety: clean · use-as-is · `library/models/Lucky Blocks` · skill: romaker-library
- [x] AssetPack.rbxl · 115 KB → **props** · licence: none found · safety: clean · use-as-is · `library/models/Asset Pack` · skill: romaker-library
- [x] Brainrot Pack.rbxm · 544 KB → **characters** · licence: none found · safety: clean · use-as-is · `library/models/Brainrot Pack` · skill: romaker-library
- [x] Fish Pack - 20 Roblox Fish.rbxm · 151 KB → **fish** · licence: none found · safety: clean · study-only · `library/models/Fish Pack 20` · skill: romaker-library
- [x] Small Studs Assets v1.1.rbxm · 35 KB → **props** · licence: none found · safety: clean · use-as-is · `library/models/Small Studs Assets` · skill: romaker-library
- [x] Classic Stud Eggs.rbxm · 519 KB → **eggs** · licence: none found · safety: clean · use-as-is · `library/models/Classic Stud Eggs` · skill: romaker-library
- [x] LihFolk_FishPack.zip · 74,9 MB → **fish** · licence: LICENSE.txt (LihFolk): free to use, modify and include models, script… · safety: clean · use-as-is · `library/models/LihFolk Fish Pack` · skill: romaker-library

### Mapy (díly)

- [x] Forest-Area-Map-Pack.rbxm · 85 KB → **map-stage** · licence: none found - no readme or licence in the model; author unknown. Free-… · safety: clean · study-only · `library/maps/forest-area` · skill: roblox-map-builder
- [x] Sakura-Map-Pack.rbxm · 47 KB → **map-stage** · licence: none found - no readme or licence in the model; author unknown. Free-… · safety: clean · study-only · `library/maps/sakura-map` · skill: roblox-map-builder
- [x] Volcano-Map-Pack.rbxm · 21 KB → **map-stage** · licence: none found - no readme or licence in the model; author unknown. Free-… · safety: clean · study-only · `library/maps/volcano-map` · skill: roblox-map-builder

### Systémy a hry

- [x] Cutscene-Template.rbxl · 462 KB → **cutscene** · licence: No licence text in the place. · safety: clean · study-only · `library/imports/systems/cutscene-template` · skill: roblox-system-builder
- [x] R15-and-R6-Wall-Climbing-System.rbxl · 82 KB → **traversal** · licence: No licence text in the place. · safety: clean · study-only · `library/imports/systems/wall-climb-r6-r15` · skill: roblox-system-builder
- [x] Advanced-Movement-System.rbxm · 25 KB → **movement** · licence: No licence text; the original (apex-movement) credits @a2x4440. This… · safety: clean · exclude · `library/imports/systems/advanced-movement` · skill: roblox-system-builder
- [x] Kart-System.rbxl · 282 KB → **vehicles** · licence: No licence text; README signed 'Vanta Systems - Systems that feel fin… · safety: clean · use-as-is · `library/imports/systems/kart-system` · skill: roblox-system-builder
- [x] Pirate-Anime-Combat-Kit.rbxl · 1,4 MB → **combat** · licence: No licence text in the place. · safety: unsafe · study-only · `library/imports/systems/pirate-combat-kit` · skill: roblox-system-builder
- [x] Pirate-Anime-Starter-Pack.rbxl · 4,9 MB → **full-game** · licence: No licence text; one script says 'Copyright 2022, SherrKar, All right… · safety: unsafe · study-only · `library/imports/systems/pirate-starter` · skill: roblox-system-builder
- [x] Slime-RPG-Kit.rbxl · 206 KB → **enemies** · licence: No licence text in the place. · safety: clean · study-only · `library/imports/systems/slime-rpg` · skill: roblox-system-builder
- [x] Complete-Fishing-System.rbxm · 219 KB → **fishing** · licence: No licence text; the instructions manual only explains setup. · safety: unsafe · rewrite · `library/imports/systems/fishing-system` · skill: roblox-system-builder (rewrite queued or done)
- [x] NPC-Dialogue-Quests.rbxl · 141 KB → **npc** · licence: No licence text (the ClassicSword says 'Made by Luckymaxer', the Robl… · safety: unsafe · study-only · `library/imports/systems/npc-dialogue-quests` · skill: roblox-system-builder
- [x] Admin-Panel.rbxl · 166 KB → **admin** · licence: No licence text for the template; OnyxUI/Fusion packages are MIT (col… · safety: unsafe · exclude (NOT INSTALLABLE) · `library/imports/systems/admin-panel` · skill: roblox-system-builder
- [x] Treadmill Progression Pack.rbxl · 124 KB → **progression** · licence: No licence text in the place. · safety: clean · use-as-is · `library/imports/systems/treadmill-progression` · skill: roblox-system-builder
- [x] Zombie Keyboard Escape v6.zip · 4,5 MB → **full-game** · licence: No licence file; it is sold/shared as a template (the guide tells buy… · safety: unsafe · study-only · `library/imports/systems/zombie-keyboard-escape` · skill: roblox-system-builder

### UI a grafika

- [x] UIverse Supercar Shop Kit (1).rbxm · 35 KB → **shop** · licence: none found - the READ ME only says 'UIverse Supercar Shop Kit (Free)… · safety: review · use-as-is · `library/ui-kits/supercar-shop` · skill: romaker-ui
- [x] Studs UI Pack 2 v1.4.rbxl · 152 KB → **hud** · licence: none found - no readme or licence text in the place; author unknown.… · safety: clean · use-as-is · `library/ui-kits/studs-ui-2` · skill: romaker-ui
- [x] UI-Icon-Pack.zip · 16,3 MB → **icons** · licence: README only lists folders and says 'Use the PNGs directly in Roblox U… · safety: clean · use-as-is · `library/icons/UI Icon Pack` · skill: romaker-ui, romaker-library
- [x] Text-Effects-Pack.zip · 83,2 MB → **graphics** · licence: none found - no readme or licence file; author unknown. Use for own g… · safety: clean · use-as-is · `library/icons/Text Effects Pack` · skill: romaker-ui, romaker-library
- [x] Thumbnail-Template-Pack.zip · 92,3 MB → **graphics** · licence: none found - no readme or licence text; author unknown. Use only to m… · safety: clean · study-only · `library/icons/Thumbnail Template Pack` · skill: romaker-ui, romaker-library

## Souhrn vln

- **Vlna 1 (UI 17 + ikony 5):** všechny v `library/ui-kits` a `library/icons` s manifestem a rozborem. 16 instalovatelných kitů
  otestováno ve Studiu (PC + iPhone, verify.txt); vehicle-dealership unsafe. Instalátor opraven (install list z manifestu,
  zip balíčky, area pro opravy), 19/19 testů. Na telefonu skoro všude malá tlačítka a bloky přes joystick → romaker-ui.
- **Vlna 2 (animace 11):** 1 345 KeyframeSequence → 967 klipů na Animate; kalibrace podle typu pohybu → romaker-animator.
- **Vlna 3 (systémy 45):** 15 s remoty, kterým nejde věřit, XSF zablokován; 6 přepsáno jako RoMaker systémy (Zones, Sprint,
  Ragdoll, NpcDialogue, Afk, Notify). Celá knihovna 24 systémů ve Studiu ALL PASS 511/511; Ragdoll opraven pro nové
  klouby avatarů (AnimationConstraint). lock-in, custom-cursor a virtualvogue-b otestovány ve Studiu.
- **Vlna 4 (modely 9 + zvuky 2):** polygony z cache, 3 duplicity, Handguns unsafe (jen meshe); SFX 804 podle id, bez re-uploadu
  cizích zvuků → vault-sounds, romaker-library.
- **Vlna 5 (mapy 13):** layout.json + snímky shora/půdorys/bok; 5 unsafe, City of Japan ukradená kopie (blocked) → roblox-map-builder. Snímky ze země (pc-ground, pc-ground-2) pro 7 bezpečných map, jen Edit, skripty vypnuté; unsafe a blocked mapy mají jen offline snímky.
- **Vlna 6 (penui):** jen styl a náhledy, MCP navrženo vlastníkovi.
- **Vlna 7 (51 nových, 2026-12-10):** 10 dalších souborů byly bajtově stejné kopie → přeskočeny. Nový druh `vfx`
  (11 efektů v `library/vfx`), GLB rybky LihFolk s náhledy, skenování volných .lua v zipech. Systémy: 7 z 12 unsafe
  podle čtení (scanner je měl clean/review), admin-panel blocked; použít kart-system a treadmill-progression. Lekce →
  vault-vfx (open-source-patterns), roblox-system-builder (exploity), romaker-ui 8b, romaker-animator (M1 timing),
  vault-modeling recipes 9, roblox-map-builder, romaker-library.
- **Aplikace:** ověřena přes data (listKits/listPacks, sken knihovny, vite build), ne spuštěním (viz rozhodnutí). npm test 739/0.

## Rozhodnutí

(sem goal zapisuje rozhodnutí, která udělal sám)

- **XSF guns zablokován:** posílá UserId všech hráčů na server autora (xsfshooter.vercel.app) při startu a každých 15 min,
  server může měnit herní hodnoty, 117 z 206 skriptů je minifikovaných, readme zakazuje šíření. Jen studium, local only.
- **HD Admin mapy a mapy s Quenty loaderem nejsou instalovatelné** (require(číslo), getfenv): punch-simulator,
  escape-water-keyboard, ocean-keyboard-v2. Mají jen offline snímky z parseru (nic se nespustilo).
- **penui nestahováno hromadně:** podmínky (oddíl 7) zakazují bulk download, scraping a mirroring. Uložen styl
  (barvy, písma, 9-slice, velikosti), jeden náhled na volný UI balíček (local only) a záznamy „blocked“. Oficiální cesta
  je penui MCP (`npx -y penui-mcp`): instalace MCP = rozhodnutí vlastníka, jen navrženo.
- **UI Resources textury nestaženy:** stránka nedává licenci (vlastní je autoři) a zakazuje automatické stahování.
- **Local only:** placené (BuiltByBit) a „no redistribution“ balíčky mají `.gitignore` `*` v domovské, pracovní i licenční
  složce (Soul Sword R6, Weapon Locomotion R15, Cartoon UI Icons 1, Timer Overlays, Flashlight, XSF…).
  `BUILTBYBIT-DOWNLOAD-RECORD.txt` (jméno a ID účtu vlastníka) je ignorovaný všude.
- **RA_WATERMARK** značky v placených klipech ponechány (značka nákupu), skripty je ignorují.
- **Duplicity:** Customizable Cartoon Assets = stejný soubor jako Cartoon Assets, Free Low Poly Assets = Low Poly Assets
  (exclude - duplicate); Low Poly Mega Pack 400 sdílí 493/541 meshů s Low Poly Assets (ponechán, má 142 položek).
- **Originály volných UI kitů zůstávají v gitu** (malé, licence dovoluje), velké binárky (`original.*`, `files/`, modely,
  ikony, zvuky) jen na disku.
- **Aplikace se nespouští, dokud je otevřené Studio chráněného place** 132101092050353: při startu RoMaker načítá meshe přes
  první Studio v Edit režimu („Preparing your library“). Aplikace ověřena přes listKits/listPacks, sken knihovny a vite build.
- **Polygony z cache meshů RoMakeru** (`library/.romaker/assets`): 145 meshů pěti zbraňových/přírodních balíčků v cache není;
  `missingMeshes` je zapsané, Modeling je stáhne při prvním náhledu.
- **Emoty kopírované z Fortnite/TikToku/TF2** v 200 Dances a Emote Pack 32 jen pro timing, ne do her.
- **Tracker se odškrtává skriptem** `node scripts/imports/tracker.mjs` z manifestů (kategorie, licence, safety, rozhodnutí,
  cíl, skill).
