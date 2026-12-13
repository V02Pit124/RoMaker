# RoMaker

**A free, open-source desktop studio that makes Roblox games with Claude.** Describe a game and
RoMaker's agents build it in Roblox Studio (through Studio's MCP server), make models in Blender,
animations, effects and UI, playtest it and fix what breaks.

## Install

1. Download `RoMaker Setup x.y.z.exe` from [Releases](https://github.com/V02Pit124/RoMaker/releases/latest) and run it (Windows 10/11, x64).
2. Install [Claude Code](https://claude.com/claude-code) and sign in with your Claude account (Pro/Max) or an API key.
   RoMaker runs *your* Claude Code; it never sees your password or key.
3. Open RoMaker. The welcome screen sets the language, model, thinking level, how many helper agents
   may work at once, downloads the asset packs you pick, and checks Roblox Studio, its MCP server and Blender.

The installer is small (~180 MB). Asset packs download separately from the [`assets` release](https://github.com/V02Pit124/RoMaker/releases/tag/assets);
pick only what you need:

- **Core** and **RoMaker vault** (required): every skill, the agent team, and the knowledge vault the AI reads
  before each task (game design, VFX, modeling, animation, UI, maps, sounds, scripts, with all lessons).
- **LihFolk Vault V2** (recommended): 1,300+ Roblox notes, 22 skills and the LihFolk Asset Pack, downloaded
  straight from [LihFolk's own release](https://github.com/lihfolk-cy/v2-vault) under LihFolk's licence.
- Models, VFX, animations, UI kits, sounds, maps, icons, reference pictures and imported packs.

Your games, chats, library and vault live in `Documents\RoMaker`.

Updates install by themselves when a new version is published (Settings › Setup and updates).

## Build from source

```powershell
npm install
npm start          # build the UI and open the app (uses ./library and ./data)
npm test           # unit tests
npm run dist       # Windows installer in release/app
```

Maintainers: `npm run pack-assets` builds the asset zips and manifest; `npm run release` publishes
a version (see `scripts/release/release.mjs`).

## Licences

RoMaker's code is MIT (see `LICENSE`). Asset packs are collected from many authors and keep their own
terms (`library/_licenses`, `library/imports/**/analysis.md`). Paid and no-redistribution packs are
never published; LihFolk's vault, skills and assets are not re-uploaded but downloaded from LihFolk's own
release. Thanks to LihFolk, SyphoDev ([YouTube](https://www.youtube.com/@SyphoDev), SyphoDev Roblox Skills),
Frxctured (vfxmith), RoClicks (roblox-vfx) and every pack author credited in `library/_licenses`. If you are the author of a pack and want it removed or credited differently, open an issue.

---

## Podrobnosti (česky)

Desktopová aplikace pro dělání Roblox her. Mozek je tvůj Claude Code, který běží na pozadí
pod tvým přihlášením a dostává Roblox Studio MCP, Blender MCP a skilly z knihovny.

## Záložky

| Záložka | Co dělá |
| --- | --- |
| Overview | Zadání nápadu (pošle ho do Brainstormingu nebo do Buildu), čísla, hráči, stav Studia, aktivita |
| Brainstorming | Chat s Claudem o nápadech, psaný i hlasem (mikrofon a režim Talk, viz níže); hotový nápad zapíše jako brief a jedním klikem z něj udělá hru |
| Games | Hry jako projekty: ikonka, název, žánr, pitch, brief, soubor místa (.rbxl), Place ID a Universe ID (viz níže) |
| Build | Chat, ve kterém Claude staví v otevřeném Studiu (a v Blenderu) přes MCP |
| Reference | Rozbor videa po snímcích (graf, záblesky, údery, střihy, klíčové snímky, list) a „Recreate in Studio“ |
| Animate | Animátor postavy R6: pózy, časová osa, chat s Claudem, uložení do knihovny a „Insert into Studio“ (viz níže) |
| VFX | Efekty z vrstev (částice, paprsky, stopy) na časové ose vedle R6 postavy, chat s Claudem, „Send to Studio“ (viz níže) |
| Assets / Skills | Knihovna (viz níže) |
| Playtests | Spustí hru ve Studiu, vyfotí ji, zastaví a projde konzoli |
| Publish | Nahraje soubor místa na Roblox jako novou verzi (Open Cloud) |
| Analytics | Veřejná čísla hry (hráči, návštěvy, oblíbení, lajky) a historie hráčů |
| Studio link | Otevřená Studia, snímek, play, uložení; MCP servery |
| Settings | Model, hlas (stav modelů, zkouška hlasu), shell, MCP servery, Open Cloud klíč (šifrovaně), složky |

- **Claude Code:** RoMaker ho spouští v režimu `-p` se stream-json, `--setting-sources project`
  (bez tvých globálních hooků), vlastní konfigurací MCP a pluginem se zapnutými skilly
  (`library/.romaker/plugin`, jen odkazy). Chaty jsou u své hry (`games/<id>/chats/`, bez hry v `data/chats/`) a dají se navázat.
- **Open Cloud klíč** se ukládá zašifrovaný přes Windows do `%APPDATA%\RoMaker\secrets.json`
  a do okna se nikdy nevrací. Používá ho Publish a stahování vlastních assetů. Když ho Windows
  už nedokáže dešifrovat, Settings to napíšou a klíč je potřeba vložit znovu.
- **Data:** každá hra má složku `games/<id>/` (viz Hry jako projekty); aktivita, historie hráčů a věci bez hry
  v `data/`, pracovní složka Clauda ve `workspace/`.

## Spuštění

- **Dvojklik na `RoMaker.lnk`** v této složce (nebo na ploše) otevře aplikaci. Spouští sestavenou
  verzi, takže po změnách v `src/` je potřeba `npm run build`.
- `npm start` sestaví rozhraní a otevře okno.
- `npm run dev` otevře okno napojené na vývojový server: změny v `src/` se v okně projeví hned.

## Knihovna (`library/`)

Obyčejná složka, kterou RoMaker hlídá: co do ní přibude, hned se ukáže v aplikaci. Soubory
se dají přidat tlačítkem **Add**, přetažením do okna, nebo prostě nakopírováním do složky.

| Složka | Co tam patří | Jak vypadá jeden asset |
| --- | --- | --- |
| `models/<Kategorie>/` | 3D modely | `Barrel.glb` (+ `Barrel.meta.json`, `Barrel_preview.jpg`, `Barrel_turntable.mp4`) |
| `vfx/<Kategorie>/` | Efekty | `Campfire.rbxmx`, `flip_fire_4x4.png`, `Slash.mp4` |
| `materials/<Kategorie>/` | PBR materiály | složka s `Color.png`, `Normal.png`, `Roughness.png`, `Metalness.png` |
| `skies/<Kategorie>/` | Oblohy | složka s `SkyBk/Dn/Ft/Lf/Rt/Up.png` (+ `lighting.json`) |
| `icons/<Kategorie>/` | Obrázky do UI | `.png`, `.svg`, `.webp` |
| `animations/<Kategorie>/` | Animace | `.rbxm` / `.rbxmx` (+ `.mp4` stejného jména jako náhled) |
| `scripts/<Kategorie>/` | Luau moduly | `.lua` / `.luau`, popis bere z prvního komentáře |
| `skills/<skill>/` | Skilly | složka se `SKILL.md`; přidat jde i `.zip` nebo `.skill` |
| `agents/` | Pomocní agenti pro skilly | `lihfolk-lookup.md` (hledání v LihFolk vaultu), `council-*.md` |
| `knowledge/<vault>/` | Znalostní báze, ve kterých skilly hledají | `LihFolk Vault V2/` (1 436 poznámek, `INDEX_SLIM.md`, `SYMPTOMS.md`, `_tools/vault.py`) |

- **Co se pozná samo:** soubory se stejným jménem patří k sobě (model + metadata + náhled + otočné
  video). Flipbook se pozná podle konce jména `_4x4`, `_8x8` a podobně. Složky a soubory začínající
  `_` nebo `.` se přeskakují.
- **Textury Roblox efektů:** soubory s odkazem `rbxassetid://123` hledají texturu jako `123.png`
  vedle souboru nebo v `textures/`.
- **Data aplikace:** RoMaker si do `library/.romaker/` ukládá vygenerované náhledy a zapnuté/vypnuté
  skilly. Celou tu složku jde kdykoli smazat.
- **Balíky (`library/packs/<balík>/`):** balík zůstává ve své původní podobě i s katalogy a jeho
  `romaker-pack.json` říká, která jeho složka patří do které sekce (například `"models": "Models/Kits"`).
  Takhle je uložený LihFolk Asset Pack, aby dál fungoval skill `lihfolk-assets`.
- **Licence** balíků ikon jsou v `library/_licenses/<balík>/`.
- **Podkategorie:** první úroveň složek uvnitř kategorie se ve stromu ukáže po rozkliknutí kategorie.
- **Tvoje pravidla a znalosti z vaultmaxu:** skill `vaultmax` (pravidla a postup každého úkolu) a skilly
  `vault-games`, `vault-vfx`, `vault-modeling`, `vault-animation`, `vault-ui`, `vault-map`, `vault-sounds`,
  `vault-scripts`, `vault-studio-tools`: ověřená pravidla z Playbooků, lekce a recepty každé dílny.
  Vault samotný (`<vault>`) RoMaker jen čte. Co se Claude naučí v RoMakeru,
  zapisuje jako lekce `RM###` do `references/lessons.md` příslušného skillu a pokusy do `workspace/<id hry>/attempts/` (složka chatů té hry).
- **Plugin pro Clauda** (`library/.romaker/plugin`) obsahuje odkazy na zapnuté skilly, na `agents/` a na každou
  složku v `knowledge/` (LihFolk skilly ji hledají jako `<plugin>/LihFolk Vault V2`).
- **Ukázky:** obsah ve složkách `Samples` a skill `romaker-library` vyrobil `node scripts/make-samples.cjs`.
  Až budou v knihovně skutečné věci, ukázky klidně smaž.

## 3D náhled

Funguje jako v Blenderu: nekonečná podlaha z mřížky, osa X červená a Z modrá (Roblox má nahoru Y),
klikatelný gizmo os vpravo nahoře a režimy Solid / Material / Wire.

- **Ovládání:** tažení myší otáčí, pravé tlačítko posouvá, kolečko zoomuje.
- **Klávesy:** `F` zaměří objekt, `G` zapne/vypne mřížku, `1`–`3` přepnou režim, mezerník pozastaví efekty.

- **Modely:** GLB, glTF, FBX a OBJ (i s MTL). Animace v souboru se rovnou přehrají.
- **Roblox soubory (`.rbxm` i `.rbxmx`):** díly se vykreslí v pravém tvaru, barvě i materiálu.
  ParticleEmitter, Beam, Trail, Fire, Smoke, Sparkles a světla se simulují podle nastavení.
  Efekty spouštěné skriptem (vypnutý emitter s atributem `EmitCount`) se přehrávají jako
  opakované výbuchy. Stopy (Trail) se ukazují na houpajícím se modelu.
- **Balíky .rbxl / .rbxm se rozdělí:** každý model v souboru je vlastní karta (soubor zůstává
  celý), složky uvnitř souboru jsou podkategorie. Rozdělení se ukládá do `library/.romaker/index/`.
- **MeshParty:** jejich mesh je uložený na Robloxu. Open Cloud klíč stáhne jen assety svého
  vlastního účtu (na cizí vrací Roblox kód 409), proto meshe načítá **otevřené Roblox Studio**:
  RoMaker přes Studio MCP zavolá `AssetService:CreateMeshPartAsync` (díl se do místa nepřidá
  a hned se smaže), Studio mesh stáhne do své mezipaměti a RoMaker si ho odtud přečte
  (`electron/studioMeshes.cjs`, `electron/studioCache.cjs`). Soubor pozná podle rozměrů, které
  Studio vrátí (`MeshSize`). Každý mesh jde přes Studio jen jednou, pak leží v `library/.romaker/assets/`.
  Čtečka meshů umí verze 1.00–7.00 (7.00 přes Draco). Uniony zůstávají obrysem.
  - Mezipaměť Studia je `%LOCALAPPDATA%\Roblox\rbx-storage.db` plus složka `rbx-storage`, záznamy
    „RBXH“. Klíče záznamů se z ID assetu spočítat nedají, proto si RoMaker drží index rozměrů všech
    meshů v ní (`library/.romaker/studio-mesh-index.json`). První sestavení trvá asi 15 s a běží
    na pozadí, jakmile RoMaker uvidí otevřené Studio.
  - S klíčem jde i vlastní soukromý mesh, který Studio načíst nesmí.
- **Textury** (TextureID, ColorMap) jdou přes klíč, jinak z veřejného náhledu obrázku od Robloxu:
  ten je u obrázku přímo ten obrázek, zmenšený na 700 px se zachovaným poměrem stran, takže UV sedí.
- **Bez Studia** se místo meshe ukáže veřejný náhled od Robloxu (thumbnails API): plochý výřez
  otočený ke kameře, velký jako díl a obarvený barvou dílu nebo průměrem jeho textury (pestrá paleta
  zůstane šedá). Náhledy jsou v `library/.romaker/previews/`. Když Roblox náhled nemá, zůstane obrys.
  Karty se kreslí zvlášť bez Studia a se Studiem: po otevření Studia se nakreslí znovu se skutečnými
  meshi a do té doby karta ukazuje plochou verzi.
- **Novější soubory ze Studia** mají mesh MeshPartu ve vlastnosti typu Content (`MeshContent`,
  `TextureContent`, `ColorMapContent`). Její typ zdroje je zigzag i32 jako ostatní celá čísla,
  takže URI je v souboru uložené jako 2 (`src/lib/roblox/binary.js`).
- **Příprava knihovny při startu** (`src/lib/preload.js`, `components/LoadingScreen.jsx`): když
  něco ještě nikdy nebylo připravené, ukáže se obrazovka „Preparing your library“ se skutečným
  postupem: přečtení knihovny, načtení chybějících Roblox meshů přes Studio (když Studio neběží,
  krok se přeskočí s poznámkou) a nakreslení chybějících náhledů. Tlačítko **Continue in background**
  ji schová, zbytek doběhne za chodu a postup ukazuje malá pilulka v horní liště (kliknutím se
  obrazovka vrátí). Když je vše hotové z minula, aplikace se otevře hned bez obrazovky.
- **Fronta náhledů** (`src/viewer/thumbs.js`): načítání běží pro několik karet naráz, kreslení po
  jedné na jednom skrytém rendereru. Karty na obrazovce mají přednost (nejnovější dávka první),
  příprava knihovny jde za nimi. Každý krok má časový limit, takže jedna špatná karta nikdy nezdrží
  ostatní a karta nikdy netočí kolečko donekonečna (místo náhledu zůstane ikona). Soubory
  v `library/.romaker/thumbs/`: `<klíč>.png` hotový náhled, `<klíč>-p.png` nakreslený bez některého
  meshe (ukáže se a později se překreslí), `<klíč>-none.png` není co kreslit.
- **Fronta Studia** (`electron/studioMeshes.cjs`): meshe jdou do Studia v dávkách po 16, jedna dávka
  naráz; meshe pro karty na obrazovce předbíhají meshe z přípravy knihovny.
- **Materiály** se ukážou na kouli, krychli nebo rovině, **oblohy** kolem dvou zkušebních koulí.

## Rozbor videí (Reference)

- V aplikaci: záložka **Reference** → přetáhni video. Z příkazové řádky:
  `npx electron scripts/breakdown.cjs <video> [--out <složka>]`.
- Výstup je v `library/references/<název>/`:
  - `sheet.png`: list s grafem, značkami F/G/S/T, snímky po 1 s a okny v plné rychlosti.
  - `window-N.jpg`: pásy jednotlivých oken.
  - `frames/`: uložené snímky.
  - `breakdown.json`: měření každého snímku, události, okna, fáze a paleta.
  - `notes.md`: shrnutí a postup, jak efekt postavit v Robloxu.
  - Kopie videa.
- Značky: **F** záblesk (podtržené = tmavý „impact frame“), **G** úder, **S** střih nebo skok,
  **T** skok velikosti.
- Skill `vfx-video-breakdown` popisuje, jak rozbor číst a efekt postavit. Jeho
  `scripts/compare.cjs` porovná rozbor originálu s nahrávkou napodobeniny.

## Animátor (Animate)

- **Začátek:** 26 příkladů ze skillu `romaker-animator` (otevře se kopie) s obrázkem klíčové pózy, ve
  skupinách Idle / Move / Fight / React / Emote, prázdná animace, tvoje animace, nebo kopie R6 animace z
  Roblox souboru v knihovně (R15 nejde). Příklady mají klíč na každém snímku (plynulé) a projdou kontrolou.
- **Pózování (Simple):** na rukou, nohou, hlavě a hrudi svítí body; chyť bod a táhni, část se natočí za
  myší. Vpravo v záložce **Pose** jsou barevné posuvníky vybrané části (dopředu/dozadu, otočení, do strany;
  u těla i nahoru/dolů), dvojklik posuvník vynuluje. Obrázky póz dají pózu celé postavě. Každá změna se
  uloží jako klíč v aktuálním čase. Klik do prázdna výběr zruší.
- **Advanced:** navíc kolečka na otáčení v 3D, posun těla, všechny řádky časové osy, plynulost přechodu
  (Linear, Constant, Cubic, Elastic, Bounce; In/Out/InOut) a priorita.
- **Tělo (Body):** **Keep feet planted** drží obě chodidla na místě, když tělo otáčíš nebo posouváš (nohy se
  dopočítají, tělo může klesnout); **Turn around** Body / Left foot / Right foot otáčí tělo kolem středu nebo
  kolem chodidla. U rukou, nohou a hlavy jde v Advanced díl **odtáhnout od těla** (R6 díly se nemusí dotýkat).
- **Více postav:** v záložce Pose › Characters › **Add**. Každá postava má svou animaci a hraje vedle
  ostatních; kliknutím na postavu ji upravuješ, posuvníky ji posuneš a otočíš.
- **Velké okno:** tlačítko vpravo nahoře nebo klávesa F (Esc zpět). Klávesové zkratky ukáže ikona klávesnice.
- **Časová osa:** klíče se dají vybrat (Shift přidává), táhnout a mazat. Mezerník přehraje, šipky jdou po
  snímcích (Shift po klíčích), K klíč, M zrcadlo, Ctrl+C / Ctrl+V póza, Ctrl+Z / Ctrl+Y zpět / vpřed, Ctrl+S Save.
- **Claude (záložka vedle Pose):** upravuje otevřenou animaci podle skillu `romaker-animator`. Vidí ji:
  stránka po každé změně nakreslí obrázek 10 okamžiků zepředu a z boku do
  `library/.romaker/sheets/<název>.png`. Změnu stránka hned načte a Ctrl+Z ji vrátí.
- **Soubory:** `library/animations/RoMaker/<název>.anim.json` (zdroj, ukládá se průběžně) a po **Save**
  `<název>.rbxmx` (KeyframeSequence, ukáže se v Assets).
- **Insert into Studio:** dá animace všech postav do `ServerStorage › RoMaker Animations` (stejnojmennou
  starší kopii nahradí) a do Workspace postaví figuríny `RoMaker Preview (R6)` (další s číslem), které je
  v režimu Play přehrávají. ID animace získáš ve Studiu: pravým na sekvenci › Save to Roblox.
- **Úhly:** `rot: [pitch, yaw, roll]` ve stupních v osách postavy; +pitch vytočí končetinu dopředu, +yaw
  otočí doleva, +roll vytočí pravou ruku do strany (levou −roll). Kód je v `src/lib/anim/` a
  `src/anim/`, testy `node --test src/lib/anim/anim.test.js`.

## VFX

- **Začátek:** 10 hotových efektů s náhledem (Impact Burst, Sword Slash, Aura, Fireball, Heal, Lightning
  Beam, Explosion, Ice Slam, Level Up, Dash; otevře se kopie), nový efekt, nebo tvoje efekty.
- **Vrstvy:** Burst (dávka částic v jeden okamžik), Stream (proud částic od–do), Beam (paprsek mezi dvěma
  body, i blesk s texturou `bolt`), Trail (stopa máchnutí). Na časové ose se vrstvy táhnou; vpravo jsou
  vlastnosti s Roblox názvy, křivky velikosti a průhlednosti, barvy a vestavěné textury.
- **Náhled** vedle šedé R6 postavy (kotva: zem, nohy, trup, ruka, špička zbraně), přehrávání, smyčka,
  rychlost. Odznak kontroly hlásí vrchol energie, náhlý konec a počet částic.
- **Claude (záložka vedle Layers):** upravuje efekt podle skillu `romaker-vfx`; vidí list 8 okamžiků
  zepředu a z boku s křivkou energie. Ctrl+Z vrátí.
- **Soubory:** `games/<id>/vfx/<název>.vfx.json` (aktivní hra) nebo `library/vfx/RoMaker/`.
- **Send to Studio:** postaví `Workspace › RoMaker VFX Preview › <název>` s emitory a skriptem, který
  efekt v režimu Play přehrává; vestavěné textury zkopíruje do obsahu Studia (pro vydanou hru je nahraj).

## Hry jako projekty

- **Přepínač nahoře v menu** vybírá hru, na které děláš. Brainstorming, Build, Animate, Playtests, Publish, Analytics
  a Overview pak ukazují jen její věci a nové věci se ukládají k ní. „No game“ je prostor pro obecné chaty a starší práci.
  Vybraná hra se pamatuje (`activeGameId` v `data/settings.json`) a samostatné okno animátoru ji sleduje.
- **Víc projektů najednou:** chat v jiné hře po přepnutí běží dál; v přepínači má hra pulzující tečku.
- **Nová hra** z přepínače (jméno a ikonka) se rovnou stane aktivní. Ikonka je nahraný obrázek (oříznutý na čtverec
  256 × 256, `icon.png`), nebo barva se symbolem či emoji.
- **Složka hry `games/<id>/`:** `game.json`, `icon.png`, `chats/`, `animations/` (s `.sheets/` pro Clauda),
  `playtests.jsonl` a `playtests/` se snímky.
- **Přesuny:** chat jde přesunout do jiné hry (ikonka u chatu), animace přesunout nebo zkopírovat (ikonky u animace v Animate);
  chat s Claudem i obrázky snímků jdou s ní. Chat si nechává svou pracovní složku, takže po přesunu dál navazuje.
- **Brief z Brainstormingu:** v „No game“ založí novou hru a chat do ní přesune; uvnitř hry nabídne aktualizovat její brief.
- **Odebrání hry nic nemaže:** celá složka se přesune do `games/.removed/<id>-<datum>/`.
- **Kód:** `electron/gamePaths.cjs` (cesty), `store.cjs`, chaty v `agent.cjs`, animace v `animations.cjs`; v okně
  `src/lib/games.js`, `src/components/GameSwitcher.jsx`, `GameIcon.jsx`, `IconPicker.jsx`, `GameMenu.jsx`.

## Hlas v Brainstormingu

- **Mikrofon** vedle psaní: klikneš, řekneš, klikneš (Esc zruší). Řeč se přepíše a pošle; odpověď Claude přečte nahlas.
- **Talk** (Hovor): poslouchá, sám pozná konec věty, Claude odpoví nahlas a zase poslouchá. Když mu skočíš do řeči,
  ztichne a poslouchá tebe. Pause na chvíli vypne mikrofon, End nebo Esc hovor ukončí.
- **Co říká nahlas:** u hlasové zprávy dostane Claude poznámku (`VOICE_NOTE` v `electron/agent.cjs`), aby odpověď
  začal krátkým `<speak>…</speak>` (1–3 věty, bez seznamů). To se čte větu po větě už během psaní; celá odpověď
  zůstane v chatu.
- **Vše běží v počítači:** přepis dělá Whisper large-v3 turbo (4bit, na grafice přes WebGPU, ≈ 760 MB), hlas je Piper
  „Jirka“ (≈ 63 MB). Modely se jednou stáhnou z Hugging Face do úložiště okna; jejich běhové soubory (WASM) dává
  RoMaker sám z `node_modules` přes `romaker://runtime/`, nic spustitelného se netahá z CDN. Ven jde jen napsaný text.
- **Kód:** `src/lib/voice/` (motory `engines.js`, poznání řeči `vad.js`, mluvená část a věty `speakText.js`),
  `src/components/useVoice.js` a `Voice.jsx`. Stav modelů a zkouška hlasu jsou v Settings › Voice.

## Další příkazy

- `npm run build`: sestaví rozhraní do `dist/`.
- `npm run shot`: otevře aplikaci na pár sekund a uloží snímek okna do `shots/window.png`.
  Pro konkrétní stránku přidej `--page=assets/vfx/0`, pro delší čekání `--delay=8000`.
- `node --test src/lib/roblox/`: testy čtečky Roblox souborů a meshů.
- `node --test electron/studioMeshes.test.cjs`: testy načítání meshů přes Studio.
- `node --test electron/gamePaths.test.cjs electron/store.test.cjs electron/agentChats.test.cjs electron/animations.test.cjs src/lib/games.test.js`: testy her jako projektů (cesty, ikonky, odebrání, chaty a animace po hrách).
- `node --test src/lib/anim/anim.test.js`: testy animátoru (kostra R6, klíče, export a import KeyframeSequence).
- `node --test src/lib/voice/vad.test.js src/lib/voice/speakText.test.js`: testy hlasu (poznání, kdy mluvíš; mluvená část odpovědi a dělení na věty).
- Testy v okně: `npx electron . --page=brainstorm --exec=skript.js --exec-quit` spustí skript a hned skončí.
  Mikrofon jde nahradit nahrávkou: `--use-fake-ui-for-media-stream --use-fake-device-for-media-stream --use-file-for-fake-audio-capture=otazka.wav%noloop`.
- `npx electron scripts/make-icon.cjs`: znovu nakreslí ikonu `assets/icon.png` a `assets/icon.ico`.
- `powershell -File scripts/make-shortcut.ps1`: znovu vytvoří `RoMaker.lnk`; s `-Desktop` i na plochu.
- Proměnná `ROMAKER_LIBRARY`: aplikace použije jinou složku jako knihovnu.

## Jak je to postavené

| Cesta | Co tam je |
| --- | --- |
| `electron/main.cjs` | Okno aplikace, adresa `romaker://` pro soubory knihovny, import, hlídání složky |
| `electron/library.cjs` | Prochází `library/` a skládá z ní assety, kategorie a skilly |
| `electron/preload.cjs` | Most mezi oknem a systémem: jen čtení a přidávání do knihovny |
| `src/screens/Assets.jsx` | Knihovna assetů: strom sekcí a kategorií, mřížka karet, detail s náhledem |
| `src/screens/Skills.jsx` | Skilly: seznam s vypínači a čtečka SKILL.md |
| `src/viewer/engine.js` | 3D scéna: mřížka, gizmo, světla, režimy zobrazení |
| `src/viewer/roblox/` | Převod Roblox dílů na 3D a simulace částic, paprsků a stop |
| `src/lib/roblox/` | Čtečka `.rbxm` (binární, LZ4 i zstd) a `.rbxmx` (XML) s testy |
| `src/screens/Overview.jsx` | Přehled (ukázková data) |
| `src/styles.css` | Barvy, písma a veškerý vzhled |

Ikony v menu jsou zatím placeholdery z knihovny Lucide. Hlavní barva je fialová (indigo),
ostatní barvy jen tam, kde něco znamenají. Písma jsou přibalená v aplikaci, takže fungují i bez internetu.
