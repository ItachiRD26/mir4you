export interface InventoryItemLike {
  itemName: string;
  mainType: number;
  // Opcional porque la interfaz tipada de lib/scraper.ts (InventoryItem) no lo declara
  // todavia -- pero el JSON real de nft/character/inven SI trae este campo siempre (se
  // confirmo en vivo, encuesta de equipamiento nov 2026: itemType "mainType_subType" del
  // endpoint summary, cruzado con subType de inven). Se agrega aca (no en scraper.ts, que
  // esta siendo tocado por otro agente en paralelo) para poder distinguir slots de
  // equipamiento que comparten mainType (ej. pantalon/guante/bota/cinturon son todos
  // mainType 3) sin tener que tocar ese archivo.
  subType?: number;
  // Tier de equipo ("1".."4" -- "I" a "IV" en el juego) -- mismo caso que subType de
  // arriba: el campo "tier" SI viene siempre en el JSON real de nft/character/inven para
  // armas/armaduras/accesorios (mainType 2/3/4/20/22/24/26/27), solo que lib/scraper.ts
  // (InventoryItem) todavia no lo declara. Es string, igual que "grade" -- confirmado
  // contra datos reales (nov 2026, proyecto hermano MIR4-Rentabilidad, lib/profitability.ts
  // y data/datos.json: ~400 cuentas reales, equipo con tier "1".."4" variado por pieza,
  // ej. "Wave Dragon Mighty Armor Top" tier "4"). NO existe un campo de nivel de mejora/
  // "+10/+15" en esta misma respuesta -- eso NO se puede filtrar (confirmado: ese proyecto
  // hermano documento explicitamente que la API no lo expone para equipo suelto/
  // comerciable, solo para equipo YA equipado via otro endpoint). Pedido explicito del
  // dueño, nov 2026: "que uno pueda elegir entre TIER 1 2 3 o 4".
  tier?: string;
}

// Categoria usada SOLO para organizar el selector de la UI (agrupar los ~21 presets en
// vez de una lista plana) -- no afecta el matching en absoluto.
export type ItemPresetCategory = "materials" | "summons" | "equipment" | "boxes" | "other" | "magic-stones" | "custom";

export interface ItemPreset {
  id: string;
  label: string;
  description: string;
  category: ItemPresetCategory;
  matches: (item: InventoryItemLike) => boolean;
  // true si el item realmente existe en varias rarezas (el picker lo muestra como un
  // tile por rareza, cada uno su propio filtro) -- false para items de grado fijo
  // (tickets, cajas puntuales) donde un solo tile alcanza. Confirmado contra datos
  // reales cuando se pudo; donde no, se dejo en false (mejor un solo tile de mas que
  // tiles de rarezas que no existen).
  gradeable: boolean;
  // Tope opcional de grado mostrado (ej. Equipamiento: no se vende suelto en
  // Legendaria, eso se craftea con los materiales de dragon). Si no se pone, se
  // muestran los 5 grados.
  gradeCap?: string;
  // Sub-agrupamiento SOLO para la categoria "materials" en la UI (crafting/herbs/gems/
  // dragon) -- la categoria "materials" sola llego a tener ~66 presets en una lista plana
  // (demasiado para escanear, pedido del usuario de reducirla/organizarla mejor, nov
  // 2026). Mismo patron que category: no afecta el matching, solo como se agrupa
  // visualmente el picker cuando categories.length === 1.
  //
  // La 5ta subcategoria que existia, "relics" ("Reliquias y Varios"), se elimino (nov
  // 2026, pedido del usuario: "no hace nada ahi"/dead weight) y sus 13 presets se
  // redistribuyeron entre las 4 que quedan -- IMPORTANTE: una encuesta de 152 cuentas
  // reales confirmo que los 13 presets SI son reales y SI matchean bastante seguido (13 a
  // 626 ocurrencias cada uno, ninguno esta muerto/sin uso) -- el problema no era que los
  // items no existan, era la pestaña "Reliquias y Varios" en si como agrupamiento en la
  // UI. Por eso se dissolvio la pestaña, no los presets.
  //
  // Segunda vuelta (nov 2026, pedido del dueño por voz): el dueño describe la taxonomia
  // REAL del juego como dos grandes baldes -- "Material de Fabricacion" (ingredientes
  // crudos de recoleccion: hierbas, piedras, aceros) y "Material de Crecimiento"
  // (progresion/mejora de equipo: piedras de desarrollo, pergaminos, equipo de codice,
  // entrenamiento, ascenso, antiguedad, reforja de dragon, infusion). Una encuesta de 183
  // cuentas reales en vivo CONFIRMO esta distincion con una señal estructural limpia: casi
  // toda la familia de "Crecimiento" (Enhancement Stone/Oil of Blessing en TODOS sus
  // sabores, Divine Anvil, los 5 Tribute de guardian, Flower Oil/Unihorn Slice/Snow Panax/
  // Mineral Fluid/Noirsoul Herb) comparte mainType 5, un cluster bien distinto del mainType
  // 9 que usan los ingredientes crudos de "Fabricacion" (Herb Root/Leaf, Reishi,
  // Quintessence, Demonsoul/Evilblood Herb, y los 6 que se movieron de "gems" a "crafting"
  // mas abajo). "crafting"/"herbs"/"gems"/"dragon" siguen siendo los baldes de
  // Fabricacion (sin cambios); los nuevos son los baldes de Crecimiento. NO se agregaron
  // "codex-gear" ni "sala de escritura" (scripture-room): el dueño los menciono pero la
  // encuesta no encontro ningun item tradeable real con esos nombres (solo "Kingdom Codex
  // Badge", mainType 13, que no es equipo, y "Codex Gear Summon Ticket", que ya es su
  // propio preset en category "summons") -- inventar la subcategoria sin items reales
  // adentro violaria la regla de no inventar datos, asi que se dejan afuera y se reporta
  // como no confirmado.
  subcategory?:
    | "crafting"
    | "herbs"
    | "gems"
    | "dragon"
    | "growth-stones"
    | "enchant-scrolls"
    | "training"
    | "ascension"
    | "antiquity"
    | "dragon-reforge"
    | "infusion";
}

export interface GradeOption {
  code: string;
  label: string;
}

// MIR4 item grade codes: 1 Common, 2 Uncommon [UC], 3 Rare [R], 4 Epic [E], 5 Legendary [L]
// Grado 6 (Mitica) confirmado contra datos reales recien (Magic Stone de varios tipos
// -- Awakening/Agility/Mana -- aparecen en grado 6). Grado 1 (Comun) se saco de la lista:
// barrida contra 220 cuentas reales, cero items gradeable (materiales, piedras magicas,
// mystical pieces, equipamiento) aparecieron en grado 1 -- ese grado solo lo usan
// consumibles/tickets de grado fijo que ya se muestran como un solo tile sin selector
// de rareza, asi que ofrecerlo en los presets gradeable era ruido puro.
export const GRADE_OPTIONS: GradeOption[] = [
  { code: "2", label: "Poco Comun" },
  { code: "3", label: "Rara" },
  { code: "4", label: "Epica" },
  { code: "5", label: "Legendaria" },
  { code: "6", label: "Mitica" },
];

// Tier de equipo ("0".."4" en la API, "I".."IV" en el juego para 1-4) -- solo aplica a
// equipo (arma/armadura/accesorio). Confirmado via proyecto hermano MIR4-Rentabilidad (nov
// 2026): el nivel de mejora ("+10/+15") NO esta disponible por API para equipo suelto/
// comerciable, solo el tier base. El "0" lo confirmo el dueño especificamente para Tesoro
// Ancestral ("van de tier 0 a tier 4") -- equipo comun solo se vio con tier 1-4 en la
// muestra, pero se deja "0" disponible en general (no hace dano: si un preset no tiene
// items en tier 0, elegirlo simplemente no devuelve resultados).
export const TIER_OPTIONS: GradeOption[] = [
  { code: "0", label: "Tier 0" },
  { code: "1", label: "Tier I" },
  { code: "2", label: "Tier II" },
  { code: "3", label: "Tier III" },
  { code: "4", label: "Tier IV" },
];

export interface ClassOption {
  code: number;
  label: string;
}

// Mapeo code->clase confirmado probando nft/lists?class=N contra la API real: cada N de
// 1 a 7 devuelve un set de resultados con esa sola clase, y la suma de los 7 totales
// coincide exacto con el total de class=0 (todas). El orden de nombres sale de
// mir4collection.com (herramienta de analytics de MIR4) -- "Spirit Summoner" (la clase
// mas nueva) no aparece porque ahora mismo no hay ningun personaje de esa clase a la
// venta (0 resultados), no porque falte en este mapeo.
export const CLASS_OPTIONS: ClassOption[] = [
  { code: 0, label: "Todas" },
  { code: 1, label: "Warrior" },
  { code: 2, label: "Sorcerer" },
  { code: 3, label: "Taoist" },
  { code: 4, label: "Arbalist" },
  { code: 5, label: "Lancer" },
  { code: 6, label: "Darkist" },
  { code: 7, label: "Lionheart" },
];

export interface RegionOption {
  code: string;
  label: string;
}

// Prefijos reales de worldName (nft/character/summary) confirmados contra ~15 cuentas
// en vivo: "ASIA083", "EU024", "NA042", "SA031", etc -- el prefijo antes del numero es
// la region. INMENA y BW no aparecieron en la muestra pero son parte de la lista de
// servidores oficial que usa mir4collection.com, asi que quedan igual como opcion.
// Labels = la abreviacion tal cual (no nombre completo traducido) -- pedido explicito del
// dueño, nov 2026: "pon la abreviacion que estaba INMENA en todas las traducciones los
// servidores dejalos con el mismo nombre SA NA EU ASIA INMENA". "Black Wolf" como nombre
// completo de BW no estaba confirmado contra nada real y generaba confusion ("que servidor
// del diablo es Black Wolf?") -- mas seguro mostrar el codigo tal cual que inventarle un
// nombre.
// BW sacado de la lista (dic 2026, pedido del dueño: "quita BW de las regiones las
// cuentas en esa region no existen en el mercado") -- era un codigo de servidor real de
// MIR4 pero sin ninguna cuenta publicada en xdraco bajo esa region, asi que ofrecerlo como
// filtro solo invitaba a una busqueda que siempre da 0 resultados.
export const REGION_OPTIONS: RegionOption[] = [
  { code: "", label: "Todas" },
  { code: "ASIA", label: "ASIA" },
  { code: "EU", label: "EU" },
  { code: "NA", label: "NA" },
  { code: "SA", label: "SA" },
  { code: "INMENA", label: "INMENA" },
];

export interface ResourceOption {
  code: string;
  label: string;
}

// Claves tal cual las devuelve nft/character/assets (incluye el typo real de la API,
// "acientcoins"). Esto NO son items del inventario -- son recursos/monedas de cuenta
// que no aparecen en nft/character/inven, por eso necesitan su propio endpoint y filtro.
export const RESOURCE_OPTIONS: ResourceOption[] = [
  { code: "copper", label: "Copper" },
  { code: "energy", label: "Energy" },
  { code: "darksteel", label: "Darksteel" },
  { code: "speedups", label: "Speed-ups" },
  { code: "dragonjade", label: "Dragon Jade" },
  { code: "acientcoins", label: "Ancient Coins" },
  { code: "dragonsteel", label: "Dragonsteel" },
];

// Categorias del mercado interno de MIR4 (el que usa oro, no XDRACO). Cada preset esta
// armado a partir de nombres de item reales vistos en ~11 inventarios muestreados (no
// son categorias inventadas) y agrupados segun lo que es comerciable en ese mercado:
// equipamiento sin equipar, materiales de promocion/constitucion, materiales de
// artesania, materiales de mejora, tomos de habilidad, piedras magicas/piezas de
// espiritu, y cajas de recursos.

const isBox = /box/i;
const teToken = /\bTE\b/;
const selectionBox = /selection box/i;
const summonTicketSelectionBox = /summon ticket selection box/i;
const wayfarerTravelPass = /wayfarer travel pass/i;
const oldEnchantScrollBox = /old enchant scroll box/i;
// Match exacto (no substring) para no agarrar las cajas "[Grade] Life Essence Box" /
// "[Grade] Glittering Powder Box", que son items distintos.
const isExactlyLifeEssence = (name: string) => name.trim().toLowerCase() === "life essence";
const isExactlyGlitteringPowder = (name: string) => name.trim().toLowerCase() === "glittering powder";
// Confirmado contra datos reales: "Sinner Wanted Poster", material de crafteo, grado 3 (Rara).
const isExactlySinnerWantedPoster = (name: string) => name.trim().toLowerCase() === "sinner wanted poster";
// Todas las variantes "X Summon Ticket" (Dragon Material/Scale/Leather/Horn/Claw/Eye/
// Sphere/Heart, Spirit Stone, Spirit Treasure, Magic Stone, Mystical Piece -- confirmado
// contra datos reales, todas grado Rara salvo "[L] Spirit Stone Summon Ticket"), sin
// las cajas "Summon Ticket Selection Box" que son un item distinto.
const summonTicket = /summon ticket/i;
const summonTicketExclude = /selection box/i;

// "X Exchange Ticket" -- familia mas amplia de lo que parecia al principio (el pedido
// original del usuario era puntual a tickets de intercambio de MASCOTA, pero una
// encuesta en vivo de 150 cuentas reales confirmo que el mismo sufijo tambien lo usan
// tickets de Equipment, Festive Tree (cosmetico), Skill Tome y Spirit Stone -- ver
// nft/character/inven, todos mainType 18). El matcher NO depende de una lista de
// nombres: el ancla "Exchange Ticket" al final del nombre los agarra a todos, sean
// cuales sean, asi que cubre tambien las 12 variantes de mascota con nombre propio
// (White Heart Fluffy, Jolly Light, Starlit Void Horse, Plushie Shiba Inu, Plushie
// Blanche, Netherworld Horse, Netherworld Blue Unicorn Lion, Wildflower's Snowboard,
// Furious Snowboard, Prideful Blue Dragon, etc. -- nombres que paso el usuario, NO
// vistos aun en una venta real, item poco comun en el pool de reventa). El ancla al
// final tambien evita agarrar "Exchange Ticket Fragment", que es un componente
// distinto (se junta para craftear el ticket, no es el ticket en si).
const exchangeTicket = /exchange ticket$/i;

// mainType 14 = familia completa de invocaciones de boss: "X Summon Badge", "X
// Summoning Scroll", "[World N] X Scroll of Demon Sealing" -- confirmado contra una
// encuesta de 185 cuentas reales (todas las variantes vistas comparten mainType 14,
// subType 1), mucho mas confiable que matchear por nombre porque la redaccion varia
// bastante entre jefes. Complementa, no reemplaza, los presets de forsaken-badge/
// sinner-wanted-poster/summon-ticket (esos tienen mainType distinto).
const BOSS_SUMMON_MAIN_TYPE = 14;

// "Forsaken Badge of [Army] [Boss]" -- pergaminos de invocacion especial, no materiales de
// crafteo. Nombre confirmado por el usuario via captura de pantalla del juego (en espanol,
// "Insignia de abandonado de ... del ejercito de ..."), NO contra datos de venta en vivo: en
// un escaneo de 206 inventarios del marketplace no aparecio ninguna variante, asi que es un
// item poco comun en el pool de reventa (dropea de dungeons especificos), no un bug del
// matcher. Variantes confirmadas por el usuario: "Forsaken Badge of Black Demon Army
// Darkflame Fiend" y "Forsaken Badge of Dark Sky Army Heaven Corruption Nefariox", ambas
// grado Inusual (Poco Comun) en su captura -- el regex cubre toda la familia (otros
// ejercitos/jefes) por si existen mas variantes con otros grados.
const forsakenBadge = /forsaken badge/i;

// Nombres reales confirmados por investigacion (no por la API en vivo, que esta caida
// al momento de agregar esto -- revisar contra datos reales apenas vuelva). Abren las
// dungeons "Fissured Magic Square" y "Secret Peak" (apodos del usuario: "ticket de
// cuadrado" y "ticket de cima").
const magicSquareTicket = /magic square ticket/i;
const secretPeakTicket = /secret peak ticket/i;
// "Raid Ticket" / "Boss Raid Ticket" -- confirmados por varios posts de eventos
// independientes que los listan junto a Magic Square/Secret Peak Ticket en el mismo
// ciclo de recompensas. Ancla "^" para que "Boss Raid Ticket" no matchee tambien el
// preset de "Raid Ticket" a secas.
const raidTicket = /^raid ticket$/i;
const bossRaidTicket = /^boss raid ticket$/i;

// Ojo: el juego usa un apostrofo curvo (') en este nombre, distinto del apostrofo recto
// (') que usa "Divine Dragon's Dragon Artifact Enhancement Stone" (item DISTINTO, mas
// largo). Por eso el char class incluye ambos. Se excluyen los "Shard" (Legendary/Epic/
// Rare Divine Dragon's Enhancement Stone Shard) porque son el componente para craftearla,
// no la piedra en si -- confirmado contra inventarios reales. Bug real encontrado al
// verificar esta encuesta de materiales (183 cuentas, nov 2026): el \b sin anclar al final
// tambien atrapaba "[L] Divine Dragon's Enhancement Stone Selection Box" (un item de
// categoria "boxes" DISTINTO) porque el nombre contiene el mismo substring seguido de
// " Selection Box" -- se agrega "box" al exclude, igual que "shard".
const divineDragonEnhancementStone = /divine dragon['’]s enhancement stone\b/i;
const divineDragonEnhancementStoneExclude = /shard|box/i;
const purifiedSoulStone = /purified soul stone/i;
// "Mineral Fluid" -- confirmado contra datos reales (encuesta de 80 cuentas en vivo):
// familia completa de Poco Comun a Legendaria ("Uncommon/Rare/Epic Mineral Fluid",
// "[L] Azureum Mineral Fluid", "Epic Azureum Mineral Fluid"), mainType 5. El ancla al
// final excluye la caja "[E] ... Mineral Fluid Selection Box" (mainType 6, un item
// distinto). Combina con el selector de rareza por item para quedarte solo con la
// version Poco Comun si es lo que buscas.
//
// "Azureum Mineral Fluid" separado en su PROPIO preset (nov 2026, pedido explicito del
// dueño viendo el picker real: "falta el fluido epico gordito" -- el "frasco grande" de
// Azureum en Epica quedaba invisible porque antes compartia preset+slot de imagen con el
// "Mineral Fluid" a secas, y solo habia UNA imagen por grado -- se perdia una de las dos
// variantes reales que SI coexisten en Epica). Mismo patron ya usado este dia de sesion
// para separar presets combinados en sus piezas reales (equipment-weapon, ancient-
// treasure-ring, etc). Confirmado contra datos reales (proyecto hermano
// MIR4-Rentabilidad): "Epic Azureum Mineral Fluid" (grado 4) y "[L] Azureum Mineral Fluid"
// (grado 5) -- NO existe Azureum en Poco Comun/Rara.
const mineralFluid = /mineral fluid$/i;
const azureumMineralFluid = /azureum mineral fluid$/i;
const MINERAL_FLUID_MAIN_TYPE = 5;
// "Enchant Scroll" a secas -- match exacto, no substring, para no agarrar "TE Enchant
// Scroll", "Dragon Artifact Enchant Scroll", "Magical Soul Orb Enchant Scroll", etc
// (items distintos que tambien contienen la frase "enchant scroll").
const isExactlyEnchantScroll = (name: string) => name.trim().toLowerCase() === "enchant scroll";

// mainType visto en la data real: 2 = arma, 3 = armadura, 4 = accesorio (anillo,
// collar, brazalete), 20 = sub-arma (la "segunda arma" que se agrego en 2022), 21 =
// Mystical Piece (va aparte, tiene sus propios presets individuales, NO se suma aca),
// 22 = pieza de Dragon Artifact equipada (ej. "Black Dragon Majestic Cape/Crown"),
// 24 = equipo especial unico ligado a NPC/historia (ej. "Chogye's Pakua"), 26 = accesorio
// Ancient Treasure (ej. "Ragnos's Necklace/Ring/Bracelet/Earrings"), 27 = Great Treasure
// (ej. "Quartz of Blue/Gold/Jade Breath") -- barrida completa de 260 cuentas confirmo que
// el preset "Equipamiento" se estaba perdiendo 20/22/24/26/27 por quedarse solo en 2/3/4.
// Estas son las copias SIN equipar que quedan sueltas en el inventario (lo que esta
// equipado no aparece en nft/character/inven).
const EQUIPMENT_MAIN_TYPES = new Set([2, 3, 4, 20, 22, 24, 26, 27]);

// Mapeo mainType/subType -> slot de equipo individual, confirmado contra datos reales
// (encuesta de 95 cuentas en vivo con nft/character/summary + nft/character/inven
// cruzados, las 7 clases, nov 2026): se cruzo "itemType" (mainType_subType) del endpoint
// summary contra "subType" crudo de inven para la MISMA pieza por nombre. Ya confirmado
// antes de esta encuesta puntual: 4_1 collar, 4_2 brazalete, 4_3 anillo, 3_1 pecho
// (robe-top), 3_2 pantalon/leggings, 3_3 guantes. NUEVO en esta encuesta: 3_4 bota
// ("Celestial Battleboots"/"Murder Martial Uniform Shoes", ~403 obs, las 7 clases), 3_5
// cinturon ("Heavenly Connection Belt"/"Ultimate Heavy Belt", ~214 obs, 6/7 clases -- la
// 7ma, Lionheart, no salio en la muestra pero el slot existe igual, es coincidencia de
// muestra chica no una diferencia real de clase), 4_4 aros/pendientes ("Heavenly
// Connection Earrings"/"Celestial Earrings", ~333 obs, las 7 clases), 20_1 arma secundaria
// (unico subType visto en mainType 20 -- la familia de item es especifica por clase:
// Warrior daga, Sorcerer abanico, Taoist plumero, Arbalist carcaj, Lancer lanza corta,
// Darkist tomo/grimorio, Lionheart disco de combate; ~399 obs, las 7 clases). De bonus (no
// pedidos originalmente pero confirmados igual, mismo mainType 4 de accesorio): 4_5
// medallon, 4_6 amuleto, 4_7 sello majestuoso.
const EQUIPMENT_SLOT = {
  CHEST: { mainType: 3, subType: 1 },
  LEGS: { mainType: 3, subType: 2 },
  GLOVES: { mainType: 3, subType: 3 },
  BOOTS: { mainType: 3, subType: 4 },
  BELT: { mainType: 3, subType: 5 },
  NECKLACE: { mainType: 4, subType: 1 },
  BRACELET: { mainType: 4, subType: 2 },
  RING: { mainType: 4, subType: 3 },
  EARRINGS: { mainType: 4, subType: 4 },
  MEDALLION: { mainType: 4, subType: 5 },
  CHARM: { mainType: 4, subType: 6 },
  MAJESTIC_SEAL: { mainType: 4, subType: 7 },
  SECONDARY_WEAPON: { mainType: 20, subType: 1 },
} as const;

const promotionConstitution =
  /virtue pill|yang pill|yin pill|growth draught|prosperity pill|greed pill|century fruit|purified water/i;

// "steel"/"platinum" anclados al nombre completo (con prefijo de grado opcional) por la
// misma razon que steelMaterial mas abajo: \bsteel\b suelto tambien agarraba "Steel
// Mystical Piece", que es un item distinto con su propio preset.
const craftingMaterials = /^(\[\w+\]\s*)?steel$|^(\[\w+\]\s*)?platinum$|old silver|soul stone|soul crystal/i;

// Separadas de craftingMaterials de arriba (mismos patrones individuales, ya
// confirmados) para que el picker pueda buscar cada material por separado en vez de
// agarrarlos todos juntos en un solo filtro.
// Anclado al nombre completo (con prefijo de grado opcional "[E] ") porque \bsteel\b
// suelto tambien matcheaba "Steel Mystical Piece" -- confirmado con datos reales que
// ese es un item distinto (preset mystical-piece-steel), no la materia prima.
const steelMaterial = /^(\[\w+\]\s*)?steel$/i;
const platinumMaterial = /\bplatinum\b/i;
const oldSilverMaterial = /old silver/i;
const soulStoneCrystalMaterial = /soul stone|soul crystal/i;

const enhancementMaterials = /enhancement stone|oil of blessing/i;

const skillTome = /skill (tome|arcane tome)/i;
// Bug real encontrado en la encuesta de 220 cuentas: "summon" en el exclude tambien
// tapaba tomos legitimos cuyo propio nombre de habilidad incluye esa palabra (ej.
// "[R] Summon Craveling Skill Tome" -- "Summon Craveling" es el nombre de la skill, no
// una caja/ticket de invocacion). El exclude real solo necesita filtrar cajas/tickets.
const skillTomeExclude = /box|ticket/i;

const magicStoneOrSpiritPiece = /magic stone|mystical piece|spirit stone|spirit treasure/i;

// Tipos individuales de Magic Stone / Mystical Piece -- confirmados contra una encuesta
// de 150 cuentas reales (nov 2026). Ancla "$" al final porque el nombre real lleva un
// prefijo de grado variable ("[L] ", "Uncommon ", etc) antes -- "magicStoneExclude" hace
// falta porque "Box"/"Ticket" aparecen en los DOS ordenes de palabra para Magic Stone
// ("Magic Stone Box of X" Y "X Magic Stone Box"); para Mystical Piece no hizo falta, las
// cajas vistas siempre terminan en "Box" asi que el ancla del final ya las excluye solas.
const magicStoneExclude = /box|ticket/i;
const magicStoneAgility = /magic stone of agility(\s*ii)?$/i;
const magicStoneAntidemon = /magic stone of antidemon(\s*ii)?$/i;
const magicStoneAwakening = /magic stone of awakening(\s*ii)?$/i;
const magicStoneDestruction = /magic stone of destruction(\s*ii)?$/i;
const magicStoneFocus = /magic stone of focus(\s*ii)?$/i;
const magicStoneForce = /magic stone of force(\s*ii)?$/i;
const magicStoneGrowth = /magic stone of growth(\s*ii)?$/i;
const magicStoneMana = /magic stone of mana(\s*ii)?$/i;
const magicStonePrecision = /magic stone of precision(\s*ii)?$/i;
const magicStoneVigor = /magic stone of vigor(\s*ii)?$/i;
const magicStoneMadness = /magic stone of madness$/i;
const moonlightMagicStone = /moonlight magic stone$/i;

const mysticalPieceAdamantine = /adamantine mystical piece$/i;
const mysticalPieceAntidemon = /antidemon mystical piece$/i;
const mysticalPieceAwakening = /awakening mystical piece$/i;
const mysticalPieceBronzeArmor = /bronze armor mystical piece$/i;
const mysticalPieceDeath = /death mystical piece$/i;
const mysticalPieceDefense = /defense mystical piece$/i;
const mysticalPieceEva = /eva mystical piece$/i;
const mysticalPieceForce = /force mystical piece$/i;
const mysticalPieceGathering = /gathering mystical piece$/i;
const mysticalPieceGold = /gold mystical piece$/i;
const mysticalPieceHp = /hp mystical piece$/i;
const mysticalPieceImpervious = /impervious mystical piece$/i;
const mysticalPieceIronWall = /iron wall mystical piece$/i;
const mysticalPieceMana = /mana mystical piece$/i;
const mysticalPieceMaster = /master mystical piece$/i;
const mysticalPieceMastery = /mastery mystical piece$/i;
const mysticalPieceMining = /mining mystical piece$/i;
const mysticalPieceOverwhelming = /overwhelming mystical piece$/i;
const mysticalPiecePrecision = /precision mystical piece$/i;
const mysticalPiecePulverization = /pulverization mystical piece$/i;
const mysticalPieceRagingBlow = /raging blow mystical piece$/i;
const mysticalPieceSafeguard = /safeguard mystical piece$/i;
const mysticalPieceSpellslinger = /spellslinger mystical piece$/i;
const mysticalPieceSteel = /steel mystical piece$/i;
const mysticalPieceSubdual = /subdual mystical piece$/i;
const mysticalPieceTraining = /training mystical piece$/i;
const mysticalPieceUnexpectedLuck = /unexpected luck mystical piece$/i;
const mysticalPieceVanquish = /vanquish mystical piece$/i;
const mysticalPieceWealth = /wealth mystical piece$/i;

// Segunda tanda de Mystical Piece encontrada en la barrida completa del catalogo (260
// cuentas reales) -- itemID en el rango 220210xxx, distinto del 210210xxx de los 29 de
// arriba. Mismos efectos tipo PvP/combate (esquiva, critico, etc), nunca vistos en
// investigacion anterior porque esa barrida no llegaba a cubrir mainType 21 a fondo.
const mysticalPieceAdamant = /adamant mystical piece$/i;
const mysticalPieceCelestialVoice = /celestial voice mystical piece$/i;
const mysticalPieceChiBlockade = /chi blockade mystical piece$/i;
const mysticalPieceDarkFear = /dark fear mystical piece$/i;
const mysticalPieceDeadlyStrike = /deadly strike mystical piece$/i;
const mysticalPieceEnergy = /energy mystical piece$/i;
const mysticalPieceNarrowEscape = /narrow escape mystical piece$/i;
const mysticalPiecePenetration = /penetration mystical piece$/i;
const mysticalPieceRampage = /rampage mystical piece$/i;
const mysticalPieceRevival = /revival mystical piece$/i;
const mysticalPieceSelfDefense = /self-defense mystical piece$/i;
const mysticalPieceShapeshift = /shapeshift mystical piece$/i;
const mysticalPieceVitalityCirculation = /vitality circulation mystical piece$/i;

// Materiales crudos de Dragon para craftear/mejorar equipo legendario y Dragon Artifact --
// confirmado contra datos reales (encuesta de 152 cuentas en vivo, nov 2026): de las 8
// palabras originales, 7 tienen un item real detras (Claw/Eye/Heart/Horn/Leather/Scale/
// Sphere, siempre mainType 9); "Dragon Material" a secas NO existe como item (0 matches
// en 152 cuentas -- solo existe "Dragon Material Summon Ticket", un item DISTINTO, su
// propio preset mas abajo). El color (Blue/White/Black) NO es un indicador de rareza:
// existe EN PARALELO con la version sin color al mismo grado entre corchetes (ej. "[R]
// Dragon Horn" y "[R] Blue Dragon Horn" coexisten al mismo grado Rara, confirmado en la
// encuesta) -- es una variante de drop rara/cosmetica (pocas cuentas la tienen), no una
// escala de grados, por eso el regex de cada parte no filtra por color, agarra cualquier
// prefijo de color igual. Separados en un preset por parte (pedido del usuario, nov 2026:
// cada parte como su propio tile seleccionable, igual que steel/platinum/old-silver, en
// vez de un solo preset combinado) -- el preset combinado "dragon-crafting-materials" que
// existia antes se elimino, reemplazado por los 7 de abajo. Distintos de "X Dragon Summon
// Ticket" (presets dragon-X-summon-ticket mas abajo, mainType 18) y de las piezas de
// Dragon Artifact ya equipadas (mainType 22).
const DRAGON_MATERIAL_MAIN_TYPE = 9;
const dragonClaw = /dragon\s+claw$/i;
const dragonEye = /dragon\s+eye$/i;
const dragonHeart = /dragon\s+heart$/i;
const dragonHorn = /dragon\s+horn$/i;
const dragonLeather = /dragon\s+leather$/i;
const dragonScale = /dragon\s+scale$/i;
const dragonSphere = /dragon\s+sphere$/i;

// --- Material de Crecimiento (encuesta de 183 cuentas reales en vivo, nov 2026) ---
// Enhancement Stone / Oil of Blessing en TODOS sus sabores, Divine Anvil, Tribute y los
// materiales de "entrenamiento" (Flower Oil/Unihorn Slice/Snow Panax/Mineral Fluid/
// Noirsoul Herb) comparten este mainType, confirmado contra datos reales -- es el cluster
// estructural que separa "Fabricacion" (mainType 9, ingredientes crudos) de "Crecimiento"
// (progresion/mejora de equipo).
const GROWTH_MATERIAL_MAIN_TYPE = 5;
// Blue Devil Stone / Purified Water / Virtue Pill / Moonlight Magic Stone comparten este
// mainType -- cluster de "Materiales de ascenso" (Crecimiento), confirmado contra datos
// reales. Moonlight Magic Stone vivio un tiempo en la categoria "magic-stones" por
// similitud de nombre, pero se revirtio (nov 2026, pedido del dueño): funcionalmente es de
// este cluster, no una Magic Stone de combate.
const ASCENSION_MATERIAL_MAIN_TYPE = 7;

// Familia completa de Enhancement Stone -- el nombre que dicto el dueño ("piedra de
// desarrollo") no existe como item literal en el juego (0 matches en 183 cuentas reales
// buscando "growth stone"/"development stone"), pero sus sabores dictados ("especial
// mitica/legendaria", "artefacto del dragon", "tesoro ancestral") calzan EXACTO con los
// nombres y grados reales de esta familia -- se interpreta "piedra de desarrollo" como su
// forma de describir "Enhancement Stone" de memoria/oido, no como un nombre a buscar
// literal. Cada variante separada en su propio preset (mismo patron que
// steel/platinum/old-silver) para que el picker las ofrezca una por una.
const enhancementStonePlain = /^(\[\w+\]\s*)?enhancement stone$/i;
const darkenedEnhancementStone = /darkened enhancement stone$/i;
const specialEnhancementStone = /special enhancement stone$/i;
const mysticEnhancementStone = /mystic enhancement stone$/i;
const dragonArtifactEnhancementStone = /^(\[\w+\]\s*)?dragon artifact enhancement stone$/i;
const ancientTreasureEnhancementStone = /^(\[\w+\]\s*)?ancient treasure enhancement stone$/i;
const darkenedAncientTreasureEnhancementStone = /darkened ancient treasure enhancement stone$/i;
const mysticAncientTreasureEnhancementStone = /mystic ancient treasure enhancement stone$/i;
const divineDragonsDragonArtifactEnhancementStone = /^(\[\w+\]\s*)?divine dragon['’]s dragon artifact enhancement stone$/i;
// Componentes crudos (Shard) para craftear las piedras de arriba -- van en Fabricacion/
// dragon, no en Crecimiento, mismo criterio que ya usaba divineDragonEnhancementStoneExclude
// para excluir los Shard de la piedra terminada.
const divineDragonsEnhancementStoneShard = /^(uncommon|rare|epic|legendary)\s+divine dragon['’]s enhancement stone shard$/i;
const divineDragonsDragonArtifactEnhancementStoneShard =
  /^(\[\w+\]\s*)?divine dragon['’]s dragon artifact enhancement stone shard$/i;

// Oil of Blessing -- 3 items reales distintos confirmados (no 1): "Epic/Legendary Oil of
// Blessing" y "Dragon Oil of Blessing" son Crecimiento (mainType 5); "Divine Oil of
// Blessing" es Fabricacion (mainType 9) y calza con el item que el dueño dicto aparte como
// "aceite divino de bendicion" en su lista de Fabricacion -- por eso NO va junto con los
// otros dos pese al nombre parecido.
const oilOfBlessingPlain = /^(epic|legendary)\s+oil of blessing$/i;
const dragonOilOfBlessing = /^(\[\w+\]\s*)?dragon oil of blessing$/i;
const divineOilOfBlessing = /^divine oil of blessing$/i;

// Materiales de ascenso (Crecimiento) -- confirmado contra datos reales: "Purified Water"
// y "Virtue Pill" ya existian como parte del preset combinado "promotion-constitution"
// (categoria Sundry, junto con Yang/Yin Pill) -- ese preset combinado NO se tocó (separar
// a mano Century Fruit/Yang/Yin de ahi queda fuera de alcance de este pedido), pero se
// agregan estos dos COMO preset individual aparte dentro de Materiales/ascenso (mismo
// patron que ya usan treasure-shard al lado de treasure-piece: un preset amplio y uno
// puntual pueden coexistir).
const purifiedWaterAscension = /purified water$/i;
const virtuePillAscension = /virtue pill$/i;

// Union de todo lo anterior MENOS equipamiento/tomos/wayfarer: es el preset por defecto
// que pedis cuando lo que te importa es "materiales o cosas de sundry que sean
// comerciables", sin fijarte en la subcategoria exacta.
const craftableMaterials = new RegExp(
  [
    promotionConstitution.source,
    craftingMaterials.source,
    enhancementMaterials.source,
    magicStoneOrSpiritPiece.source,
    isBox.source,
  ].join("|"),
  "i",
);

export const ITEM_PRESETS: ItemPreset[] = [
  {
    id: "craftable-materials",
    category: "materials",
    label: "Objetos Crafteables",
    description:
      "Todo lo comerciable para craftear: materiales, piedras magicas, piezas de espiritu y cajas de sundry juntos. El filtro amplio para cazar cuentas cargadas sin fijarte en la subcategoria.",
    matches: (item) => craftableMaterials.test(item.itemName),
    gradeable: false,
  },
  {
    id: "equipment",
    category: "equipment",
    label: "Equipamiento",
    description:
      "Armas, armaduras y accesorios sin equipar, de Poco Comun a Legendaria -- confirmado contra datos reales (780+ cuentas, todos los mainType de equipo incluidos): el equipo Legendario SI aparece suelto en inventario, Mitica nunca se vio en ninguno.",
    matches: (item) => EQUIPMENT_MAIN_TYPES.has(item.mainType),
    gradeable: true,
    gradeCap: "5",
  },
  // --- Slots de equipo individuales (encuesta de 95 cuentas en vivo, las 7 clases, nov
  // 2026) -- aditivo, el preset "equipment" de arriba (cualquier pieza) se mantiene igual.
  {
    id: "equipment-chest",
    category: "equipment",
    label: "Pecho (armadura)",
    description:
      'Pieza de pecho/torso sin equipar ("robe-top"), de Poco Comun a Legendaria. Confirmado contra datos reales (mainType 3, subType 1).',
    matches: (item) => item.mainType === EQUIPMENT_SLOT.CHEST.mainType && item.subType === EQUIPMENT_SLOT.CHEST.subType,
    gradeable: true,
    gradeCap: "5",
  },
  {
    id: "equipment-legs",
    category: "equipment",
    label: "Piernas (armadura)",
    description:
      "Pieza de piernas/pantalon sin equipar, de Poco Comun a Legendaria. Confirmado contra datos reales (mainType 3, subType 2).",
    matches: (item) => item.mainType === EQUIPMENT_SLOT.LEGS.mainType && item.subType === EQUIPMENT_SLOT.LEGS.subType,
    gradeable: true,
    gradeCap: "5",
  },
  {
    id: "equipment-gloves",
    category: "equipment",
    label: "Guantes",
    description: "Guantes sin equipar, de Poco Comun a Legendaria. Confirmado contra datos reales (mainType 3, subType 3).",
    matches: (item) => item.mainType === EQUIPMENT_SLOT.GLOVES.mainType && item.subType === EQUIPMENT_SLOT.GLOVES.subType,
    gradeable: true,
    gradeCap: "5",
  },
  {
    id: "equipment-boots",
    category: "equipment",
    label: "Botas",
    description: "Botas sin equipar, de Poco Comun a Legendaria. Confirmado contra datos reales (mainType 3, subType 4).",
    matches: (item) => item.mainType === EQUIPMENT_SLOT.BOOTS.mainType && item.subType === EQUIPMENT_SLOT.BOOTS.subType,
    gradeable: true,
    gradeCap: "5",
  },
  {
    id: "equipment-belt",
    category: "equipment",
    label: "Cinturón",
    description: "Cinturon sin equipar, de Poco Comun a Legendaria. Confirmado contra datos reales (mainType 3, subType 5).",
    matches: (item) => item.mainType === EQUIPMENT_SLOT.BELT.mainType && item.subType === EQUIPMENT_SLOT.BELT.subType,
    gradeable: true,
    gradeCap: "5",
  },
  {
    id: "equipment-necklace",
    category: "equipment",
    label: "Collar",
    description: "Collar sin equipar, de Poco Comun a Legendaria. Confirmado contra datos reales (mainType 4, subType 1).",
    matches: (item) => item.mainType === EQUIPMENT_SLOT.NECKLACE.mainType && item.subType === EQUIPMENT_SLOT.NECKLACE.subType,
    gradeable: true,
    gradeCap: "5",
  },
  {
    id: "equipment-bracelet",
    category: "equipment",
    label: "Brazalete",
    description: "Brazalete sin equipar, de Poco Comun a Legendaria. Confirmado contra datos reales (mainType 4, subType 2).",
    matches: (item) => item.mainType === EQUIPMENT_SLOT.BRACELET.mainType && item.subType === EQUIPMENT_SLOT.BRACELET.subType,
    gradeable: true,
    gradeCap: "5",
  },
  {
    id: "equipment-ring",
    category: "equipment",
    label: "Anillo",
    description: "Anillo sin equipar, de Poco Comun a Legendaria. Confirmado contra datos reales (mainType 4, subType 3).",
    matches: (item) => item.mainType === EQUIPMENT_SLOT.RING.mainType && item.subType === EQUIPMENT_SLOT.RING.subType,
    gradeable: true,
    gradeCap: "5",
  },
  {
    id: "equipment-earrings",
    category: "equipment",
    label: "Aros/Pendientes",
    description: "Aros/pendientes sin equipar, de Poco Comun a Legendaria. Confirmado contra datos reales (mainType 4, subType 4).",
    matches: (item) => item.mainType === EQUIPMENT_SLOT.EARRINGS.mainType && item.subType === EQUIPMENT_SLOT.EARRINGS.subType,
    gradeable: true,
    gradeCap: "5",
  },
  {
    id: "equipment-medallion",
    category: "equipment",
    label: "Medallón",
    description:
      'Medallon sin equipar, de Poco Comun a Legendaria. Confirmado contra datos reales (mainType 4, subType 5) -- slot "bonus" encontrado en la encuesta de equipamiento, no pedido originalmente.',
    matches: (item) => item.mainType === EQUIPMENT_SLOT.MEDALLION.mainType && item.subType === EQUIPMENT_SLOT.MEDALLION.subType,
    gradeable: true,
    gradeCap: "5",
  },
  {
    id: "equipment-charm",
    category: "equipment",
    label: "Amuleto",
    description:
      'Amuleto sin equipar, de Poco Comun a Legendaria. Confirmado contra datos reales (mainType 4, subType 6) -- slot "bonus" encontrado en la encuesta de equipamiento, no pedido originalmente.',
    matches: (item) => item.mainType === EQUIPMENT_SLOT.CHARM.mainType && item.subType === EQUIPMENT_SLOT.CHARM.subType,
    gradeable: true,
    gradeCap: "5",
  },
  {
    id: "equipment-majestic-seal",
    category: "equipment",
    label: "Sello Majestuoso",
    description:
      'Sello majestuoso sin equipar, de Poco Comun a Legendaria. Confirmado contra datos reales (mainType 4, subType 7) -- slot "bonus" encontrado en la encuesta de equipamiento, no pedido originalmente.',
    matches: (item) => item.mainType === EQUIPMENT_SLOT.MAJESTIC_SEAL.mainType && item.subType === EQUIPMENT_SLOT.MAJESTIC_SEAL.subType,
    gradeable: true,
    gradeCap: "5",
  },
  {
    // Arma principal (mainType 2) -- faltaba en el picker de Equipamiento (reporte del
    // dueño, nov 2026: "en equipamiento va el arma y el arma secundaria"); el preset
    // generico "equipment" de arriba ya la incluia (mainType 2 esta en
    // EQUIPMENT_MAIN_TYPES desde la encuesta de 780+ cuentas), pero no tenia su propio
    // filtro individual como las demas piezas de equipo. Sin subType especifico (a
    // diferencia de las piezas de armadura/accesorio de arriba, que si confirmaron
    // subType contra datos reales) porque no hay una encuesta que haya confirmado si
    // mainType 2 tiene un unico subType o varios segun el tipo de arma -- matchea solo
    // por mainType, igual de conservador que arma secundaria antes de su encuesta.
    id: "equipment-weapon",
    category: "equipment",
    label: "Arma",
    description:
      "Arma principal sin equipar (espada/abanico/baston/arco/lanza/libro/guantes de combate segun la clase), de Poco Comun a Legendaria. mainType 2 -- confirmado que existe en la encuesta de 780+ cuentas (preset \"Equipamiento\" general), subType no confirmado todavia.",
    matches: (item) => item.mainType === 2,
    gradeable: true,
    gradeCap: "5",
  },
  {
    id: "equipment-secondary-weapon",
    category: "equipment",
    label: "Arma Secundaria",
    description:
      "Arma secundaria sin equipar (daga/abanico/plumero/carcaj/lanza corta/tomo/disco segun la clase), de Poco Comun a Legendaria. Confirmado contra datos reales (mainType 20, subType 1 -- unico subtype visto en este mainType).",
    matches: (item) =>
      item.mainType === EQUIPMENT_SLOT.SECONDARY_WEAPON.mainType && item.subType === EQUIPMENT_SLOT.SECONDARY_WEAPON.subType,
    gradeable: true,
    gradeCap: "5",
  },
  {
    // Tesoro Ancestral (Ancient Treasure): familia de accesorios SEPARADA de los
    // accesorios comunes de arriba (equipment-ring/necklace/bracelet/earrings, mainType
    // 4) -- se consiguen de cajas EXDRA, no son lo mismo (pregunta explicita del dueño,
    // nov 2026, viendo el picker real de xdraco: "en efecto tesoros ancestrales no son lo
    // mismo que accesorios"). mainType 26, ya estaba incluido en EQUIPMENT_MAIN_TYPES
    // (el catch-all "equipment" de arriba ya lo contaba). Catch-all de "cualquier pieza"
    // -- se mantiene junto a los 4 presets individuales de abajo, mismo patron que el
    // preset generico "equipment" conviviendo con equipment-chest/legs/etc.
    id: "ancient-treasure-accessory",
    category: "equipment",
    label: "Tesoro Ancestral",
    description:
      "Anillo/Collar/Brazalete/Aretes de Tesoro Ancestral sin equipar (de cajas EXDRA, familia distinta a los accesorios comunes), de Poco Comun a Legendaria. mainType 26 -- confirmado que existe en la encuesta de 780+ cuentas (preset \"Equipamiento\" general).",
    matches: (item) => item.mainType === 26,
    gradeable: true,
    gradeCap: "5",
  },
  // --- Piezas individuales de Tesoro Ancestral (pedido explicito del dueño, nov 2026:
  // "armalo... son en total 4 tesoros ancestrales en una cuenta level 155 o superior").
  // Sin subType confirmado para este mainType (el dataset de referencia -- proyecto
  // hermano MIR4-Rentabilidad, data/datos.json, 1161 items reales de mainType 26 -- no
  // trae subType en su formato compacto), asi que se matchea por NOMBRE real en vez de
  // subType (mismo patron que la mayoria de presets de materiales/piedras de este
  // archivo): los 4 nombres reales confirmados son "Ragnos's Ring/Necklace/Bracelet/
  // Earrings" (con prefijo [UC]/[R]/[E]/etc de grado). El regex de fin de palabra evita
  // que "Ring" matchee "Earrings" (termina en "rings", no en "ring").
  {
    id: "ancient-treasure-ring",
    category: "equipment",
    label: "Tesoro Ancestral - Anillo",
    description:
      'Anillo de Tesoro Ancestral ("Ragnos\'s Ring") sin equipar, de Poco Comun a Legendaria. Confirmado contra datos reales (proyecto hermano MIR4-Rentabilidad, 1161 items mainType 26 escaneados).',
    matches: (item) => item.mainType === 26 && /ring$/i.test(item.itemName),
    gradeable: true,
    gradeCap: "5",
  },
  {
    id: "ancient-treasure-necklace",
    category: "equipment",
    label: "Tesoro Ancestral - Collar",
    description:
      'Collar de Tesoro Ancestral ("Ragnos\'s Necklace") sin equipar, de Poco Comun a Legendaria. Confirmado contra datos reales (proyecto hermano MIR4-Rentabilidad, 1161 items mainType 26 escaneados).',
    matches: (item) => item.mainType === 26 && /necklace$/i.test(item.itemName),
    gradeable: true,
    gradeCap: "5",
  },
  {
    id: "ancient-treasure-bracelet",
    category: "equipment",
    label: "Tesoro Ancestral - Brazalete",
    description:
      'Brazalete de Tesoro Ancestral ("Ragnos\'s Bracelet") sin equipar, de Poco Comun a Legendaria. Confirmado contra datos reales (proyecto hermano MIR4-Rentabilidad, 1161 items mainType 26 escaneados).',
    matches: (item) => item.mainType === 26 && /bracelet$/i.test(item.itemName),
    gradeable: true,
    gradeCap: "5",
  },
  {
    id: "ancient-treasure-earrings",
    category: "equipment",
    label: "Tesoro Ancestral - Aretes",
    description:
      'Aretes de Tesoro Ancestral ("Ragnos\'s Earrings") sin equipar, de Poco Comun a Legendaria. Confirmado contra datos reales (proyecto hermano MIR4-Rentabilidad, 1161 items mainType 26 escaneados).',
    matches: (item) => item.mainType === 26 && /earrings$/i.test(item.itemName),
    gradeable: true,
    gradeCap: "5",
  },
  {
    id: "promotion-constitution",
    category: "other",
    label: "Materiales de Promocion/Constitucion",
    description:
      "Pildoras de virtud, Yang/Yin, Century Fruit, Purified Water, Growth Draught, etc (subir Chi/Constitucion).",
    matches: (item) => promotionConstitution.test(item.itemName),
    gradeable: false,
  },
  {
    id: "steel",
    category: "materials",
    subcategory: "crafting",
    label: "Acero (Steel)",
    description: "Steel, material de artesania para fabricar equipo.",
    matches: (item) => steelMaterial.test(item.itemName),
    gradeable: true,
  },
  {
    id: "platinum",
    category: "materials",
    subcategory: "crafting",
    label: "Platino (Platinum)",
    description: "Platinum, material de artesania para fabricar equipo.",
    matches: (item) => platinumMaterial.test(item.itemName),
    gradeable: true,
  },
  {
    id: "old-silver",
    category: "summons",
    label: "Old Silver",
    description:
      "Old Silver -- recategorizado de Materiales a Invocaciones (nov 2026, pedido del dueño: no es material de fabricacion, es para obtener Copper). Confirmado contra datos reales (encuesta de 183 cuentas): mainType 14, el MISMO cluster que Quintessence Crystal/Soul Crystal/Old Silver ya usan en este catalogo para la economia de invocacion/gacha de Combine -- no comparte mainType con Steel/Platinum ni con ningun otro material de crafteo real.",
    matches: (item) => item.mainType === BOSS_SUMMON_MAIN_TYPE && oldSilverMaterial.test(item.itemName),
    gradeable: false,
  },
  {
    id: "soul-stone-crystal",
    category: "summons",
    label: "Soul Stone / Soul Crystal",
    description:
      "Blood/Celestial/Soaring Soul Crystal -- recategorizado de Materiales a Invocaciones (nov 2026, pedido del dueño: son materiales de invocacion de boss, no de fabricacion de equipo). Confirmado contra datos reales (encuesta de 183 cuentas): mainType 14, igual que Old Silver y Quintessence Crystal (ya en category summons). El guard de mainType se agrego ahora porque el regex de nombre solo (\"soul stone|soul crystal\") tambien atrapaba \"Purified Soul Stone\" (mainType 9, un item real DISTINTO que ya tiene su propio preset purified-soul-stone) -- con el guard ya no se cruzan.",
    matches: (item) => item.mainType === BOSS_SUMMON_MAIN_TYPE && soulStoneCrystalMaterial.test(item.itemName),
    gradeable: true,
  },
  {
    id: "enhancement-materials",
    category: "materials",
    subcategory: "crafting",
    label: "Materiales de Mejora",
    description:
      "Piedras de mejora (Special/Darkened/Dragon Artifact Enhancement Stone) y aceites de bendicion. Combina con la rareza de abajo.",
    matches: (item) => enhancementMaterials.test(item.itemName),
    gradeable: true,
  },
  {
    id: "divine-dragon-enhancement-stone",
    category: "materials",
    subcategory: "growth-stones",
    label: "Divine Dragon's Enhancement Stone",
    description:
      "Divine Dragon's Enhancement Stone (no incluye la variante Dragon Artifact ni los Shards). Combina con la rareza de abajo. Movido de Fabricacion/crafting a Crecimiento/piedras-de-desarrollo (nov 2026): es parte de la familia Enhancement Stone (mainType 5), no un ingrediente crudo.",
    matches: (item) =>
      divineDragonEnhancementStone.test(item.itemName) &&
      !divineDragonEnhancementStoneExclude.test(item.itemName),
    gradeable: true,
  },
  {
    id: "purified-soul-stone",
    category: "materials",
    subcategory: "crafting",
    label: "Purified Soul Stone",
    description: "Purified Soul Stone. Combina con la rareza de abajo.",
    matches: (item) => purifiedSoulStone.test(item.itemName),
    gradeable: true,
  },
  {
    id: "mineral-fluid",
    category: "materials",
    subcategory: "training",
    label: "Mineral Fluid",
    description:
      'Mineral Fluid "a secas" (el frasco chico, SIN la variante Azureum -- esa ahora es su propio preset, ver azureum-mineral-fluid abajo). De Poco Comun a Epica -- NO existe un "[L] Mineral Fluid" a secas en datos reales, en Legendaria solo existe la variante Azureum. No incluye las cajas Selection Box. Movido de Fabricacion/herbs a Crecimiento/entrenamiento (nov 2026, encuesta de 183 cuentas): mainType 5, igual que Flower Oil/Unihorn Slice/Snow Panax/Noirsoul Herb -- cluster distinto del mainType 9 que usan los herbs crudos (Herb Root/Leaf, Reishi).',
    matches: (item) =>
      item.mainType === MINERAL_FLUID_MAIN_TYPE && mineralFluid.test(item.itemName) && !azureumMineralFluid.test(item.itemName),
    gradeable: true,
  },
  {
    id: "azureum-mineral-fluid",
    category: "materials",
    subcategory: "training",
    label: "Azureum Mineral Fluid",
    description:
      'Azureum Mineral Fluid (el "frasco grande"/gordito) -- variante real distinta de Mineral Fluid a secas, confirmada contra datos reales (proyecto hermano MIR4-Rentabilidad): "Epic Azureum Mineral Fluid" (grado 4) y "[L] Azureum Mineral Fluid" (grado 5), NO existe en Poco Comun/Rara. mainType 5.',
    matches: (item) => item.mainType === MINERAL_FLUID_MAIN_TYPE && azureumMineralFluid.test(item.itemName),
    gradeable: true,
  },
  {
    id: "enchant-scroll",
    category: "materials",
    subcategory: "enchant-scrolls",
    label: "Enchant Scroll",
    description:
      'Enchant Scroll a secas (no incluye TE/Dragon Artifact/Magical Soul Orb Enchant Scroll). Movido de Sundry/other a Materiales/Crecimiento/pergaminos-encantadores (nov 2026, pedido del dueño: "pergaminos encantadores" va dentro de la taxonomia de Materiales, no de Sundry).',
    matches: (item) => isExactlyEnchantScroll(item.itemName),
    gradeable: false,
  },
  {
    id: "life-essence",
    category: "materials",
    subcategory: "herbs",
    label: "Life Essence (Esencia/Elixir de Vida)",
    description:
      'Life Essence a secas (no incluye "[Grade] Life Essence Box"). Es grado Poco Comun. Tambien conocida como Esencia de Vida.',
    matches: (item) => isExactlyLifeEssence(item.itemName),
    gradeable: false,
  },
  {
    id: "glittering-powder",
    category: "materials",
    subcategory: "herbs",
    label: "Glittering Powder (Polvo Brillante)",
    description:
      'Glittering Powder a secas (no incluye "[Grade] Glittering Powder Box"). Es grado Poco Comun.',
    matches: (item) => isExactlyGlitteringPowder(item.itemName),
    gradeable: false,
  },
  {
    id: "summon-ticket",
    category: "summons",
    label: "Summon Ticket (invocaciones)",
    description:
      "Todas las variantes de Summon Ticket juntas (Dragon Material/Scale/Leather/Horn/Claw/Eye/Sphere/Heart, Spirit Stone, Spirit Treasure, Magic Stone, Mystical Piece). No incluye las cajas Selection Box.",
    matches: (item) => summonTicket.test(item.itemName) && !summonTicketExclude.test(item.itemName),
    gradeable: false,
  },
  {
    id: "exchange-ticket",
    category: "summons",
    label: "Exchange Ticket (cualquier tipo)",
    description:
      "Cualquier \"Exchange Ticket\" -- confirmado contra datos reales: Equipment (Rara/Epica), Festive Tree (tocado/outfit), Skill Tome, Spirit Stone Legendario, y los \"Special Exchange Ticket\" genericos. Tambien agarra las 12 variantes de mascota con nombre propio (White Heart Fluffy, Jolly Light, etc. -- no vistas aun en una venta real, item poco comun). No incluye \"Exchange Ticket Fragment\" (un componente distinto, no el ticket en si).",
    matches: (item) => exchangeTicket.test(item.itemName),
    gradeable: false,
  },
  {
    id: "dragon-claw",
    category: "materials",
    subcategory: "dragon",
    label: "Garra de Dragón (Dragon Claw)",
    description:
      'Dragon Claw (y variantes con color, si existen). Confirmado contra datos reales (encuesta de 152 cuentas reales, nov 2026): sin variantes de color vistas para esta parte puntual.',
    matches: (item) => item.mainType === DRAGON_MATERIAL_MAIN_TYPE && dragonClaw.test(item.itemName),
    gradeable: true,
  },
  {
    id: "dragon-eye",
    category: "materials",
    subcategory: "dragon",
    label: "Ojo de Dragón (Dragon Eye)",
    description:
      'Dragon Eye (y variantes con color, si existen). Confirmado contra datos reales (encuesta de 152 cuentas reales, nov 2026): sin variantes de color vistas para esta parte puntual.',
    matches: (item) => item.mainType === DRAGON_MATERIAL_MAIN_TYPE && dragonEye.test(item.itemName),
    gradeable: true,
  },
  {
    id: "dragon-heart",
    category: "materials",
    subcategory: "dragon",
    label: "Corazón de Dragón (Dragon Heart)",
    description:
      'Dragon Heart (y variantes con color, si existen). Confirmado contra datos reales (encuesta de 152 cuentas reales, nov 2026): sin variantes de color vistas para esta parte puntual.',
    matches: (item) => item.mainType === DRAGON_MATERIAL_MAIN_TYPE && dragonHeart.test(item.itemName),
    gradeable: true,
  },
  {
    id: "dragon-horn",
    category: "materials",
    subcategory: "dragon",
    label: "Cuerno de Dragón (Dragon Horn)",
    description:
      'Dragon Horn, incluidas las variantes con color ("Blue Dragon Horn" en Rara/Epica, "White"/"Black Dragon Horn" en Epica) -- confirmado contra datos reales (encuesta de 152 cuentas reales, nov 2026). El color coexiste con la version sin color al MISMO grado, no indica una rareza distinta.',
    matches: (item) => item.mainType === DRAGON_MATERIAL_MAIN_TYPE && dragonHorn.test(item.itemName),
    gradeable: true,
  },
  {
    id: "dragon-leather",
    category: "materials",
    subcategory: "dragon",
    label: "Cuero de Dragón (Dragon Leather)",
    description:
      'Dragon Leather, incluidas las variantes con color ("Blue Dragon Leather" en Rara/Epica, "White"/"Black Dragon Leather" en Epica) -- confirmado contra datos reales (encuesta de 152 cuentas reales, nov 2026). El color coexiste con la version sin color al MISMO grado, no indica una rareza distinta.',
    matches: (item) => item.mainType === DRAGON_MATERIAL_MAIN_TYPE && dragonLeather.test(item.itemName),
    gradeable: true,
  },
  {
    id: "dragon-scale",
    category: "materials",
    subcategory: "dragon",
    label: "Escama de Dragón (Dragon Scale)",
    description:
      'Dragon Scale, incluida la variante con color ("Blue Dragon Scale" en Rara/Epica) -- confirmado contra datos reales (encuesta de 152 cuentas reales, nov 2026). El color coexiste con la version sin color al MISMO grado, no indica una rareza distinta.',
    matches: (item) => item.mainType === DRAGON_MATERIAL_MAIN_TYPE && dragonScale.test(item.itemName),
    gradeable: true,
  },
  {
    id: "dragon-sphere",
    category: "materials",
    subcategory: "dragon",
    label: "Esfera de Dragón (Dragon Sphere)",
    description:
      'Dragon Sphere (y variantes con color, si existen). Confirmado contra datos reales (encuesta de 152 cuentas reales, nov 2026): sin variantes de color vistas para esta parte puntual.',
    matches: (item) => item.mainType === DRAGON_MATERIAL_MAIN_TYPE && dragonSphere.test(item.itemName),
    gradeable: true,
  },
  {
    id: "sinner-wanted-poster",
    category: "other",
    label: "Sinner Wanted Poster",
    description: "Sinner Wanted Poster, material de crafteo de grado Rara.",
    matches: (item) => isExactlySinnerWantedPoster(item.itemName),
    gradeable: false,
  },
  {
    id: "forsaken-badge",
    category: "summons",
    label: "Forsaken Badge (insignias de invocacion)",
    description:
      "Todas las variantes de \"Forsaken Badge of [Ejercito] [Jefe]\" (pergaminos de invocacion especial, no materiales). Nombre confirmado por captura del usuario, no visto aun en una venta real del marketplace. Grado visto: Inusual.",
    matches: (item) => forsakenBadge.test(item.itemName),
    gradeable: false,
  },
  {
    id: "boss-summon-items",
    category: "summons",
    label: "Invocaciones de Boss (familia completa)",
    description:
      "Toda la familia de invocacion de jefes por mainType (Summon Badge, Summoning Scroll, Scroll of Demon Sealing de cualquier jefe) -- confirmado contra una encuesta de 185 cuentas reales.",
    matches: (item) => item.mainType === BOSS_SUMMON_MAIN_TYPE,
    gradeable: false,
  },
  {
    id: "magic-square-ticket",
    category: "summons",
    label: "Ticket de Cuadrado (Magic Square)",
    description:
      "Confirmado contra datos reales: agarra \"Magic Square Ticket\" y \"Fissured Magic Square Ticket\" (son dos items distintos, ambos incluidos).",
    matches: (item) => magicSquareTicket.test(item.itemName),
    gradeable: false,
  },
  {
    id: "secret-peak-ticket",
    category: "summons",
    label: "Ticket de Cima (Secret Peak)",
    description:
      "Confirmado contra datos reales: agarra \"Secret Peak Ticket\" y \"Fissured Secret Peak Ticket\" (son dos items distintos, ambos incluidos).",
    matches: (item) => secretPeakTicket.test(item.itemName),
    gradeable: false,
  },
  {
    id: "raid-ticket",
    category: "summons",
    label: "Ticket de Asalto (Raid)",
    description: "Raid Ticket. Confirmado contra datos reales.",
    matches: (item) => raidTicket.test(item.itemName),
    gradeable: false,
  },
  {
    id: "boss-raid-ticket",
    category: "summons",
    label: "Ticket de Asalto al Jefe (Boss Raid)",
    description: "Boss Raid Ticket. Confirmado contra datos reales.",
    matches: (item) => bossRaidTicket.test(item.itemName),
    gradeable: false,
  },
  {
    id: "skill-tomes",
    category: "other",
    label: "Tomos de Habilidad",
    description: "Skill Tome / Skill Arcane Tome (no incluye cajas ni tickets de canje).",
    matches: (item) => skillTome.test(item.itemName) && !skillTomeExclude.test(item.itemName),
    gradeable: false,
  },
  {
    id: "magic-stones-spirit-pieces",
    category: "magic-stones",
    label: "Cualquier Piedra Magica / Pieza de Espiritu",
    description:
      "El filtro amplio: Magic Stone, Mystical Piece, Spirit Stone/Treasure sueltos, de cualquier tipo, juntos (no las cajas que los contienen). Si buscas un tipo puntual, usa los de abajo.",
    matches: (item) => magicStoneOrSpiritPiece.test(item.itemName) && !isBox.test(item.itemName),
    gradeable: true,
  },
  // Tesoro de Espiritu individual -- antes solo vivia adentro del catch-all de arriba
  // (confirmado real desde siempre, ver magicStoneOrSpiritPiece), pedido explicito del
  // dueño (nov 2026, para Mineros): "saber cuantos tesoros de espiritu tiene la cuenta y
  // de que grado" como su propio filtro, no mezclado con Magic Stone/Mystical Piece/
  // Spirit Stone. Sin gradeCap confirmado -- se deja sin tope, igual que el catch-all.
  {
    id: "spirit-treasure",
    category: "magic-stones",
    label: "Tesoro de Espiritu",
    description: "Spirit Treasure a secas (no Spirit Stone, que es un item distinto). Confirmado real (ver magicStoneOrSpiritPiece).",
    matches: (item) => /spirit treasure$/i.test(item.itemName),
    gradeable: true,
  },
  {
    id: "magic-stone-agility",
    category: "magic-stones",
    label: "Magic Stone de Agilidad",
    description: "Magic Stone of Agility (y su variante II). Confirmado contra datos reales.",
    matches: (item) => magicStoneAgility.test(item.itemName) && !magicStoneExclude.test(item.itemName),
    gradeable: true,
  },
  {
    id: "magic-stone-antidemon",
    category: "magic-stones",
    label: "Magic Stone de Antidemonio",
    description: "Magic Stone of Antidemon (y su variante II). Confirmado contra datos reales.",
    matches: (item) => magicStoneAntidemon.test(item.itemName) && !magicStoneExclude.test(item.itemName),
    gradeable: true,
  },
  {
    id: "magic-stone-awakening",
    category: "magic-stones",
    label: "Magic Stone de Despertar",
    description: "Magic Stone of Awakening (y su variante II). Confirmado contra datos reales.",
    matches: (item) => magicStoneAwakening.test(item.itemName) && !magicStoneExclude.test(item.itemName),
    gradeable: true,
  },
  {
    id: "magic-stone-destruction",
    category: "magic-stones",
    label: "Magic Stone de Destruccion",
    description: "Magic Stone of Destruction (y su variante II). Confirmado contra datos reales.",
    matches: (item) => magicStoneDestruction.test(item.itemName) && !magicStoneExclude.test(item.itemName),
    gradeable: true,
  },
  {
    id: "magic-stone-focus",
    category: "magic-stones",
    label: "Magic Stone de Enfoque",
    description: "Magic Stone of Focus (y su variante II). Confirmado contra datos reales.",
    matches: (item) => magicStoneFocus.test(item.itemName) && !magicStoneExclude.test(item.itemName),
    gradeable: true,
  },
  {
    id: "magic-stone-force",
    category: "magic-stones",
    label: "Magic Stone de Fuerza",
    description: "Magic Stone of Force (y su variante II). Confirmado contra datos reales.",
    matches: (item) => magicStoneForce.test(item.itemName) && !magicStoneExclude.test(item.itemName),
    gradeable: true,
  },
  {
    id: "magic-stone-growth",
    category: "magic-stones",
    label: "Magic Stone de Crecimiento",
    description: "Magic Stone of Growth (y su variante II). Confirmado contra datos reales.",
    matches: (item) => magicStoneGrowth.test(item.itemName) && !magicStoneExclude.test(item.itemName),
    gradeable: true,
  },
  {
    id: "magic-stone-mana",
    category: "magic-stones",
    label: "Magic Stone de Mana",
    description: "Magic Stone of Mana (y su variante II). Confirmado contra datos reales.",
    matches: (item) => magicStoneMana.test(item.itemName) && !magicStoneExclude.test(item.itemName),
    gradeable: true,
  },
  {
    id: "magic-stone-precision",
    category: "magic-stones",
    label: "Magic Stone de Precision",
    description: "Magic Stone of Precision (y su variante II). Confirmado contra datos reales.",
    matches: (item) => magicStonePrecision.test(item.itemName) && !magicStoneExclude.test(item.itemName),
    gradeable: true,
  },
  {
    id: "magic-stone-vigor",
    category: "magic-stones",
    label: "Magic Stone de Vigor",
    description: "Magic Stone of Vigor (y su variante II). Confirmado contra datos reales.",
    matches: (item) => magicStoneVigor.test(item.itemName) && !magicStoneExclude.test(item.itemName),
    gradeable: true,
  },
  {
    id: "magic-stone-madness",
    category: "magic-stones",
    label: "Magic Stone de Locura",
    description: "Magic Stone of Madness -- solo visto en grado Legendaria en datos reales.",
    matches: (item) => magicStoneMadness.test(item.itemName),
    gradeable: false,
  },
  {
    // Re-categorizado de "magic-stones" a "materials"/ascension (nov 2026, pedido
    // explicito del dueño viendo el picker real: "esto es un material de crecimiento...
    // aqui esta mal eso sacado"). Pese al nombre ("Magic Stone"), funcionalmente es un
    // material de Ascenso -- mainType 7, el MISMO cluster real que blue-devil-stone/
    // purified-water/virtue-pill (confirmado contra datos reales, proyecto hermano
    // MIR4-Rentabilidad: 1857 items escaneados, siempre mainType 7, grados 1-5). La
    // decision anterior de dejarlo en "magic-stones" por similitud de nombre era
    // incorrecta -- se revierte.
    id: "moonlight-magic-stone",
    category: "materials",
    subcategory: "ascension",
    label: "Moonlight Magic Stone",
    description: "Moonlight Magic Stone -- pese al nombre, es un material de Ascenso (mainType 7, mismo cluster que Blue Devil Stone/Purified Water/Virtue Pill), no una Magic Stone de combate. Confirmado contra datos reales.",
    matches: (item) => item.mainType === ASCENSION_MATERIAL_MAIN_TYPE && moonlightMagicStone.test(item.itemName),
    gradeable: true,
    gradeCap: "5",
  },
  {
    id: "mystical-piece-adamantine",
    category: "magic-stones",
    label: "Mystical Piece Adamantina",
    description: "Adamantine Mystical Piece. Confirmado contra datos reales.",
    matches: (item) => mysticalPieceAdamantine.test(item.itemName),
    gradeable: true,
    gradeCap: "5",
  },
  {
    id: "mystical-piece-antidemon",
    category: "magic-stones",
    label: "Mystical Piece Antidemonio",
    description: "Antidemon Mystical Piece. Confirmado contra datos reales.",
    matches: (item) => mysticalPieceAntidemon.test(item.itemName),
    gradeable: true,
    gradeCap: "5",
  },
  {
    id: "mystical-piece-awakening",
    category: "magic-stones",
    label: "Mystical Piece de Despertar",
    description: "Awakening Mystical Piece. Confirmado contra datos reales.",
    matches: (item) => mysticalPieceAwakening.test(item.itemName),
    gradeable: true,
    gradeCap: "5",
  },
  {
    id: "mystical-piece-bronze-armor",
    category: "magic-stones",
    label: "Mystical Piece Armadura de Bronce",
    description: "Bronze Armor Mystical Piece. Confirmado contra datos reales.",
    matches: (item) => mysticalPieceBronzeArmor.test(item.itemName),
    gradeable: true,
    gradeCap: "5",
  },
  {
    id: "mystical-piece-death",
    category: "magic-stones",
    label: "Mystical Piece de Muerte",
    description: "Death Mystical Piece. Confirmado contra datos reales.",
    matches: (item) => mysticalPieceDeath.test(item.itemName),
    gradeable: true,
    gradeCap: "5",
  },
  {
    id: "mystical-piece-defense",
    category: "magic-stones",
    label: "Mystical Piece de Defensa",
    description: "Defense Mystical Piece. Confirmado contra datos reales.",
    matches: (item) => mysticalPieceDefense.test(item.itemName),
    gradeable: true,
    gradeCap: "5",
  },
  {
    id: "mystical-piece-eva",
    category: "magic-stones",
    label: "Mystical Piece de Evasion",
    description: "EVA Mystical Piece. Confirmado contra datos reales.",
    matches: (item) => mysticalPieceEva.test(item.itemName),
    gradeable: true,
    gradeCap: "5",
  },
  {
    id: "mystical-piece-force",
    category: "magic-stones",
    label: "Mystical Piece de Fuerza",
    description: "Force Mystical Piece. Confirmado contra datos reales.",
    matches: (item) => mysticalPieceForce.test(item.itemName),
    gradeable: true,
    gradeCap: "5",
  },
  {
    id: "mystical-piece-gathering",
    category: "magic-stones",
    label: "Mystical Piece de Recoleccion",
    description: "Gathering Mystical Piece. Confirmado contra datos reales.",
    matches: (item) => mysticalPieceGathering.test(item.itemName),
    gradeable: true,
    gradeCap: "5",
  },
  {
    id: "mystical-piece-gold",
    category: "magic-stones",
    label: "Mystical Piece de Oro",
    description: "Gold Mystical Piece. Confirmado contra datos reales.",
    matches: (item) => mysticalPieceGold.test(item.itemName),
    gradeable: true,
    gradeCap: "5",
  },
  {
    id: "mystical-piece-hp",
    category: "magic-stones",
    label: "Mystical Piece de PS",
    description: "HP Mystical Piece. Confirmado contra datos reales.",
    matches: (item) => mysticalPieceHp.test(item.itemName),
    gradeable: true,
    gradeCap: "5",
  },
  {
    id: "mystical-piece-impervious",
    category: "magic-stones",
    label: "Mystical Piece Imperturbable",
    description: "Impervious Mystical Piece. Confirmado contra datos reales.",
    matches: (item) => mysticalPieceImpervious.test(item.itemName),
    gradeable: true,
    gradeCap: "5",
  },
  {
    id: "mystical-piece-iron-wall",
    category: "magic-stones",
    label: "Mystical Piece Muro de Hierro",
    description: "Iron Wall Mystical Piece. Confirmado contra datos reales.",
    matches: (item) => mysticalPieceIronWall.test(item.itemName),
    gradeable: true,
    gradeCap: "5",
  },
  {
    id: "mystical-piece-mana",
    category: "magic-stones",
    label: "Mystical Piece de Mana",
    description: "Mana Mystical Piece. Confirmado contra datos reales.",
    matches: (item) => mysticalPieceMana.test(item.itemName),
    gradeable: true,
    gradeCap: "5",
  },
  {
    id: "mystical-piece-master",
    category: "magic-stones",
    label: "Mystical Piece Maestro",
    description: "Master Mystical Piece. Confirmado contra datos reales.",
    matches: (item) => mysticalPieceMaster.test(item.itemName),
    gradeable: true,
    gradeCap: "5",
  },
  {
    id: "mystical-piece-mastery",
    category: "magic-stones",
    label: "Mystical Piece de Maestria",
    description: "Mastery Mystical Piece. Confirmado contra datos reales.",
    matches: (item) => mysticalPieceMastery.test(item.itemName),
    gradeable: true,
    gradeCap: "5",
  },
  {
    id: "mystical-piece-mining",
    category: "magic-stones",
    label: "Mystical Piece de Mineria",
    description: "Mining Mystical Piece. Confirmado contra datos reales.",
    matches: (item) => mysticalPieceMining.test(item.itemName),
    gradeable: true,
    gradeCap: "5",
  },
  {
    id: "mystical-piece-overwhelming",
    category: "magic-stones",
    label: "Mystical Piece Abrumador",
    description: "Overwhelming Mystical Piece. Confirmado contra datos reales.",
    matches: (item) => mysticalPieceOverwhelming.test(item.itemName),
    gradeable: true,
    gradeCap: "5",
  },
  {
    id: "mystical-piece-precision",
    category: "magic-stones",
    label: "Mystical Piece de Precision",
    description: "Precision Mystical Piece. Confirmado contra datos reales.",
    matches: (item) => mysticalPiecePrecision.test(item.itemName),
    gradeable: true,
    gradeCap: "5",
  },
  {
    id: "mystical-piece-pulverization",
    category: "magic-stones",
    label: "Mystical Piece de Pulverizacion",
    description: "Pulverization Mystical Piece. Confirmado contra datos reales.",
    matches: (item) => mysticalPiecePulverization.test(item.itemName),
    gradeable: true,
    gradeCap: "5",
  },
  {
    id: "mystical-piece-raging-blow",
    category: "magic-stones",
    label: "Mystical Piece Golpe Furioso",
    description: "Raging Blow Mystical Piece. Confirmado contra datos reales.",
    matches: (item) => mysticalPieceRagingBlow.test(item.itemName),
    gradeable: true,
    gradeCap: "5",
  },
  {
    id: "mystical-piece-safeguard",
    category: "magic-stones",
    label: "Mystical Piece de Resguardo",
    description: "Safeguard Mystical Piece. Confirmado contra datos reales.",
    matches: (item) => mysticalPieceSafeguard.test(item.itemName),
    gradeable: true,
    gradeCap: "5",
  },
  {
    id: "mystical-piece-spellslinger",
    category: "magic-stones",
    label: "Mystical Piece Lanzahechizos",
    description: "Spellslinger Mystical Piece. Confirmado contra datos reales.",
    matches: (item) => mysticalPieceSpellslinger.test(item.itemName),
    gradeable: true,
    gradeCap: "5",
  },
  {
    id: "mystical-piece-steel",
    category: "magic-stones",
    label: "Mystical Piece de Acero",
    description: "Steel Mystical Piece. Confirmado contra datos reales.",
    matches: (item) => mysticalPieceSteel.test(item.itemName),
    gradeable: true,
    gradeCap: "5",
  },
  {
    id: "mystical-piece-subdual",
    category: "magic-stones",
    label: "Mystical Piece de Sometimiento",
    description: "Subdual Mystical Piece. Confirmado contra datos reales.",
    matches: (item) => mysticalPieceSubdual.test(item.itemName),
    gradeable: true,
    gradeCap: "5",
  },
  {
    id: "mystical-piece-training",
    category: "magic-stones",
    label: "Mystical Piece de Entrenamiento",
    description: "Training Mystical Piece. Confirmado contra datos reales.",
    matches: (item) => mysticalPieceTraining.test(item.itemName),
    gradeable: true,
    gradeCap: "5",
  },
  {
    id: "mystical-piece-unexpected-luck",
    category: "magic-stones",
    label: "Mystical Piece Suerte Inesperada",
    description: "Unexpected Luck Mystical Piece. Confirmado contra datos reales.",
    matches: (item) => mysticalPieceUnexpectedLuck.test(item.itemName),
    gradeable: true,
    gradeCap: "5",
  },
  {
    id: "mystical-piece-vanquish",
    category: "magic-stones",
    label: "Mystical Piece Conquistador",
    description: "Vanquish Mystical Piece. Confirmado contra datos reales.",
    matches: (item) => mysticalPieceVanquish.test(item.itemName),
    gradeable: true,
    gradeCap: "5",
  },
  {
    id: "mystical-piece-wealth",
    category: "magic-stones",
    label: "Mystical Piece de Riqueza",
    description: "Wealth Mystical Piece. Confirmado contra datos reales.",
    matches: (item) => mysticalPieceWealth.test(item.itemName),
    gradeable: true,
    gradeCap: "5",
  },
  {
    id: "mystical-piece-adamant",
    category: "magic-stones",
    label: "Mystical Piece Adamante",
    description: "Adamant Mystical Piece. Confirmado contra datos reales.",
    matches: (item) => mysticalPieceAdamant.test(item.itemName),
    gradeable: true,
    gradeCap: "5",
  },
  {
    id: "mystical-piece-celestial-voice",
    category: "magic-stones",
    label: "Mystical Piece de Voz Celestial",
    description: "Celestial Voice Mystical Piece. Confirmado contra datos reales.",
    matches: (item) => mysticalPieceCelestialVoice.test(item.itemName),
    gradeable: true,
    gradeCap: "5",
  },
  {
    id: "mystical-piece-chi-blockade",
    category: "magic-stones",
    label: "Mystical Piece de Bloqueo de Chi",
    description: "Chi Blockade Mystical Piece. Confirmado contra datos reales.",
    matches: (item) => mysticalPieceChiBlockade.test(item.itemName),
    gradeable: true,
    gradeCap: "5",
  },
  {
    id: "mystical-piece-dark-fear",
    category: "magic-stones",
    label: "Mystical Piece de Miedo Oscuro",
    description: "Dark Fear Mystical Piece. Confirmado contra datos reales.",
    matches: (item) => mysticalPieceDarkFear.test(item.itemName),
    gradeable: true,
    gradeCap: "5",
  },
  {
    id: "mystical-piece-deadly-strike",
    category: "magic-stones",
    label: "Mystical Piece de Golpe Mortal",
    description: "Deadly Strike Mystical Piece. Confirmado contra datos reales.",
    matches: (item) => mysticalPieceDeadlyStrike.test(item.itemName),
    gradeable: true,
    gradeCap: "5",
  },
  {
    id: "mystical-piece-energy",
    category: "magic-stones",
    label: "Mystical Piece de Energía",
    description: "Energy Mystical Piece. Confirmado contra datos reales.",
    matches: (item) => mysticalPieceEnergy.test(item.itemName),
    gradeable: true,
    gradeCap: "5",
  },
  {
    id: "mystical-piece-narrow-escape",
    category: "magic-stones",
    label: "Mystical Piece de Escape Apurado",
    description: "Narrow Escape Mystical Piece. Confirmado contra datos reales.",
    matches: (item) => mysticalPieceNarrowEscape.test(item.itemName),
    gradeable: true,
    gradeCap: "5",
  },
  {
    id: "mystical-piece-penetration",
    category: "magic-stones",
    label: "Mystical Piece de Penetración",
    description: "Penetration Mystical Piece. Confirmado contra datos reales.",
    matches: (item) => mysticalPiecePenetration.test(item.itemName),
    gradeable: true,
    gradeCap: "5",
  },
  {
    id: "mystical-piece-rampage",
    category: "magic-stones",
    label: "Mystical Piece de Desenfreno",
    description: "Rampage Mystical Piece. Confirmado contra datos reales.",
    matches: (item) => mysticalPieceRampage.test(item.itemName),
    gradeable: true,
    gradeCap: "5",
  },
  {
    id: "mystical-piece-revival",
    category: "magic-stones",
    label: "Mystical Piece de Reanimación",
    description: "Revival Mystical Piece. Confirmado contra datos reales.",
    matches: (item) => mysticalPieceRevival.test(item.itemName),
    gradeable: true,
    gradeCap: "5",
  },
  {
    id: "mystical-piece-self-defense",
    category: "magic-stones",
    label: "Mystical Piece de Autodefensa",
    description: "Self-Defense Mystical Piece. Confirmado contra datos reales.",
    matches: (item) => mysticalPieceSelfDefense.test(item.itemName),
    gradeable: true,
    gradeCap: "5",
  },
  {
    id: "mystical-piece-shapeshift",
    category: "magic-stones",
    label: "Mystical Piece de Metamorfosis",
    description: "Shapeshift Mystical Piece. Confirmado contra datos reales.",
    matches: (item) => mysticalPieceShapeshift.test(item.itemName),
    gradeable: true,
    gradeCap: "5",
  },
  {
    id: "mystical-piece-vitality-circulation",
    category: "magic-stones",
    label: "Mystical Piece de Circulación Vital",
    description: "Vitality Circulation Mystical Piece. Confirmado contra datos reales.",
    matches: (item) => mysticalPieceVitalityCirculation.test(item.itemName),
    gradeable: true,
    gradeCap: "5",
  },
  {
    id: "te-boxes",
    category: "boxes",
    label: "Cajas TE",
    description: 'TE Selection Box + cajas de sucesion de arma ("[Nombre] TE Box")',
    matches: (item) => teToken.test(item.itemName) && isBox.test(item.itemName),
    gradeable: false,
  },
  {
    id: "any-box",
    category: "boxes",
    label: "Cualquier caja",
    description: 'Cualquier item cuyo nombre contenga "Box" (cajas de recursos, etc). Combina con la rareza de abajo.',
    matches: (item) => isBox.test(item.itemName),
    gradeable: true,
  },
  {
    id: "selection-boxes",
    category: "boxes",
    label: "Cajas de Seleccion",
    description:
      'Cualquier "Selection Box" (material, magic stone, dragon, summons, etc). Combina con la rareza de abajo.',
    matches: (item) => selectionBox.test(item.itemName),
    gradeable: true,
  },
  {
    id: "summon-ticket-selection-box",
    category: "summons",
    label: "Summon Ticket Selection Box",
    description:
      'Summon Ticket Selection Box (da summons de todo tipo). Marca "Epica" abajo para la version que buscas.',
    matches: (item) => summonTicketSelectionBox.test(item.itemName),
    gradeable: true,
  },
  {
    id: "wayfarer-travel-pass",
    category: "other",
    label: "Wayfarer Travel Pass",
    description: 'Ticket "Wayfarer Travel Pass" (NO es tradeable, es bound siempre).',
    matches: (item) => wayfarerTravelPass.test(item.itemName),
    gradeable: false,
  },
  {
    id: "old-enchant-scroll-box",
    category: "boxes",
    label: "Old Enchant Scroll Box",
    description:
      'Caja sellada: al abrirla da 10/20/30 Enchant Scrolls (casi siempre untradable, baja chance de tradable).',
    matches: (item) => oldEnchantScrollBox.test(item.itemName),
    gradeable: false,
  },
  // --- NUEVOS presets de materiales (encuesta xdraco, 220 cuentas reales, nov 2026) ---
  // Cubren la familia completa de materiales de recoleccion/crafteo vistos en mainType 9
  // (y relacionados 5/7/8) que antes caian en el catch-all "craftable-materials" (ahora
  // oculto de la UI, ver app/api/presets/route.ts).
  {
    id: "herb-root",
    category: "materials",
    subcategory: "herbs",
    label: "Raiz de Hierba (Herb Root)",
    description: "Raiz de Hierba (Herb Root). Confirmado contra datos reales (encuesta de 220 cuentas reales, nov 2026).",
    matches: (item) => /herb root$/i.test(item.itemName),
    gradeable: true,
  },
  {
    id: "herb-leaf",
    category: "materials",
    subcategory: "herbs",
    label: "Hoja de Hierba (Herb Leaf)",
    description: "Hoja de Hierba (Herb Leaf). Confirmado contra datos reales (encuesta de 220 cuentas reales, nov 2026).",
    matches: (item) => /herb leaf$/i.test(item.itemName),
    gradeable: true,
  },
  {
    id: "reishi",
    category: "materials",
    subcategory: "herbs",
    label: "Reishi",
    description: "Reishi. Confirmado contra datos reales (encuesta de 220 cuentas reales, nov 2026).",
    matches: (item) => /reishi$/i.test(item.itemName),
    gradeable: true,
  },
  {
    id: "quintessence",
    category: "materials",
    subcategory: "herbs",
    label: "Quintaesencia (Quintessence)",
    description: "Quintaesencia (Quintessence). Confirmado contra datos reales (encuesta de 220 cuentas reales, nov 2026).",
    matches: (item) => /quintessence$/i.test(item.itemName),
    gradeable: true,
  },
  {
    id: "evil-minded-orb",
    category: "materials",
    subcategory: "crafting",
    label: "Orbe de Mente Malvada (Evil Minded Orb)",
    description: "Orbe de Mente Malvada (Evil Minded Orb). Confirmado contra datos reales (encuesta de 220 cuentas reales, nov 2026). Movido de gems a crafting (nov 2026, pedido directo del dueño, verificado): mainType 9, el mismo cluster que usan Herb Root/Leaf/Reishi y el resto de Fabricacion/crafting, no un item de joyeria aparte.",
    matches: (item) => /evil minded orb$/i.test(item.itemName),
    gradeable: true,
  },
  {
    id: "moon-shadow-stone",
    category: "materials",
    subcategory: "crafting",
    label: "Piedra de Sombra Lunar (Moon Shadow Stone)",
    description: "Piedra de Sombra Lunar (Moon Shadow Stone). Confirmado contra datos reales (encuesta de 220 cuentas reales, nov 2026). Movido de gems a crafting (nov 2026, pedido directo del dueño, verificado): mainType 9, mismo cluster que el resto de Fabricacion/crafting.",
    matches: (item) => /moon shadow stone$/i.test(item.itemName),
    gradeable: true,
  },
  {
    id: "exorcism-bauble",
    category: "materials",
    subcategory: "crafting",
    label: "Amuleto de Exorcismo (Exorcism Bauble)",
    description: "Amuleto de Exorcismo (Exorcism Bauble). Confirmado contra datos reales (encuesta de 220 cuentas reales, nov 2026). Movido de gems a crafting (nov 2026, pedido directo del dueño, verificado): mainType 9, mismo cluster que el resto de Fabricacion/crafting.",
    matches: (item) => /exorcism bauble$/i.test(item.itemName),
    gradeable: true,
  },
  {
    id: "anima-stone",
    category: "materials",
    subcategory: "crafting",
    label: "Piedra de Anima (Anima Stone)",
    description: "Piedra de Anima (Anima Stone). Confirmado contra datos reales (encuesta de 220 cuentas reales, nov 2026). Movido de gems a crafting (nov 2026, pedido directo del dueño, verificado): mainType 9, mismo cluster que el resto de Fabricacion/crafting.",
    matches: (item) => /anima stone$/i.test(item.itemName),
    gradeable: true,
  },
  {
    id: "illuminating-fragment",
    category: "materials",
    subcategory: "crafting",
    label: "Fragmento Iluminador (Illuminating Fragment)",
    description: "Fragmento Iluminador (Illuminating Fragment). Confirmado contra datos reales (encuesta de 220 cuentas reales, nov 2026). Movido de gems a crafting (nov 2026, pedido directo del dueño, verificado): mainType 9, mismo cluster que el resto de Fabricacion/crafting.",
    matches: (item) => /illuminating fragment$/i.test(item.itemName),
    gradeable: true,
  },
  {
    id: "pomegranate-flower",
    category: "materials",
    subcategory: "herbs",
    label: "Flor de Granada (Pomegranate Flower)",
    description: "Flor de Granada (Pomegranate Flower). Confirmado contra datos reales (encuesta de 220 cuentas reales, nov 2026).",
    matches: (item) => /pomegranate flower$/i.test(item.itemName),
    gradeable: true,
  },
  {
    id: "ice-crystal",
    category: "materials",
    subcategory: "crafting",
    label: "Cristal de Hielo (Ice Crystal)",
    description: "Cristal de Hielo (Ice Crystal). Confirmado contra datos reales (encuesta de 220 cuentas reales, nov 2026). Movido de gems a crafting (nov 2026, pedido directo del dueño, verificado): mainType 9, mismo cluster que el resto de Fabricacion/crafting.",
    matches: (item) => /ice crystal$/i.test(item.itemName),
    gradeable: true,
  },
  {
    id: "eternal-steel",
    category: "materials",
    subcategory: "crafting",
    label: "Acero Eterno (Eternal Steel)",
    description: "Acero Eterno (Eternal Steel). Confirmado contra datos reales (encuesta de 220 cuentas reales, nov 2026).",
    matches: (item) => /eternal steel$/i.test(item.itemName),
    gradeable: true,
  },
  {
    id: "eternal-coldsteel",
    category: "materials",
    subcategory: "crafting",
    label: "Acero Frio Eterno (Eternal Coldsteel)",
    description: "Acero Frio Eterno (Eternal Coldsteel). Confirmado contra datos reales (encuesta de 220 cuentas reales, nov 2026).",
    matches: (item) => /eternal coldsteel$/i.test(item.itemName),
    gradeable: true,
  },
  {
    id: "eternal-cold-jade",
    category: "materials",
    subcategory: "crafting",
    label: "Jade Frio Eterno (Eternal Cold Jade)",
    description: "Jade Frio Eterno (Eternal Cold Jade). Confirmado contra datos reales (encuesta de 220 cuentas reales, nov 2026).",
    matches: (item) => /eternal cold jade$/i.test(item.itemName),
    gradeable: true,
  },
  {
    id: "divine-tablet-fragment",
    category: "materials",
    subcategory: "gems",
    label: "Fragmento de Tablilla Divina (Divine Tablet Fragment)",
    description: "Fragmento de Tablilla Divina (Divine Tablet Fragment). Confirmado contra datos reales (encuesta de 220 cuentas reales, nov 2026).",
    matches: (item) => /divine tablet fragment$/i.test(item.itemName),
    gradeable: true,
  },
  {
    id: "treasure-piece",
    category: "materials",
    subcategory: "gems",
    label: "Treasure Piece (los 6 elementos)",
    description: "Treasure Piece (los 6 elementos). Confirmado contra datos reales (encuesta de 220 cuentas reales, nov 2026).",
    matches: (item) => /(fire|water|wind|earth|light|forest) treasure piece$/i.test(item.itemName),
    gradeable: true,
  },
  {
    id: "treasure-shard",
    category: "materials",
    subcategory: "gems",
    label: "Treasure Shard (cualquier grado)",
    description: "Treasure Shard (cualquier grado). Confirmado contra datos reales (encuesta de 220 cuentas reales, nov 2026).",
    matches: (item) => /treasure shard$/i.test(item.itemName),
    gradeable: true,
  },
  {
    id: "forsakens-shard",
    category: "materials",
    subcategory: "gems",
    label: "Fragmento del Abandonado (Forsaken's Shard)",
    description: "Fragmento del Abandonado (Forsaken's Shard). Confirmado contra datos reales (encuesta de 220 cuentas reales, nov 2026).",
    matches: (item) => /forsaken['’]s shard$/i.test(item.itemName),
    gradeable: true,
  },
  {
    id: "moonlight-stone",
    category: "materials",
    subcategory: "gems",
    label: "Piedra de Luz de Luna (Moonlight Stone)",
    description: "Piedra de Luz de Luna (Moonlight Stone). Confirmado contra datos reales (encuesta de 220 cuentas reales, nov 2026).",
    matches: (item) => /moonlight stone$/i.test(item.itemName),
    gradeable: true,
  },
  {
    id: "blue-dragon-statue",
    category: "materials",
    subcategory: "dragon",
    label: "Estatua de Dragon Azul (Blue Dragon Statue)",
    description: "Estatua de Dragon Azul (Blue Dragon Statue). Confirmado contra datos reales (encuesta de 220 cuentas reales, nov 2026).",
    matches: (item) => /blue dragon statue$/i.test(item.itemName),
    gradeable: true,
  },
  {
    id: "ancient-dragons-token",
    category: "materials",
    subcategory: "dragon",
    label: "Token de Dragon Ancestral (cualquier tipo)",
    description: "Token de Dragon Ancestral (cualquier tipo). Confirmado contra datos reales (encuesta de 220 cuentas reales, nov 2026).",
    matches: (item) => /ancient dragon['’]s (\w+\s)?token$/i.test(item.itemName),
    gradeable: true,
  },
  {
    id: "spectrumite",
    category: "magic-stones",
    label: "Spectrumite (I y II)",
    description:
      'Spectrumite (I y II), incluida la variante Mitica ("[M] Spectrumite", confirmada contra datos reales, encuesta de 152 cuentas reales, nov 2026). Movido de Materiales a Piedras Magicas: es mainType 8 (el mismo mainType que el resto de Magic Stone) en TODAS las rarezas vistas -- otorga stats de personaje, no es un ingrediente de crafteo. El nombre "Espectronita" que se uso en un pedido anterior no corresponde a ningun item real -- es la mala pronunciacion de "Spectrumite" (0 items llamados "Spectronite" en 152 cuentas).',
    matches: (item) => /spectrumite( ii)?$/i.test(item.itemName),
    gradeable: true,
  },
  {
    id: "blue-devil-stone",
    category: "materials",
    subcategory: "ascension",
    label: "Piedra de Demonio Azul (Blue Devil Stone)",
    description: "Piedra de Demonio Azul (Blue Devil Stone). Confirmado contra datos reales (encuesta de 220 cuentas reales, nov 2026). Movido de Fabricacion/gems a Crecimiento/ascenso (nov 2026): coincide con \"piedra maligna azul\" que el dueño dicto en materiales de ascenso -- mainType 7, el MISMO cluster que Purified Water/Virtue Pill (ver esos dos presets nuevos mas abajo), confirmado contra datos reales.",
    matches: (item) => /blue devil stone$/i.test(item.itemName),
    gradeable: true,
  },
  {
    id: "snow-panax",
    category: "materials",
    subcategory: "training",
    label: "Snow Panax",
    description:
      'Snow Panax "a secas" (SIN la variante Eternal -- esa ahora es su propio preset, ver eternal-snow-panax abajo). De Poco Comun a Epica -- NO existe un "[L] Snow Panax" a secas en datos reales, en Legendaria solo existe la variante Eternal. mainType 5, igual que Mineral Fluid/Flower Oil/Unihorn Slice/Noirsoul Herb. Separado de Eternal Snow Panax nov 2026 (pedido explicito del dueño: "falta... uno que es igual de imagen al legendario pero es epico" -- mismo bug que Mineral Fluid/Azureum, una sola imagen por grado se perdia una de las dos variantes reales que coexisten en Epica).',
    matches: (item) => item.mainType === GROWTH_MATERIAL_MAIN_TYPE && /snow panax$/i.test(item.itemName) && !/eternal/i.test(item.itemName),
    gradeable: true,
  },
  {
    id: "eternal-snow-panax",
    category: "materials",
    subcategory: "training",
    label: "Eternal Snow Panax",
    description:
      'Eternal Snow Panax -- variante real distinta de Snow Panax a secas, confirmada contra datos reales (proyecto hermano MIR4-Rentabilidad): "[E] Eternal Snow Panax" (grado 4) y "[L] Eternal Snow Panax" (grado 5), NO existe en Poco Comun/Rara. mainType 5.',
    matches: (item) => item.mainType === GROWTH_MATERIAL_MAIN_TYPE && /eternal snow panax$/i.test(item.itemName),
    gradeable: true,
  },
  {
    id: "flower-oil",
    category: "materials",
    subcategory: "training",
    label: "Aceite de Flor (Flower Oil)",
    description: "Aceite de Flor (Flower Oil). Confirmado contra datos reales (encuesta de 220 cuentas reales, nov 2026). Movido de Fabricacion/herbs a Crecimiento/entrenamiento (nov 2026, encuesta de 183 cuentas): mainType 5, igual que Mineral Fluid/Snow Panax/Unihorn Slice/Noirsoul Herb.",
    matches: (item) => /flower oil$/i.test(item.itemName),
    gradeable: true,
  },
  {
    id: "unihorn-slice",
    category: "materials",
    subcategory: "training",
    label: "Unihorn Slice",
    description: "Unihorn Slice. Confirmado contra datos reales (encuesta de 220 cuentas reales, nov 2026). Movido de Fabricacion/herbs a Crecimiento/entrenamiento (nov 2026, encuesta de 183 cuentas): mainType 5, igual que Mineral Fluid/Snow Panax/Flower Oil/Noirsoul Herb -- coincide con el \"trozo de unicornio\" que el dueño listo en materiales de entrenamiento.",
    matches: (item) => /unihorn slice$/i.test(item.itemName),
    gradeable: true,
  },
  {
    id: "noirsoul-herb",
    category: "materials",
    subcategory: "training",
    label: "Hierba de Alma Negra (Noirsoul Herb)",
    description: "Hierba de Alma Negra (Noirsoul Herb). Confirmado contra datos reales (encuesta de 220 cuentas reales, nov 2026). Movido de Fabricacion/herbs a Crecimiento/entrenamiento (nov 2026, encuesta de 183 cuentas): mainType 5 (igual que Mineral Fluid/Snow Panax/Flower Oil/Unihorn Slice), DISTINTO del mainType 9 que usan Demonsoul Herb/Evilblood Herb (esos SI quedan en Fabricacion/herbs, nombre parecido pero item estructuralmente distinto).",
    matches: (item) => /noirsoul herb$/i.test(item.itemName),
    gradeable: true,
  },
  {
    id: "divine-anvil",
    category: "materials",
    subcategory: "infusion",
    label: "Yunque Divino (Divine Anvil)",
    description: "Yunque Divino (Divine Anvil). Confirmado contra datos reales (encuesta de 220 cuentas reales, nov 2026). Movido de Fabricacion/crafting a Crecimiento/infusion (nov 2026): coincide con el \"yunque sagrado legendario/epico/mitico\" que el dueño dicto en materiales de infusion -- confirmado en Epica/Legendaria/Mitica (encuesta de 183 cuentas), mainType 5.",
    matches: (item) => /divine anvil$/i.test(item.itemName),
    gradeable: true,
  },
  {
    // Separado en 2 presets, uno por color (nov 2026, pedido explicito del dueño viendo
    // el picker real: "falta una escencia del dragon... hay una que es morada [Black,
    // confirmado que el icono real es violeta pese al nombre] y otra que es negra sino me
    // equivoco [White, el icono real es blanco/celeste]") -- mismo bug que Mineral Fluid/
    // Azureum y Snow Panax/Eternal: el preset combinado "cualquier color" solo tenia UNA
    // imagen en el slot de grado "5", y Black/White Dragon's Essence son dos items reales
    // DISTINTOS que coexisten justo en ese mismo grado -- se perdia uno de los dos.
    // Confirmado contra datos reales (proyecto hermano MIR4-Rentabilidad): "[L] Black
    // Dragon's Essence" y "[L] White Dragon's Essence", ambos mainType 5, SOLO grado
    // Legendaria (ningun otro grado visto en ninguno de los dos).
    id: "black-dragons-essence",
    category: "materials",
    subcategory: "dragon-reforge",
    label: "Esencia de Dragon Negra",
    description:
      "Black Dragon's Essence -- confirmado contra datos reales, mainType 5, solo grado Legendaria. El icono real es violeta/morado pese al nombre \"Black\".",
    matches: (item) => item.mainType === GROWTH_MATERIAL_MAIN_TYPE && /black dragon['’]s essence$/i.test(item.itemName),
    gradeable: true,
  },
  {
    id: "white-dragons-essence",
    category: "materials",
    subcategory: "dragon-reforge",
    label: "Esencia de Dragon Blanca",
    description:
      "White Dragon's Essence -- confirmado contra datos reales, mainType 5, solo grado Legendaria.",
    matches: (item) => item.mainType === GROWTH_MATERIAL_MAIN_TYPE && /white dragon['’]s essence$/i.test(item.itemName),
    gradeable: true,
  },
  {
    id: "dragon-artifact-enchant-scroll",
    category: "materials",
    subcategory: "enchant-scrolls",
    label: "Dragon Artifact Enchant Scroll",
    description: "Dragon Artifact Enchant Scroll (no confundir con Enchant Scroll a secas). Confirmado contra datos reales (encuesta de 220 cuentas reales, nov 2026). Movido de dragon a pergaminos-encantadores (nov 2026, pedido del dueño): toda la familia de scrolls de encantamiento va junta bajo Crecimiento.",
    matches: (item) => item.itemName.toLowerCase() === "dragon artifact enchant scroll",
    gradeable: false,
  },
  {
    id: "tablet-fragment",
    category: "materials",
    subcategory: "gems",
    label: "Tablet Fragment",
    description: "Tablet Fragment a secas (no incluye Divine Tablet Fragment, que es otro preset). Confirmado contra datos reales (encuesta de 220 cuentas reales, nov 2026).",
    matches: (item) => /tablet fragment$/i.test(item.itemName) && !/divine tablet fragment/i.test(item.itemName),
    gradeable: true,
  },
  {
    id: "powder-materials",
    category: "materials",
    subcategory: "herbs",
    label: "Polvo (Powder, cualquier tipo)",
    description:
      'Cualquier item que termine en "Powder" (Spacetime, Radiant Spacetime, Red Nebula, Goblin Illusion, etc) menos Glittering Powder, que ya tiene su propio preset. Confirmado contra datos reales (encuesta de 220 cuentas reales, nov 2026).',
    matches: (item) => /powder$/i.test(item.itemName) && item.itemName.trim().toLowerCase() !== "glittering powder",
    gradeable: true,
  },

  // --- NUEVOS presets de Material de Crecimiento (encuesta de 183 cuentas reales en
  // vivo, nov 2026, pedido por voz del dueño) -- familia completa de Enhancement Stone/
  // Oil of Blessing (ver constantes arriba para el detalle de como se separaron las
  // variantes), Purified Water/Virtue Pill (ascenso), y los Shard crudos de Fabricacion
  // que craftean la Divine Dragon's (Dragon Artifact) Enhancement Stone.
  {
    id: "enhancement-stone",
    category: "materials",
    subcategory: "growth-stones",
    label: "Enhancement Stone",
    description:
      "Enhancement Stone a secas (no incluye las variantes Darkened/Special/Mystic/Dragon Artifact/Ancient Treasure/Divine Dragon's, que son items reales distintos, cada uno su propio preset). Confirmado contra datos reales (encuesta de 183 cuentas, nov 2026): mainType 5, de Poco Comun a Legendaria.",
    matches: (item) => item.mainType === GROWTH_MATERIAL_MAIN_TYPE && enhancementStonePlain.test(item.itemName),
    gradeable: true,
  },
  {
    id: "darkened-enhancement-stone",
    category: "materials",
    subcategory: "growth-stones",
    label: "Darkened Enhancement Stone",
    description: "Darkened Enhancement Stone. Confirmado contra datos reales (encuesta de 183 cuentas, nov 2026): mainType 5, de Poco Comun a Legendaria.",
    matches: (item) => item.mainType === GROWTH_MATERIAL_MAIN_TYPE && darkenedEnhancementStone.test(item.itemName),
    gradeable: true,
  },
  {
    id: "special-enhancement-stone",
    category: "materials",
    subcategory: "growth-stones",
    label: "Special Enhancement Stone",
    description:
      'Special Enhancement Stone -- coincide con "especial mitica/legendaria" que el dueño dicto en piedras de desarrollo. Confirmado contra datos reales (encuesta de 183 cuentas, nov 2026): mainType 5, visto en Epica, Legendaria Y Mitica (la unica variante de esta familia con grado Mitica confirmado).',
    matches: (item) => item.mainType === GROWTH_MATERIAL_MAIN_TYPE && specialEnhancementStone.test(item.itemName),
    gradeable: true,
  },
  {
    id: "mystic-enhancement-stone",
    category: "materials",
    subcategory: "growth-stones",
    label: "Mystic Enhancement Stone",
    description:
      "Mystic Enhancement Stone -- sabor adicional NO dictado por el dueño pero confirmado real en la misma encuesta (183 cuentas, nov 2026): mainType 5, de Poco Comun a Legendaria, tan comun como la version plain.",
    matches: (item) => item.mainType === GROWTH_MATERIAL_MAIN_TYPE && mysticEnhancementStone.test(item.itemName),
    gradeable: true,
  },
  {
    id: "dragon-artifact-enhancement-stone",
    category: "materials",
    subcategory: "growth-stones",
    label: "Dragon Artifact Enhancement Stone",
    description:
      'Dragon Artifact Enhancement Stone (distinta de "Divine Dragon\'s Dragon Artifact Enhancement Stone", que es otro preset) -- coincide con "piedra de desarrollo artefacto del dragon" que el dueño dicto. Confirmado contra datos reales (encuesta de 183 cuentas, nov 2026): mainType 5, de Rara a Legendaria.',
    matches: (item) => item.mainType === GROWTH_MATERIAL_MAIN_TYPE && dragonArtifactEnhancementStone.test(item.itemName),
    gradeable: true,
  },
  {
    // Nota nov 2026 (reporte del dueño: "falta una aqui" -- el tile aparecia con el icono
    // generico en vez de una imagen real): la URL que estaba guardada en itemImages.ts
    // para este preset devuelve 404 contra file.mir4global.com (confirmado en vivo) -- se
    // saco esa entrada (en vez de dejar un link roto que parece real pero falla) y se fijo
    // gradeCap "5" para no ofrecer Mitica (nunca confirmada para este item). Se probaron
    // ~15 variantes de nombre de archivo en la misma carpeta sin encontrar el icono real
    // -- queda pendiente conseguirlo (via encuesta en vivo cuando la API lo permita, o si
    // el dueño tiene una referencia).
    id: "ancient-treasure-enhancement-stone",
    category: "materials",
    subcategory: "growth-stones",
    label: "Ancient Treasure Enhancement Stone",
    description:
      'Ancient Treasure Enhancement Stone a secas (no incluye las variantes Darkened/Mystic, que son items reales distintos) -- coincide con "piedra de desarrollo de tesoro ancestral" que el dueño dicto. Confirmado contra datos reales (encuesta de 183 cuentas, nov 2026): mainType 5, de Poco Comun a Legendaria. Sin icono real confirmado todavia -- cae al icono generico de categoria.',
    matches: (item) => item.mainType === GROWTH_MATERIAL_MAIN_TYPE && ancientTreasureEnhancementStone.test(item.itemName),
    gradeable: true,
    gradeCap: "5",
  },
  {
    id: "darkened-ancient-treasure-enhancement-stone",
    category: "materials",
    subcategory: "growth-stones",
    label: "Darkened Ancient Treasure Enhancement Stone",
    description:
      "Darkened Ancient Treasure Enhancement Stone -- combinacion de sabores NO dictada por el dueño pero confirmada real en la misma encuesta (183 cuentas, nov 2026): mainType 5, de Poco Comun a Legendaria.",
    matches: (item) =>
      item.mainType === GROWTH_MATERIAL_MAIN_TYPE && darkenedAncientTreasureEnhancementStone.test(item.itemName),
    gradeable: true,
  },
  {
    id: "mystic-ancient-treasure-enhancement-stone",
    category: "materials",
    subcategory: "growth-stones",
    label: "Mystic Ancient Treasure Enhancement Stone",
    description:
      "Mystic Ancient Treasure Enhancement Stone -- combinacion de sabores NO dictada por el dueño pero confirmada real en la misma encuesta (183 cuentas, nov 2026): mainType 5, de Poco Comun a Legendaria.",
    matches: (item) =>
      item.mainType === GROWTH_MATERIAL_MAIN_TYPE && mysticAncientTreasureEnhancementStone.test(item.itemName),
    gradeable: true,
  },
  {
    id: "divine-dragons-dragon-artifact-enhancement-stone",
    category: "materials",
    subcategory: "growth-stones",
    label: "Divine Dragon's Dragon Artifact Enhancement Stone",
    description:
      "Divine Dragon's Dragon Artifact Enhancement Stone -- variante combinada distinta de \"Divine Dragon's Enhancement Stone\" y de \"Dragon Artifact Enhancement Stone\" (ninguno de esos dos regex la atrapa, confirmado). Confirmado contra datos reales (encuesta de 183 cuentas, nov 2026): mainType 5, de Rara a Legendaria.",
    matches: (item) =>
      item.mainType === GROWTH_MATERIAL_MAIN_TYPE && divineDragonsDragonArtifactEnhancementStone.test(item.itemName),
    gradeable: true,
  },
  {
    id: "oil-of-blessing",
    category: "materials",
    subcategory: "growth-stones",
    label: "Oil of Blessing",
    description:
      '"Epic Oil of Blessing" / "Legendary Oil of Blessing" -- coincide con "aceite de bendicion (legendario/epico)" que el dueño dicto en piedras de desarrollo. Distinta de "Dragon Oil of Blessing" (otro preset) y de "Divine Oil of Blessing" (preset de Fabricacion/crafting, coincide con el item que el dueño dicto por separado como "aceite divino de bendicion"). Confirmado contra datos reales (encuesta de 183 cuentas, nov 2026): mainType 5, solo en Epica/Legendaria.',
    matches: (item) => item.mainType === GROWTH_MATERIAL_MAIN_TYPE && oilOfBlessingPlain.test(item.itemName),
    gradeable: true,
  },
  {
    id: "dragon-oil-of-blessing",
    category: "materials",
    subcategory: "growth-stones",
    label: "Dragon Oil of Blessing",
    description:
      "Dragon Oil of Blessing -- sabor adicional NO dictado por el dueño pero confirmado real en la misma encuesta (183 cuentas, nov 2026): mainType 5, de Rara a Legendaria.",
    matches: (item) => item.mainType === GROWTH_MATERIAL_MAIN_TYPE && dragonOilOfBlessing.test(item.itemName),
    gradeable: true,
  },
  {
    id: "divine-dragons-enhancement-stone-shard",
    category: "materials",
    subcategory: "dragon",
    label: "Divine Dragon's Enhancement Stone Shard",
    description:
      "Componente crudo (Shard) para craftear la Divine Dragon's Enhancement Stone -- va en Fabricacion/dragon, no en Crecimiento, mismo criterio que ya excluye estos Shard del preset de la piedra terminada. Confirmado contra datos reales (encuesta de 183 cuentas, nov 2026): mainType 9, de Poco Comun a Legendaria.",
    matches: (item) => item.mainType === DRAGON_MATERIAL_MAIN_TYPE && divineDragonsEnhancementStoneShard.test(item.itemName),
    gradeable: true,
  },
  {
    id: "divine-dragons-dragon-artifact-enhancement-stone-shard",
    category: "materials",
    subcategory: "dragon",
    label: "Divine Dragon's Dragon Artifact Enhancement Stone Shard",
    description:
      "Componente crudo (Shard) para craftear la Divine Dragon's Dragon Artifact Enhancement Stone -- va en Fabricacion/dragon, no en Crecimiento. Confirmado contra datos reales (encuesta de 183 cuentas, nov 2026): mainType 9, de Rara a Legendaria.",
    matches: (item) =>
      item.mainType === DRAGON_MATERIAL_MAIN_TYPE && divineDragonsDragonArtifactEnhancementStoneShard.test(item.itemName),
    gradeable: true,
  },
  {
    id: "divine-oil-of-blessing",
    category: "materials",
    subcategory: "crafting",
    label: "Aceite Divino de Bendicion (Divine Oil of Blessing)",
    description:
      'Divine Oil of Blessing -- coincide EXACTO con "aceite divino de bendicion" que el dueño dicto en materiales de fabricacion, DISTINTO del "Oil of Blessing"/"Dragon Oil of Blessing" de Crecimiento (ver esos presets). Confirmado contra datos reales (encuesta de 183 cuentas, nov 2026): mainType 9, solo en grado Epica visto (120 cuentas de 183).',
    matches: (item) => item.mainType === DRAGON_MATERIAL_MAIN_TYPE && divineOilOfBlessing.test(item.itemName),
    gradeable: false,
  },
  {
    id: "purified-water",
    category: "materials",
    subcategory: "ascension",
    label: "Agua Purificada (Purified Water)",
    description:
      'Purified Water -- coincide con "agua purificada" que el dueño dicto en materiales de ascenso. Ya existia tambien dentro del preset combinado "promotion-constitution" (Sundry) -- este es el preset individual dentro de Materiales, coexisten (mismo patron que treasure-piece/treasure-shard). Confirmado contra datos reales (encuesta de 183 cuentas, nov 2026): mainType 7, de Poco Comun a Legendaria.',
    matches: (item) => item.mainType === ASCENSION_MATERIAL_MAIN_TYPE && purifiedWaterAscension.test(item.itemName),
    gradeable: true,
  },
  {
    id: "virtue-pill",
    category: "materials",
    subcategory: "ascension",
    label: "Pildora de Virtud (Virtue Pill)",
    description:
      'Virtue Pill -- coincide con "pildora de virtud" que el dueño dicto en materiales de ascenso. Ya existia tambien dentro del preset combinado "promotion-constitution" (Sundry) -- este es el preset individual dentro de Materiales, coexisten (mismo patron que treasure-piece/treasure-shard). Confirmado contra datos reales (encuesta de 183 cuentas, nov 2026): mainType 7, de Poco Comun a Legendaria.',
    matches: (item) => item.mainType === ASCENSION_MATERIAL_MAIN_TYPE && virtuePillAscension.test(item.itemName),
    gradeable: true,
  },

  // --- NUEVOS presets de consumibles (Tonicos/Pociones/Pildoras), categoria Sundry ---
  {
    id: "divine-water",
    category: "other",
    label: "Agua Divina (Divine Water)",
    description: "Agua Divina (Divine Water). Confirmado contra datos reales (encuesta de 220 cuentas reales, nov 2026).",
    matches: (item) => /divine water$/i.test(item.itemName),
    gradeable: true,
  },
  {
    id: "healing-tonic",
    category: "other",
    label: "Tonico Curativo (Healing Tonic)",
    description: "Tonico Curativo (Healing Tonic). Confirmado contra datos reales (encuesta de 220 cuentas reales, nov 2026).",
    matches: (item) => /healing tonic$/i.test(item.itemName),
    gradeable: true,
  },
  {
    id: "advancement-pill-tonic",
    category: "other",
    label: "Pildora/Tonico/Brebaje de Avance (Advancement)",
    description:
      "Pildora/Tonico/Brebaje de Avance (Advancement Pill/Tonic/Draught). Confirmado contra datos reales (encuesta de 400 cuentas reales, nov 2026).",
    matches: (item) => /advancement (pill|tonic|draught)$/i.test(item.itemName),
    gradeable: true,
  },
  {
    id: "greed-tonic",
    category: "other",
    label: "Tonico/Brebaje de Codicia (Greed)",
    description:
      "Tonico/Brebaje de Codicia (Greed Tonic/Draught). Confirmado contra datos reales (encuesta de 400 cuentas reales, nov 2026).",
    matches: (item) => /greed (tonic|draught)$/i.test(item.itemName),
    gradeable: true,
  },
  {
    id: "prosperity-tonic-draught",
    category: "other",
    label: "Tonico/Brebaje de Prosperidad (Prosperity)",
    description: "Tonico/Brebaje de Prosperidad (Prosperity). Confirmado contra datos reales (encuesta de 220 cuentas reales, nov 2026).",
    matches: (item) => /prosperity (tonic|draught)$/i.test(item.itemName),
    gradeable: true,
  },
  {
    id: "heavy-atk-potion",
    category: "other",
    label: "Pocion de ATQ Pesado (Heavy ATK Potion)",
    description: "Pocion de ATQ Pesado (Heavy ATK Potion). Confirmado contra datos reales (encuesta de 220 cuentas reales, nov 2026).",
    matches: (item) => /heavy atk potion$/i.test(item.itemName),
    gradeable: true,
  },
  {
    id: "adamant-potion",
    category: "other",
    label: "Pocion Adamantina (Adamant Potion)",
    description: "Pocion Adamantina (Adamant Potion). Confirmado contra datos reales (encuesta de 220 cuentas reales, nov 2026).",
    matches: (item) => /adamant potion$/i.test(item.itemName),
    gradeable: true,
  },
  {
    id: "solitary-pill",
    category: "other",
    label: "Pildora Solitaria (Solitary Pill)",
    description: "Pildora Solitaria (Solitary Pill). Confirmado contra datos reales (encuesta de 220 cuentas reales, nov 2026).",
    matches: (item) => /solitary pill$/i.test(item.itemName),
    gradeable: true,
  },
  {
    id: "precision-potion",
    category: "other",
    label: "Pocion de Precision (Precision Potion)",
    description: "Pocion de Precision (Precision Potion). Confirmado contra datos reales (encuesta de 220 cuentas reales, nov 2026).",
    matches: (item) => /precision potion$/i.test(item.itemName),
    gradeable: true,
  },
  {
    id: "vigor-pill",
    category: "other",
    label: "Pildora de Vigor (Vigor Pill)",
    description: "Pildora de Vigor (Vigor Pill). Confirmado contra datos reales (encuesta de 220 cuentas reales, nov 2026).",
    matches: (item) => /vigor pill/i.test(item.itemName),
    gradeable: true,
  },
  {
    id: "hp-mp-restorative",
    category: "other",
    label: "Restaurativo de PS/PM (HP/MP Restorative)",
    description: "Restaurativo de PS/PM (HP/MP Restorative). Confirmado contra datos reales (encuesta de 220 cuentas reales, nov 2026).",
    matches: (item) => /(hp|mp) restorative$/i.test(item.itemName),
    gradeable: true,
  },
  {
    id: "ancient-arcane-tome",
    category: "other",
    label: "Tomo Arcano Ancestral (Ancient Arcane Tome)",
    description: "Tomo Arcano Ancestral (Ancient Arcane Tome). Confirmado contra datos reales (encuesta de 220 cuentas reales, nov 2026).",
    matches: (item) => /^(\[\w+\]\s*)?ancient arcane tome$/i.test(item.itemName),
    gradeable: true,
  },
  {
    id: "demons-essence",
    category: "other",
    label: "Esencia de Demonio (Vitae/Crystal/Ghoststone/Malice)",
    description:
      "Esencia de Demonio (Vitae/Crystal/Ghoststone/Malice). Confirmado contra datos reales (encuesta de 220 cuentas reales, nov 2026).",
    matches: (item) => /(demon|boss)['’]s (vitae|crystal|ghoststone|malice)$/i.test(item.itemName),
    gradeable: true,
  },
  {
    id: "conquerors-ring",
    category: "other",
    label: "Anillo de Conquistador (Conqueror's Ring)",
    description: "Anillo de Conquistador (Conqueror's Ring). Confirmado contra datos reales (encuesta de 220 cuentas reales, nov 2026).",
    matches: (item) => /conqueror['’]s ring$/i.test(item.itemName),
    gradeable: true,
  },
  {
    id: "darknyans-blessing",
    category: "other",
    label: "Darknyan's Blessing",
    description: "Darknyan's Blessing. Confirmado contra datos reales (encuesta de 220 cuentas reales, nov 2026).",
    matches: (item) => /^darknyan['’]s blessing$/i.test(item.itemName),
    gradeable: false,
  },
  {
    id: "fast-travel-scroll",
    category: "other",
    label: "Fast Travel Scroll",
    description: "Fast Travel Scroll. Confirmado contra datos reales (encuesta de 220 cuentas reales, nov 2026).",
    matches: (item) => item.itemName.toLowerCase() === "fast travel scroll",
    gradeable: false,
  },
  {
    id: "jump-scroll",
    category: "other",
    label: "Jump Scroll",
    description: "Jump Scroll. Confirmado contra datos reales (encuesta de 220 cuentas reales, nov 2026).",
    matches: (item) => item.itemName.toLowerCase() === "jump scroll",
    gradeable: false,
  },
  {
    id: "magical-soul-orb",
    category: "summons",
    label: "Magical Soul Orb (cualquier companero)",
    description:
      "Magical Soul Orb de cualquier companero (incluye la variante Sealed). Confirmado contra datos reales (encuesta de 220 cuentas reales, nov 2026).",
    matches: (item) => /magical soul orb$/i.test(item.itemName),
    gradeable: true,
  },
  {
    id: "expedition-participation-ticket",
    category: "summons",
    label: "Expedition Participation Ticket",
    description: "Expedition Participation Ticket. Confirmado contra datos reales (encuesta de 220 cuentas reales, nov 2026).",
    matches: (item) => item.itemName.toLowerCase() === "expedition participation ticket",
    gradeable: false,
  },
  // --- Segunda tanda de materiales (encuesta xdraco, 400 cuentas reales frescas, nov
  // 2026, tras la caida/mantenimiento del sitio) -- items de cola larga que quedaron
  // afuera de la primera tanda de 52 presets. Tambien se confirmo en esta encuesta que
  // "elixir", "branch"/"rama" y "training manual" NO existen como nombre real de item en
  // ningun lado (0 matches en 400 cuentas) -- no inventar presets para esos.
  {
    id: "millennial-fruit-leaf",
    category: "materials",
    subcategory: "herbs",
    label: "Hoja de Fruto Milenario (Millennial Fruit Leaf)",
    description: "Millennial Fruit Leaf. Confirmado contra datos reales (encuesta de 400 cuentas reales, nov 2026).",
    matches: (item) => /millennial fruit leaf$/i.test(item.itemName),
    gradeable: true,
  },
  {
    id: "divine-dragons-fragment",
    category: "materials",
    subcategory: "dragon",
    label: "Fragmento de Dragon Divino (Divine Dragon's Fragment)",
    description: "Divine Dragon's Fragment. Confirmado contra datos reales (encuesta de 400 cuentas reales, nov 2026).",
    matches: (item) => /divine dragon['’]s fragment$/i.test(item.itemName),
    gradeable: true,
  },
  {
    id: "demonsoul-herb",
    category: "materials",
    subcategory: "herbs",
    label: "Hierba de Alma Demoniaca (Demonsoul Herb)",
    description: "Demonsoul Herb. Confirmado contra datos reales (encuesta de 400 cuentas reales, nov 2026).",
    matches: (item) => /demonsoul herb$/i.test(item.itemName),
    gradeable: true,
  },
  {
    id: "evilblood-herb",
    category: "materials",
    subcategory: "herbs",
    label: "Hierba de Sangre Maligna (Evilblood Herb)",
    description: "Evilblood Herb. Confirmado contra datos reales (encuesta de 400 cuentas reales, nov 2026).",
    matches: (item) => /evilblood herb$/i.test(item.itemName),
    gradeable: true,
  },
  {
    id: "seal-of-domination",
    category: "materials",
    subcategory: "gems",
    label: "Sello de Dominacion (Seal of Domination)",
    description: "Seal of Domination. Confirmado contra datos reales (encuesta de 400 cuentas reales, nov 2026).",
    matches: (item) => /seal of domination$/i.test(item.itemName),
    gradeable: true,
  },
  {
    id: "mana-infused-token",
    category: "materials",
    subcategory: "gems",
    label: "Token Imbuido de Mana (Mana-Infused Token)",
    description: "Mana-Infused Token. Confirmado contra datos reales (encuesta de 400 cuentas reales, nov 2026).",
    matches: (item) => /mana-infused token$/i.test(item.itemName),
    gradeable: true,
  },
  {
    id: "blue-brilliant-jade",
    category: "materials",
    subcategory: "gems",
    label: "Jade Azul Brillante (Blue Brilliant Jade)",
    description: "Blue Brilliant Jade. Confirmado contra datos reales (encuesta de 400 cuentas reales, nov 2026).",
    matches: (item) => /blue brilliant jade$/i.test(item.itemName),
    gradeable: true,
  },
  {
    id: "ancient-tablet",
    category: "materials",
    subcategory: "gems",
    label: "Tablilla Ancestral (Ancient Tablet)",
    description:
      "Ancient Tablet a secas (no incluye Divine Ancient Tablet, que es otro preset). Confirmado contra datos reales (encuesta de 400 cuentas reales, nov 2026).",
    matches: (item) => /ancient tablet$/i.test(item.itemName) && !/divine ancient tablet/i.test(item.itemName),
    gradeable: true,
  },
  {
    id: "divine-ancient-tablet",
    category: "materials",
    subcategory: "gems",
    label: "Tablilla Ancestral Divina (Divine Ancient Tablet)",
    description: "Divine Ancient Tablet. Confirmado contra datos reales (encuesta de 400 cuentas reales, nov 2026).",
    matches: (item) => /divine ancient tablet$/i.test(item.itemName),
    gradeable: true,
  },
  // Separado en sus 5 tipos reales (nov 2026, pedido explicito del dueño: "pon los
  // tipos") -- antes un solo preset combinaba los 5 guardianes bajo una sola imagen
  // generica, perdiendo la identidad visual de cada uno (mismo bug que Mineral Fluid/
  // Snow Panax/Dragon's Essence, pero x5 en vez de x2). Confirmado contra datos reales
  // (proyecto hermano MIR4-Rentabilidad): los 5 -- "White Tiger's Tribute", "Vermilion
  // Bird's Tribute", "Unicorn Lion's Tribute", "Black Tortoise's Tribute", "Blue Dragon's
  // Tribute" -- mainType 5, SOLO grado Epica (ningun otro grado visto en ninguno).
  // Los 5 ya tienen icono real confirmado (Unicorn Lion/White Tiger/Blue Dragon/Black
  // Tortoise, verificados en vivo contra file.mir4global.com -- Black Tortoise via
  // "Hyunmoo", romanizacion coreana del guardian; Vermilion Bird encontrado dic 2026
  // sondeando el inventario real de cuentas en cache, ver lib/itemImages.ts).
  {
    id: "unicorn-lions-tribute",
    category: "materials",
    subcategory: "antiquity",
    label: "Tributo de Unicornio Leon (Unicorn Lion)",
    description: "Unicorn Lion's Tribute -- confirmado contra datos reales, mainType 5, solo grado Epica.",
    matches: (item) => item.mainType === GROWTH_MATERIAL_MAIN_TYPE && /unicorn lion['’]s tribute$/i.test(item.itemName),
    gradeable: true,
  },
  {
    id: "white-tigers-tribute",
    category: "materials",
    subcategory: "antiquity",
    label: "Tributo de Tigre Blanco (White Tiger)",
    description: "White Tiger's Tribute -- confirmado contra datos reales, mainType 5, solo grado Epica.",
    matches: (item) => item.mainType === GROWTH_MATERIAL_MAIN_TYPE && /white tiger['’]s tribute$/i.test(item.itemName),
    gradeable: true,
  },
  {
    id: "blue-dragons-tribute",
    category: "materials",
    subcategory: "antiquity",
    label: "Tributo de Dragon Azul (Blue Dragon)",
    description: "Blue Dragon's Tribute -- confirmado contra datos reales, mainType 5, solo grado Epica.",
    matches: (item) => item.mainType === GROWTH_MATERIAL_MAIN_TYPE && /blue dragon['’]s tribute$/i.test(item.itemName),
    gradeable: true,
  },
  {
    id: "vermilion-birds-tribute",
    category: "materials",
    subcategory: "antiquity",
    label: "Tributo de Ave Vermellon (Vermilion Bird)",
    description:
      "Vermilion Bird's Tribute -- confirmado contra datos reales, mainType 5, solo grado Epica. Icono real confirmado (dic 2026, sondeando el inventario de cuentas en cache) -- ver lib/itemImages.ts.",
    matches: (item) => item.mainType === GROWTH_MATERIAL_MAIN_TYPE && /vermilion bird['’]s tribute$/i.test(item.itemName),
    gradeable: true,
  },
  {
    id: "black-tortoises-tribute",
    category: "materials",
    subcategory: "antiquity",
    label: "Tributo de Tortuga Negra (Black Tortoise)",
    description:
      "Black Tortoise's Tribute -- confirmado contra datos reales, mainType 5, solo grado Epica. Icono real encontrado (archivo \"Hyunmoo\", romanizacion coreana del guardian).",
    matches: (item) => item.mainType === GROWTH_MATERIAL_MAIN_TYPE && /black tortoise['’]s tribute$/i.test(item.itemName),
    gradeable: true,
  },
  {
    id: "te-enchant-scroll",
    category: "materials",
    subcategory: "enchant-scrolls",
    label: "TE Enchant Scroll",
    description:
      "TE Enchant Scroll (distinto de Enchant Scroll a secas y de Dragon Artifact Enchant Scroll). Confirmado contra datos reales (encuesta de 400 cuentas reales, nov 2026). Movido de crafting a pergaminos-encantadores (nov 2026, pedido del dueño: toda la familia de scrolls de encantamiento va junta bajo Crecimiento).",
    matches: (item) => item.itemName.toLowerCase() === "te enchant scroll",
    gradeable: false,
  },
  {
    id: "magical-soul-orb-enchant-scroll",
    category: "materials",
    subcategory: "enchant-scrolls",
    label: "Magical Soul Orb Enchant Scroll (incluye Special)",
    description:
      "Magical Soul Orb Enchant Scroll, incluida la variante Special. Confirmado contra datos reales (encuesta de 400 cuentas reales, y reconfirmado en la encuesta de 183 cuentas de nov 2026, donde tambien aparecio \"Special Magical Soul Orb Enchant Scroll\" -- ya cubierta por este mismo regex). Movido de crafting a pergaminos-encantadores (nov 2026, pedido del dueño): coincide con los \"scrolls para los orbes\" que dicto en pergaminos encantadores.",
    matches: (item) => /magical soul orb enchant scroll$/i.test(item.itemName),
    gradeable: true,
  },
  {
    id: "exchange-ticket-fragment",
    category: "summons",
    label: "Exchange Ticket Fragment",
    description:
      "Exchange Ticket Fragment (el componente para craftear el ticket, no el ticket en si -- ese es otro preset). Confirmado contra datos reales (encuesta de 400 cuentas reales, nov 2026).",
    matches: (item) => item.itemName.toLowerCase() === "exchange ticket fragment",
    gradeable: false,
  },
  {
    id: "black-dragon-scute",
    category: "materials",
    subcategory: "dragon",
    label: "Escama de Dragon Negro (Black Dragon Scute)",
    description: "Black Dragon Scute. Confirmado contra datos reales (encuesta de 400 cuentas reales, nov 2026).",
    matches: (item) => item.itemName.toLowerCase() === "black dragon scute",
    gradeable: false,
  },
  {
    id: "trainees-crescent-jade",
    category: "materials",
    subcategory: "gems",
    label: "Jade Creciente del Aprendiz (Trainee's Crescent Jade)",
    description: "Trainee's Crescent Jade. Confirmado contra datos reales (encuesta de 400 cuentas reales, nov 2026).",
    matches: (item) => item.itemName.toLowerCase() === "trainee's crescent jade",
    gradeable: false,
  },
  {
    id: "yellow-dragon-wayfarers-badge",
    category: "materials",
    subcategory: "dragon",
    label: "Insignia del Viajero Dragon Amarillo (Yellow Dragon Wayfarer's Badge)",
    description: "Yellow Dragon Wayfarer's Badge. Confirmado contra datos reales (encuesta de 400 cuentas reales, nov 2026).",
    matches: (item) => item.itemName.toLowerCase() === "yellow dragon wayfarer's badge",
    gradeable: false,
  },
  {
    id: "te-es",
    category: "materials",
    subcategory: "crafting",
    label: "TE ES",
    description:
      "TE ES, material de fundicion (nombre real abreviado tal cual lo devuelve el juego). Confirmado contra datos reales (encuesta de 400 cuentas reales, nov 2026).",
    matches: (item) => /^(\[\w+\]\s*)?te es$/i.test(item.itemName),
    gradeable: true,
  },
  {
    id: "mystic-stone",
    category: "materials",
    subcategory: "crafting",
    label: "Piedra Mistica (Mystic Stone)",
    description: "Mystic Stone. Confirmado contra datos reales (encuesta de 400 cuentas reales, nov 2026).",
    matches: (item) => item.itemName.toLowerCase() === "mystic stone",
    gradeable: false,
  },
  {
    id: "darkened-stone",
    category: "materials",
    subcategory: "crafting",
    label: "Piedra Oscurecida (Darkened Stone)",
    description: "Darkened Stone. Confirmado contra datos reales (encuesta de 400 cuentas reales, nov 2026).",
    matches: (item) => item.itemName.toLowerCase() === "darkened stone",
    gradeable: false,
  },
  {
    id: "old-sword-fragment",
    category: "materials",
    subcategory: "gems",
    label: "Fragmento de Espada Vieja (Old Sword Fragment)",
    description: "Old Sword Fragment. Confirmado contra datos reales (encuesta de 400 cuentas reales, nov 2026).",
    matches: (item) => /old sword fragment$/i.test(item.itemName),
    gradeable: true,
  },
  {
    id: "ingot-of-chaos",
    category: "materials",
    subcategory: "crafting",
    label: "Lingote del Caos (Ingot of Chaos)",
    description: "Ingot of Chaos. Confirmado contra datos reales (encuesta de 400 cuentas reales, nov 2026).",
    matches: (item) => item.itemName.toLowerCase() === "ingot of chaos",
    gradeable: false,
  },
  {
    id: "water-of-life",
    category: "other",
    label: "Agua de Vida (Water of Life)",
    description:
      "Water of Life. Confirmado contra datos reales (encuesta de 400 cuentas reales, nov 2026) -- lo mas parecido a un \"elixir\" que existe de verdad en el juego; \"Elixir\" como nombre literal de item NO existe (0 matches en 400 cuentas).",
    matches: (item) => item.itemName.toLowerCase() === "water of life",
    gradeable: false,
  },
  {
    id: "hunting-potion",
    category: "other",
    label: "Pocion de Caceria (Hunting Potion)",
    description: "Hunting Potion. Confirmado contra datos reales (encuesta de 400 cuentas reales, nov 2026).",
    matches: (item) => /hunting potion$/i.test(item.itemName),
    gradeable: true,
  },
  {
    id: "violet-cloud-pill",
    category: "other",
    label: "Pildora de Nube Violeta (Violet Cloud Pill)",
    description: "Violet Cloud Pill. Confirmado contra datos reales (encuesta de 400 cuentas reales, nov 2026).",
    matches: (item) => /violet cloud pill$/i.test(item.itemName),
    gradeable: true,
  },
  {
    id: "celestial-soul-pill",
    category: "other",
    label: "Pildora de Alma Celestial (Celestial Soul Pill)",
    description: "Celestial Soul Pill. Confirmado contra datos reales (encuesta de 400 cuentas reales, nov 2026).",
    matches: (item) => item.itemName.toLowerCase() === "celestial soul pill",
    gradeable: false,
  },
  {
    id: "wanted-poster",
    category: "other",
    label: "Cartel de Se Busca (Wanted Poster)",
    description:
      "Wanted Poster a secas (no incluye Sinner Wanted Poster, que es otro preset). Confirmado contra datos reales (encuesta de 400 cuentas reales, nov 2026).",
    matches: (item) => item.itemName.toLowerCase() === "wanted poster",
    gradeable: false,
  },
  {
    id: "arena-ticket",
    category: "summons",
    label: "Ticket de Arena (Arena Ticket)",
    description: "Arena Ticket. Confirmado contra datos reales (encuesta de 400 cuentas reales, nov 2026).",
    matches: (item) => item.itemName.toLowerCase() === "arena ticket",
    gradeable: false,
  },
  {
    id: "competitive-raid-ticket",
    category: "summons",
    label: "Ticket de Asalto Competitivo (Competitive Raid Ticket)",
    description: "Competitive Raid Ticket. Confirmado contra datos reales (encuesta de 400 cuentas reales, nov 2026).",
    matches: (item) => item.itemName.toLowerCase() === "competitive raid ticket",
    gradeable: false,
  },
  {
    id: "dragon-breath",
    category: "materials",
    subcategory: "dragon",
    label: "Aliento de Dragon (Dragon Breath)",
    description: "Dragon Breath. Confirmado contra datos reales (encuesta de 400 cuentas reales, nov 2026).",
    matches: (item) => /dragon breath$/i.test(item.itemName),
    gradeable: true,
  },
  {
    id: "ancient-treasure-enchant-scroll",
    category: "materials",
    subcategory: "enchant-scrolls",
    label: "Ancient Treasure Enchant Scroll",
    description: "Ancient Treasure Enchant Scroll. Confirmado contra datos reales (encuesta de 400 cuentas reales, nov 2026). Movido de crafting a pergaminos-encantadores (nov 2026, pedido del dueño): toda la familia de scrolls de encantamiento va junta bajo Crecimiento.",
    matches: (item) => item.itemName.toLowerCase() === "ancient treasure enchant scroll",
    gradeable: false,
  },
  {
    id: "coffer",
    category: "other",
    label: "Cofre (Material/Combat Buff Coffer)",
    description: "Cualquier \"Coffer\" (Material Coffer, Combat Buff Coffer). Confirmado contra datos reales (encuesta de 400 cuentas reales, nov 2026).",
    matches: (item) => /coffer$/i.test(item.itemName),
    gradeable: true,
  },
  {
    id: "yellow-moon-stone",
    category: "materials",
    subcategory: "gems",
    label: "Piedra de Luna Amarilla (Yellow Moon Stone)",
    description: "Yellow Moon Stone. Confirmado contra datos reales (encuesta de 400 cuentas reales, nov 2026).",
    matches: (item) => item.itemName.toLowerCase() === "yellow moon stone",
    gradeable: false,
  },
  {
    id: "goblin-stele",
    category: "materials",
    subcategory: "gems",
    label: "Estela de Goblin (Goblin Stele)",
    description: "Goblin Stele. Confirmado contra datos reales (encuesta de 400 cuentas reales, nov 2026).",
    matches: (item) => item.itemName.toLowerCase() === "goblin stele",
    gradeable: false,
  },
  {
    id: "stolen-riches",
    category: "materials",
    subcategory: "gems",
    label: "Riquezas Robadas (Stolen Riches)",
    description: "Stolen Riches. Confirmado contra datos reales (encuesta de 400 cuentas reales, nov 2026).",
    matches: (item) => item.itemName.toLowerCase() === "stolen riches",
    gradeable: false,
  },
  // --- NUEVOS presets de Sundry/invocaciones (encuesta de 152 cuentas reales, nov 2026 --
  // pedido del usuario: "falta muchisimo tipo de invocaciones... muchisimo tipo de
  // cajas". El audit de cajas no encontro ningun hueco real (any-box/selection-boxes/
  // te-boxes/old-enchant-scroll-box/coffer ya cubren todo lo visto) -- el hueco real
  // estaba del lado de invocaciones/tickets: decenas de items reales de mainType 14 (la
  // familia de boss-summon) y mainType 18 (summon ticket) que solo eran alcanzables via
  // el catch-all amplio ("boss-summon-items"/"summon-ticket"), nunca como su propio tile.
  // Se agregan los de mayor ocurrencia/mas claros aca, sin reemplazar los catch-all (que
  // siguen cubriendo el resto de la cola larga de jefes con nombre propio -- docenas,
  // demasiados para confirmar uno por uno sin inventar).
  {
    id: "speed-up-ticket",
    category: "other",
    label: "Speed-up Ticket (cualquier duracion)",
    description:
      'Familia completa "X Speed-up Ticket" (5-Minute/10-Minute/15-Minute/30-Minute/1-Hour/3-Hour/8-Hour/24-Hour). Confirmado contra datos reales (encuesta de 152 cuentas reales, nov 2026) -- distinto del recurso de cuenta "Speed-ups" (ver RESOURCE_OPTIONS), esto es el item de inventario.',
    matches: (item) => /speed-up ticket$/i.test(item.itemName),
    gradeable: true,
  },
  {
    id: "quintessence-crystal",
    category: "summons",
    label: "Quintessence Crystal",
    description:
      'Quintessence Crystal (distinto de "Quintaesencia" a secas, que es otro preset de materiales). Confirmado contra datos reales (encuesta de 152 cuentas reales, nov 2026).',
    matches: (item) => /quintessence crystal$/i.test(item.itemName),
    gradeable: true,
  },
  {
    id: "septaria",
    category: "summons",
    label: "Septaria (incluye Blue/Gold/Red/Jade)",
    description: "Septaria, incluidas las variantes de color (Blue/Gold/Red/Jade Septaria). Confirmado contra datos reales (encuesta de 152 cuentas reales, nov 2026).",
    matches: (item) => /septaria$/i.test(item.itemName),
    gradeable: true,
  },
  {
    id: "ethereal-shard",
    category: "summons",
    label: "Ethereal Shard",
    description: "Ethereal Shard. Confirmado contra datos reales (encuesta de 152 cuentas reales, nov 2026).",
    matches: (item) => /ethereal shard$/i.test(item.itemName),
    gradeable: true,
  },
  {
    id: "lunar-shard",
    category: "summons",
    label: "Lunar Shard",
    description: "Lunar Shard. Confirmado contra datos reales (encuesta de 152 cuentas reales, nov 2026).",
    matches: (item) => /lunar shard$/i.test(item.itemName),
    gradeable: true,
  },
  {
    id: "solar-shard",
    category: "summons",
    label: "Solar Shard",
    description: "Solar Shard. Confirmado contra datos reales (encuesta de 152 cuentas reales, nov 2026).",
    matches: (item) => /solar shard$/i.test(item.itemName),
    gradeable: true,
  },
  {
    id: "boundless-shard",
    category: "summons",
    label: "Boundless Shard",
    description: "Boundless Shard. Confirmado contra datos reales (encuesta de 152 cuentas reales, nov 2026).",
    matches: (item) => /boundless shard$/i.test(item.itemName),
    gradeable: true,
  },
  {
    id: "hell-raid-ticket",
    category: "summons",
    label: "Hell Raid Ticket",
    description: "Hell Raid Ticket, grado Epica. Confirmado contra datos reales (encuesta de 152 cuentas reales, nov 2026).",
    matches: (item) => item.itemName.toLowerCase() === "hell raid ticket",
    gradeable: false,
  },
  {
    id: "path-of-fiery-battle-ticket",
    category: "summons",
    label: "Path of Fiery Battle Ticket",
    description: "Path of Fiery Battle Ticket, grado Epica. Confirmado contra datos reales (encuesta de 152 cuentas reales, nov 2026).",
    matches: (item) => item.itemName.toLowerCase() === "path of fiery battle ticket",
    gradeable: false,
  },
  {
    id: "demon-summoning-scroll",
    category: "summons",
    label: "Demon Summoning Scroll",
    description: "Demon Summoning Scroll, grado Rara. Confirmado contra datos reales (encuesta de 152 cuentas reales, nov 2026).",
    matches: (item) => item.itemName.toLowerCase() === "demon summoning scroll",
    gradeable: false,
  },
  {
    id: "expedition-token",
    category: "summons",
    label: "Expedition Token",
    description: "Expedition Token, grado Rara. Confirmado contra datos reales (encuesta de 152 cuentas reales, nov 2026).",
    matches: (item) => item.itemName.toLowerCase() === "expedition token",
    gradeable: false,
  },
  {
    id: "raid-token",
    category: "summons",
    label: "Raid Token",
    description: "Raid Token, grado Rara. Confirmado contra datos reales (encuesta de 152 cuentas reales, nov 2026).",
    matches: (item) => item.itemName.toLowerCase() === "raid token",
    gradeable: false,
  },
  {
    id: "dragon-claw-summon-ticket",
    category: "summons",
    label: "Dragon Claw Summon Ticket",
    description:
      'Dragon Claw Summon Ticket a secas (distinto del preset combinado "Summon Ticket" de arriba, que lo incluye tambien -- este es para elegirlo individual). Confirmado contra datos reales (encuesta de 152 cuentas reales, nov 2026).',
    matches: (item) => item.itemName.toLowerCase() === "dragon claw summon ticket",
    gradeable: false,
  },
  {
    id: "dragon-eye-summon-ticket",
    category: "summons",
    label: "Dragon Eye Summon Ticket",
    description: "Dragon Eye Summon Ticket a secas. Confirmado contra datos reales (encuesta de 152 cuentas reales, nov 2026).",
    matches: (item) => item.itemName.toLowerCase() === "dragon eye summon ticket",
    gradeable: false,
  },
  {
    id: "dragon-heart-summon-ticket",
    category: "summons",
    label: "Dragon Heart Summon Ticket",
    description: "Dragon Heart Summon Ticket a secas. Confirmado contra datos reales (encuesta de 152 cuentas reales, nov 2026).",
    matches: (item) => item.itemName.toLowerCase() === "dragon heart summon ticket",
    gradeable: false,
  },
  {
    id: "dragon-horn-summon-ticket",
    category: "summons",
    label: "Dragon Horn Summon Ticket",
    description: "Dragon Horn Summon Ticket a secas. Confirmado contra datos reales (encuesta de 152 cuentas reales, nov 2026).",
    matches: (item) => item.itemName.toLowerCase() === "dragon horn summon ticket",
    gradeable: false,
  },
  {
    id: "dragon-leather-summon-ticket",
    category: "summons",
    label: "Dragon Leather Summon Ticket",
    description: "Dragon Leather Summon Ticket a secas. Confirmado contra datos reales (encuesta de 152 cuentas reales, nov 2026).",
    matches: (item) => item.itemName.toLowerCase() === "dragon leather summon ticket",
    gradeable: false,
  },
  {
    id: "dragon-material-summon-ticket",
    category: "summons",
    label: "Dragon Material Summon Ticket",
    description:
      'Dragon Material Summon Ticket a secas -- OJO, "Dragon Material" a secas (sin "Summon Ticket") NO existe como item de crafteo, confirmado contra datos reales. Confirmado contra datos reales (encuesta de 152 cuentas reales, nov 2026).',
    matches: (item) => item.itemName.toLowerCase() === "dragon material summon ticket",
    gradeable: false,
  },
  {
    id: "dragon-scale-summon-ticket",
    category: "summons",
    label: "Dragon Scale Summon Ticket",
    description: "Dragon Scale Summon Ticket a secas. Confirmado contra datos reales (encuesta de 152 cuentas reales, nov 2026).",
    matches: (item) => item.itemName.toLowerCase() === "dragon scale summon ticket",
    gradeable: false,
  },
  {
    id: "dragon-sphere-summon-ticket",
    category: "summons",
    label: "Dragon Sphere Summon Ticket",
    description: "Dragon Sphere Summon Ticket a secas. Confirmado contra datos reales (encuesta de 152 cuentas reales, nov 2026).",
    matches: (item) => item.itemName.toLowerCase() === "dragon sphere summon ticket",
    gradeable: false,
  },
  {
    id: "skill-tome-summon-ticket",
    category: "summons",
    label: "Skill Tome Summon Ticket",
    description: "Skill Tome Summon Ticket a secas. Confirmado contra datos reales (encuesta de 152 cuentas reales, nov 2026).",
    matches: (item) => item.itemName.toLowerCase() === "skill tome summon ticket",
    gradeable: false,
  },
  {
    id: "codex-gear-summon-ticket",
    category: "summons",
    label: "Codex Gear Summon Ticket",
    description: "Codex Gear Summon Ticket a secas. Confirmado contra datos reales (encuesta de 152 cuentas reales, nov 2026) -- item raro (visto en 3 de 152 cuentas).",
    matches: (item) => item.itemName.toLowerCase() === "codex gear summon ticket",
    gradeable: false,
  },
  {
    id: "custom",
    category: "custom",
    label: "Personalizado",
    description: "Buscar por texto libre (coincide si el nombre del item contiene el texto)",
    matches: () => false, // resolved at call site using the configured custom term
    gradeable: false,
  },
];

export function getItemMatcher(
  presetId: string,
  customSearchTerm: string,
  targetGrades: string[],
  // Tier ("1".."4") solo tiene sentido para equipo (arma/armadura/accesorio) -- para el
  // resto de presets (materiales, piedras, etc.) siempre llega vacio y no filtra nada.
  targetTiers: string[] = [],
): (item: InventoryItemLike & { grade: string }) => boolean {
  const nameMatcher =
    presetId === "custom"
      ? (() => {
          const term = customSearchTerm.trim().toLowerCase();
          return (item: InventoryItemLike) =>
            term.length > 0 && item.itemName.toLowerCase().includes(term);
        })()
      : (ITEM_PRESETS.find((p) => p.id === presetId) ?? ITEM_PRESETS[0]).matches;

  return (item) => {
    if (!nameMatcher(item)) return false;
    if (targetGrades.length > 0 && !targetGrades.includes(item.grade)) return false;
    if (targetTiers.length > 0 && !targetTiers.includes(item.tier ?? "")) return false;
    return true;
  };
}

// Cuando un item tiene copia tradeable y copia bound, el inventario trae DOS entradas
// con el mismo itemName pero itemID distinto en un solo digito ("1" vs "2"). No hay
// campo explicito de bind status en la API -- esto se infirio comparando pares reales
// (ver scripts/inspect-tradeable.ts): el digito "1" siempre trae el stack chico
// (consistente con tradeable: se vende/gasta) y el "2" el stack enorme (bound: se
// amontona porque no se puede vender).
//
// OJO: la posicion del digito que cambia NO es fija -- varia segun la familia del
// itemID (ej. materiales comunes cambian en la posicion 4, pero "Magical Soul Orb
// Enchant Scroll" cambia en la posicion 5). Por eso esto se calcula comparando los
// itemID reales presentes en el inventario de cada personaje, no con un indice fijo.
// Items sin par (una sola entrada, como Wayfarer Travel Pass o las cajas TE) no tienen
// version tradeable conocida y quedan afuera a proposito cuando el filtro esta activo.
// El equipamiento (armas/armaduras/accesorios) no entra en esta funcion porque cada
// pieza es unica (itemUID propio, nunca dos iguales en una cuenta) -- para eso existe
// inferGearTradeable mas abajo, con un metodo distinto.
export function computeTradeableItemIds(
  items: { itemName: string; itemID: string }[],
): Set<string> {
  const idsByName = new Map<string, Set<string>>();
  for (const item of items) {
    const set = idsByName.get(item.itemName) ?? new Set<string>();
    set.add(item.itemID);
    idsByName.set(item.itemName, set);
  }

  const tradeableIds = new Set<string>();
  for (const ids of idsByName.values()) {
    if (ids.size !== 2) continue;
    const [a, b] = [...ids];
    if (a.length !== b.length) continue;

    const diffPositions: number[] = [];
    for (let i = 0; i < a.length; i++) {
      if (a[i] !== b[i]) diffPositions.push(i);
    }
    if (diffPositions.length !== 1) continue;

    const pos = diffPositions[0];
    if ([a[pos], b[pos]].sort().join("") !== "12") continue;

    tradeableIds.add(a[pos] === "1" ? a : b);
  }
  return tradeableIds;
}

// El equipo (arma/armadura/accesorio) no se puede inferir igual que los materiales
// porque cada pieza es unica -- no hay dos copias del mismo item en una cuenta para
// comparar. PERO el itemID de equipo de 9 digitos sigue el mismo esquema: comparando la
// MISMA pieza (mismo nombre) entre distintas cuentas, el digito en la posicion 3 varia
// entre "1" y "2" (confirmado con ~25 ejemplos reales cruzando cuentas). La direccion se
// infirio por frecuencia, no por stack (el equipo no se apila): en una cuenta de prueba,
// 21 de 22 piezas (equipadas + sueltas) tenian digito "2" y solo 1 tenia "1" -- mismo
// patron que los materiales (lo tradeable es raro porque se vende, lo bound se acumula).
// Esto es una inferencia, no un dato confirmado oficialmente -- conviene contrastarla
// contra lo que se ve en el juego/xdraco antes de confiar en ella al 100%.
//
// Bug real encontrado el 2026-11-09 (reporte del usuario: el equipo TE y Dragon Artifact
// aparecian marcados como comerciables sin serlo -- el usuario conoce el juego y confirma
// que ninguno de los dos se vende suelto jamas, es bound siempre). Confirmado contra datos
// reales (150 cuentas): para Dragon Artifact (mainType 22) y armas TE (mainType 24) ese
// mismo digito NO codifica comerciable/bound -- codifica CUAL pieza del set es (ej. todo
// "...Majestic Scepter" de cualquier color/grado cae en digito "1" porque el Scepter es
// la pieza de arma del set, no porque sea comerciable; cada personaje TE con nombre propio
// tiene su propio indice ahi, Sarmati = "1"). Por eso salia siempre la MISMA pieza marcada
// comerciable en TODAS las cuentas -- era el indice de pieza, no un dato real por cuenta.
// Ambos mainType se tratan como bound siempre hasta tener una señal real y propia.
const NEVER_TRADEABLE_GEAR_MAIN_TYPES = new Set([22, 24]);

export function inferGearTradeable(itemID: string, mainType: number): boolean {
  if (NEVER_TRADEABLE_GEAR_MAIN_TYPES.has(mainType)) return false;
  return itemID.length === 9 && itemID[3] === "1";
}
