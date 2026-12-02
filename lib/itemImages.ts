// Generado por scripts/_tmp_build_images.ts (script temporal, se borra despues de usar) --
// NO editar a mano. Mapea presetId -> (grade code o "fixed") -> URL real de imagen
// sacada de xdraco/mir4global.com (campo itemPath de nft/character/inven). Regenerar
// corriendo el script de nuevo contra una muestra fresca de cuentas si cambian los
// presets en lib/presets.ts.
export const ITEM_IMAGES: Record<string, Record<string, string>> = {
  "craftable-materials": {
    "fixed": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_01/Item_Meterial_Secret_04.png"
  },
  "equipment": {
    "2": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Equip/Item_Equip_AncientTreasure/Pcc_AncientTreasure_Ring_001.png",
    "3": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Equip/Item_Equip_AncientTreasure/Pcc_AncientTreasure_Necklace_001.png",
    "4": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Equip/Item_Equip_DragonicGear_01/Pcc_DragonicGear_Crown_005.png",
    "5": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Equip/Item_Equip_Accessory_01/Pcc_Accessory_Necklace_004.png"
  },
  "promotion-constitution": {
    "fixed": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Consume_03/Item_Buff_Potion_13.png"
  },
  "steel": {
    "2": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_01/Item_Mineing_004.png",
    "3": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_01/Item_Mineing_004.png",
    "4": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_01/Item_Mineing_004.png",
    "5": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_01/Item_Mineing_004.png",
    "6": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_01/Item_Mineing_004.png"
  },
  "platinum": {
    "2": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_01/Item_Mineing_015.png",
    "3": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_01/Item_Mineing_015.png",
    "4": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_01/Item_Mineing_015.png",
    "5": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_01/Item_Mineing_015.png"
  },
  // Estaba guardado bajo la clave de grado "3" en vez de "fixed" (pedido del dueño, dic
  // 2026: "old-silver sale con icono generico") -- old-silver tiene gradeable:false en
  // lib/presets.ts, asi que el picker busca images["fixed"], nunca un grado numerico, y la
  // imagen real (que SI estaba bien capturada) nunca se usaba.
  "old-silver": {
    "fixed": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_01/Item_Silver_Coin.png"
  },
  "soul-stone-crystal": {
    "2": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_01/Item_Meterial_Secret_03.png",
    "3": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_01/Item_Meterial_Secret_03.png",
    "4": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_01/Item_Meterial_Secret_04.png"
  },
  "enhancement-materials": {
    "2": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_02/Icon_Item_Smelting_Not_Break.png",
    "3": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_02/Icon_Item_Smelting_Not_Break.png",
    "4": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Consume_06/Icon_Dragon_BlessPotion.png",
    "5": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_01/Icon_Item_Smelting_Accessory.png"
  },
  "divine-dragon-enhancement-stone": {
    "2": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_02/Icon_Item_Smelting_Not_Break.png",
    "3": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_02/Icon_Item_Smelting_Not_Break.png",
    "4": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_02/Icon_Item_Smelting_Not_Break.png",
    "5": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_02/Icon_Item_Smelting_Not_Break.png"
  },
  "purified-soul-stone": {
    "2": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Consume_04/Icon_DevilStone.png"
  },
  "mineral-fluid": {
    "2": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_02/Item_Meterial_Mastery_03.png",
    "3": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_02/Item_Meterial_Mastery_03.png",
    "4": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_02/Item_Meterial_Mastery_03.png"
  },
  // Separado de "mineral-fluid" (nov 2026, ver comentario del preset en lib/presets.ts) --
  // la imagen que antes estaba mal puesta en el grado "5" de mineral-fluid es en realidad
  // la de ESTA variante. Misma imagen para grado 4 y 5 (Azureum tiene un solo diseño
  // visual consistente, no cambia entre Epica/Legendaria -- mismo criterio ya usado este
  // dia de sesion para armas/armadura/Tesoro Ancestral).
  "azureum-mineral-fluid": {
    "4": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_02/Item_Meterial_Mastery_05.png",
    "5": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_02/Item_Meterial_Mastery_05.png"
  },
  "enchant-scroll": {
    "fixed": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_01/Item_OptionFinder.png"
  },
  "life-essence": {
    "fixed": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_01/Item_Meterial_LifeCore_01.png"
  },
  "glittering-powder": {
    "fixed": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Consume_01/Item_Production_Meterial01_TwinclePowder.png"
  },
  "summon-ticket": {
    "fixed": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Consume_01/Item_Gacha_Defense.png"
  },
  "exchange-ticket": {
    "fixed": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Consume_03/Icon_Exchange_Ticket_EQUIP_03.png"
  },
  // Los 5 "dragon-*" de abajo estaban incompletos (solo 1-2 grados confirmados de los 4
  // reales, Poco Comun a Legendaria) -- pedido del dueño, dic 2026, viendo el picker real:
  // "esos van desde el poco comun al legendario y no lo pusiste". Completados sondeando el
  // inventario real de cuentas en cache, los 4 grados confirmados 200 OK antes de guardarlos.
  "dragon-claw": {
    "2": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_02/Item_Make_Dragon_Claw.png",
    "3": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_02/Item_Make_Dragon_Claw.png",
    "4": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_02/Item_Make_Dragon_Claw.png",
    "5": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_02/Item_Make_Dragon_Claw.png"
  },
  "dragon-horn": {
    "2": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_01/Item_Make_Dragon_Horn.png",
    "3": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_01/Item_Make_Dragon_Horn.png",
    "4": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_01/Item_Make_BlueDragon_Horn.png",
    "5": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_01/Item_Make_Dragon_Horn.png"
  },
  "dragon-scale": {
    "2": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_01/Item_Make_DragonScales.png",
    "3": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_01/Item_Make_BlueDragonScales.png",
    "4": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_01/Item_Make_BlueDragonScales.png",
    "5": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_01/Item_Make_DragonScales.png"
  },
  "sinner-wanted-poster": {
    "fixed": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_02/Item_Request_Type_01.png"
  },
  "forsaken-badge": {
    "fixed": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Consume_04/Icon_Summon_Plate_002.png"
  },
  "boss-summon-items": {
    "fixed": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_01/Item_Meterial_Secret_04.png"
  },
  "magic-square-ticket": {
    "fixed": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Consume_07/ITEM_Dungeon_Ticket_06.png"
  },
  "secret-peak-ticket": {
    "fixed": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Consume_07/ITEM_Dungeon_Ticket_05.png"
  },
  "raid-ticket": {
    "fixed": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Consume_02/ITEM_Dungeon_Ticket_03.png"
  },
  "boss-raid-ticket": {
    "fixed": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Consume_02/ITEM_Dungeon_Ticket_04.png"
  },
  "skill-tomes": {
    "fixed": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_01/Item_Skill_Book_001.png"
  },
  "magic-stone-agility": {
    "4": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_03/Item_Jewel_Navy_004.png",
    "5": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_03/Item_Jewel_Navy_005.png"
  },
  "magic-stone-antidemon": {
    "2": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_02/Item_Jewel_Dark_002.png",
    "4": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_02/Item_Jewel_Dark_004.png",
    "5": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_02/Item_Jewel_Dark_005.png",
    "6": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_03/Item_Jewel_Dark_006.png"
  },
  "magic-stone-awakening": {
    "4": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_01/Item_Jewel_Yellow_004.png",
    "5": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_01/Item_Jewel_Yellow_005.png"
  },
  "magic-stone-destruction": {
    "4": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_01/Item_Jewel_Blue_004.png",
    "5": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_01/Item_Jewel_Blue_005.png"
  },
  "magic-stone-focus": {
    "3": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_01/Item_Jewel_Darkpurple_003.png",
    "4": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_01/Item_Jewel_Darkpurple_004.png",
    "5": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_01/Item_Jewel_Darkpurple_005.png",
    "6": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_03/Item_Jewel_Darkpurple_006.png"
  },
  "magic-stone-force": {
    "4": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_01/Item_Jewel_Green_004.png",
    "5": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_01/Item_Jewel_Green_005.png"
  },
  "magic-stone-growth": {
    "3": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_02/Item_Jewel_Orange_003.png",
    "4": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_02/Item_Jewel_Orange_004.png",
    "5": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_02/Item_Jewel_Orange_005.png"
  },
  "magic-stone-mana": {
    "3": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_01/Item_Jewel_Cyan_003.png",
    "4": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_01/Item_Jewel_Cyan_004.png",
    "5": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_01/Item_Jewel_Cyan_005.png",
    "6": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_03/Item_Jewel_Cyan_006.png"
  },
  "magic-stone-precision": {
    "4": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_03/Item_Jewel_White_004.png",
    "5": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_03/Item_Jewel_White_005.png"
  },
  "magic-stone-vigor": {
    "3": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_01/Item_Jewel_Red_003.png",
    "4": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_01/Item_Jewel_Red_004.png",
    "5": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_01/Item_Jewel_Red_005.png",
    "6": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_03/Item_Jewel_Red_006.png"
  },
  "magic-stone-madness": {
    "fixed": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Consume_05/RELATION_TYPE_39.png"
  },
  "moonlight-magic-stone": {
    "2": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_01/Item_Mineing_006.png",
    "3": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_01/Item_Mineing_006.png",
    "4": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_01/Item_Mineing_006.png",
    "5": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_01/Item_Mineing_006.png"
  },
  "mystical-piece-adamantine": {
    "3": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Item_MysticalPiece_01/Item_MysticalPiece_Defend.png",
    "4": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Item_MysticalPiece_01/Item_MysticalPiece_Defend.png",
    "5": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Item_MysticalPiece_01/Item_MysticalPiece_Defend.png"
  },
  "mystical-piece-antidemon": {
    "2": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Item_MysticalPiece_01/Item_MysticalPiece_DarkJewl.png",
    "3": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Item_MysticalPiece_01/Item_MysticalPiece_DarkJewl.png",
    "4": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Item_MysticalPiece_01/Item_MysticalPiece_DarkJewl.png",
    "5": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Item_MysticalPiece_01/Item_MysticalPiece_DarkJewl.png"
  },
  "mystical-piece-awakening": {
    "3": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Item_MysticalPiece_01/Item_MysticalPiece_Arousal.png",
    "4": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Item_MysticalPiece_01/Item_MysticalPiece_Arousal.png",
    "5": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Item_MysticalPiece_01/Item_MysticalPiece_Arousal.png"
  },
  "mystical-piece-bronze-armor": {
    "3": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Item_MysticalPiece_01/Item_MysticalPiece_IronBull.png",
    "4": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Item_MysticalPiece_01/Item_MysticalPiece_IronBull.png",
    "5": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Item_MysticalPiece_01/Item_MysticalPiece_IronBull.png"
  },
  "mystical-piece-death": {
    "3": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Item_MysticalPiece_01/Item_MysticalPiece_Crescentmoon.png",
    "4": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Item_MysticalPiece_01/Item_MysticalPiece_Crescentmoon.png",
    "5": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Item_MysticalPiece_01/Item_MysticalPiece_Crescentmoon.png"
  },
  "mystical-piece-defense": {
    "3": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Item_MysticalPiece_01/Item_MysticalPiece_Protect.png",
    "4": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Item_MysticalPiece_01/Item_MysticalPiece_Protect.png",
    "5": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Item_MysticalPiece_01/Item_MysticalPiece_Protect.png"
  },
  "mystical-piece-eva": {
    "3": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Item_MysticalPiece_01/Item_MysticalPiece_Skyblue.png",
    "4": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Item_MysticalPiece_01/Item_MysticalPiece_Skyblue.png",
    "5": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Item_MysticalPiece_01/Item_MysticalPiece_Skyblue.png"
  },
  "mystical-piece-force": {
    "2": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Item_MysticalPiece_01/Item_MysticalPiece_Purple.png",
    "3": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Item_MysticalPiece_01/Item_MysticalPiece_Purple.png",
    "4": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Item_MysticalPiece_01/Item_MysticalPiece_Purple.png",
    "5": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Item_MysticalPiece_01/Item_MysticalPiece_Purple.png"
  },
  "mystical-piece-gathering": {
    "3": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Item_MysticalPiece_01/Item_MysticalPiece_Horse02.png",
    "4": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Item_MysticalPiece_01/Item_MysticalPiece_Horse02.png",
    "5": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Item_MysticalPiece_01/Item_MysticalPiece_Horse02.png"
  },
  "mystical-piece-gold": {
    "3": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Item_MysticalPiece_01/Item_MysticalPiece_Horse04.png",
    "4": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Item_MysticalPiece_01/Item_MysticalPiece_Horse04.png",
    "5": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Item_MysticalPiece_01/Item_MysticalPiece_Horse04.png"
  },
  "mystical-piece-hp": {
    "2": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Item_MysticalPiece_01/Item_MysticalPiece_Green.png",
    "3": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Item_MysticalPiece_01/Item_MysticalPiece_Green.png",
    "4": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Item_MysticalPiece_01/Item_MysticalPiece_Green.png",
    "5": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Item_MysticalPiece_01/Item_MysticalPiece_Green.png"
  },
  "mystical-piece-impervious": {
    "3": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Item_MysticalPiece_01/Item_MysticalPiece_FlowerFan.png",
    "4": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Item_MysticalPiece_01/Item_MysticalPiece_FlowerFan.png",
    "5": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Item_MysticalPiece_01/Item_MysticalPiece_FlowerFan.png"
  },
  "mystical-piece-iron-wall": {
    "2": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Item_MysticalPiece_01/Item_MysticalPiece_Pearl.png",
    "3": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Item_MysticalPiece_01/Item_MysticalPiece_Pearl.png",
    "4": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Item_MysticalPiece_01/Item_MysticalPiece_Pearl.png",
    "5": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Item_MysticalPiece_01/Item_MysticalPiece_Pearl.png"
  },
  "mystical-piece-mana": {
    "3": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Item_MysticalPiece_01/Item_MysticalPiece_Blue.png",
    "4": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Item_MysticalPiece_01/Item_MysticalPiece_Blue.png",
    "5": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Item_MysticalPiece_01/Item_MysticalPiece_Blue.png"
  },
  "mystical-piece-master": {
    "2": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Item_MysticalPiece_01/Item_MysticalPiece_GoldFlower.png",
    "3": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Item_MysticalPiece_01/Item_MysticalPiece_GoldFlower.png",
    "4": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Item_MysticalPiece_01/Item_MysticalPiece_GoldFlower.png",
    "5": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Item_MysticalPiece_01/Item_MysticalPiece_GoldFlower.png"
  },
  "mystical-piece-mastery": {
    "3": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Item_MysticalPiece_01/Item_MysticalPiece_Skilled.png",
    "4": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Item_MysticalPiece_01/Item_MysticalPiece_Skilled.png",
    "5": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Item_MysticalPiece_01/Item_MysticalPiece_Skilled.png"
  },
  "mystical-piece-mining": {
    "2": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Item_MysticalPiece_01/Item_MysticalPiece_Horse03.png",
    "3": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Item_MysticalPiece_01/Item_MysticalPiece_Horse03.png",
    "4": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Item_MysticalPiece_01/Item_MysticalPiece_Horse03.png",
    "5": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Item_MysticalPiece_01/Item_MysticalPiece_Horse03.png"
  },
  "mystical-piece-overwhelming": {
    "2": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Item_MysticalPiece_01/Item_MysticalPiece_WoodBull.png",
    "3": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Item_MysticalPiece_01/Item_MysticalPiece_WoodBull.png",
    "4": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Item_MysticalPiece_01/Item_MysticalPiece_WoodBull.png",
    "5": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Item_MysticalPiece_01/Item_MysticalPiece_WoodBull.png"
  },
  "mystical-piece-precision": {
    "2": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Item_MysticalPiece_01/Item_MysticalPiece_Red.png",
    "3": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Item_MysticalPiece_01/Item_MysticalPiece_Red.png",
    "4": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Item_MysticalPiece_01/Item_MysticalPiece_Red.png",
    "5": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Item_MysticalPiece_01/Item_MysticalPiece_Red.png"
  },
  "mystical-piece-pulverization": {
    "3": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Item_MysticalPiece_01/Item_MysticalPiece_Rainbow.png",
    "4": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Item_MysticalPiece_01/Item_MysticalPiece_Rainbow.png",
    "5": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Item_MysticalPiece_01/Item_MysticalPiece_Rainbow.png"
  },
  "mystical-piece-raging-blow": {
    "2": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Item_MysticalPiece_01/Item_MysticalPiece_Bluecircle.png",
    "3": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Item_MysticalPiece_01/Item_MysticalPiece_Bluecircle.png",
    "4": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Item_MysticalPiece_01/Item_MysticalPiece_Bluecircle.png",
    "5": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Item_MysticalPiece_01/Item_MysticalPiece_Bluecircle.png"
  },
  "mystical-piece-safeguard": {
    "3": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Item_MysticalPiece_01/Item_MysticalPiece_Yellow.png",
    "4": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Item_MysticalPiece_01/Item_MysticalPiece_Yellow.png",
    "5": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Item_MysticalPiece_01/Item_MysticalPiece_Yellow.png"
  },
  "mystical-piece-spellslinger": {
    "3": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Item_MysticalPiece_01/Item_MysticalPiece_Amethyst.png",
    "4": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Item_MysticalPiece_01/Item_MysticalPiece_Amethyst.png",
    "5": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Item_MysticalPiece_01/Item_MysticalPiece_Amethyst.png"
  },
  "mystical-piece-steel": {
    "3": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Item_MysticalPiece_01/Item_MysticalPiece_Silver.png",
    "4": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Item_MysticalPiece_01/Item_MysticalPiece_Silver.png",
    "5": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Item_MysticalPiece_01/Item_MysticalPiece_Silver.png"
  },
  "mystical-piece-subdual": {
    "2": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Item_MysticalPiece_01/Item_MysticalPiece_GreenFan.png",
    "3": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Item_MysticalPiece_01/Item_MysticalPiece_GreenFan.png",
    "4": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Item_MysticalPiece_01/Item_MysticalPiece_GreenFan.png",
    "5": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Item_MysticalPiece_01/Item_MysticalPiece_GreenFan.png"
  },
  "mystical-piece-training": {
    "3": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Item_MysticalPiece_01/Item_MysticalPiece_Horse01.png",
    "4": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Item_MysticalPiece_01/Item_MysticalPiece_Horse01.png",
    "5": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Item_MysticalPiece_01/Item_MysticalPiece_Horse01.png"
  },
  "mystical-piece-unexpected-luck": {
    "3": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Item_MysticalPiece_01/Item_MysticalPiece_Flower.png",
    "4": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Item_MysticalPiece_01/Item_MysticalPiece_Flower.png",
    "5": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Item_MysticalPiece_01/Item_MysticalPiece_Flower.png"
  },
  "mystical-piece-vanquish": {
    "2": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Item_MysticalPiece_01/Item_MysticalPiece_BlueShield.png",
    "3": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Item_MysticalPiece_01/Item_MysticalPiece_BlueShield.png",
    "4": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Item_MysticalPiece_01/Item_MysticalPiece_BlueShield.png",
    "5": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Item_MysticalPiece_01/Item_MysticalPiece_BlueShield.png"
  },
  "mystical-piece-wealth": {
    "2": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Item_MysticalPiece_01/Item_MysticalPiece_FlowerSun.png",
    "3": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Item_MysticalPiece_01/Item_MysticalPiece_FlowerSun.png",
    "4": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Item_MysticalPiece_01/Item_MysticalPiece_FlowerSun.png",
    "5": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Item_MysticalPiece_01/Item_MysticalPiece_FlowerSun.png"
  },
  "mystical-piece-adamant": {},
  "mystical-piece-celestial-voice": {
    "4": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Item_MysticalPiece_01/Item_MysticalPiece_Wolf.png"
  },
  "mystical-piece-chi-blockade": {
    "4": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Item_MysticalPiece_01/Item_MysticalPiece_Snowflake.png"
  },
  "mystical-piece-dark-fear": {
    "4": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Item_MysticalPiece_01/Item_MysticalPiece_WoodOwl.png"
  },
  "mystical-piece-deadly-strike": {
    "5": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Item_MysticalPiece_01/Item_MysticalPiece_JewelButterfly.png"
  },
  "mystical-piece-energy": {
    "4": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Item_MysticalPiece_01/Item_MysticalPiece_Butterflyfan.png"
  },
  "mystical-piece-narrow-escape": {
    "4": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Item_MysticalPiece_01/Item_MysticalPiece_Unicorn.png"
  },
  "mystical-piece-penetration": {
    "4": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Item_MysticalPiece_01/Item_MysticalPiece_Geometry.png"
  },
  "mystical-piece-rampage": {
    "4": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Item_MysticalPiece_01/Item_MysticalPiece_Phoenix.png",
    "5": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Item_MysticalPiece_01/Item_MysticalPiece_Phoenix.png"
  },
  "mystical-piece-revival": {
    "4": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Item_MysticalPiece_01/Item_MysticalPiece_Tutle.png"
  },
  "mystical-piece-self-defense": {
    "5": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Item_MysticalPiece_01/Item_MysticalPiece_IronFish.png"
  },
  "mystical-piece-shapeshift": {
    "4": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Item_MysticalPiece_01/Item_MysticalPiece_WoodFish.png"
  },
  "mystical-piece-vitality-circulation": {},
  // La URL vieja (ITEM_SELECT_BOX_046.png) devolvia 404 en vivo -- reemplazada por una
  // confirmada contra el inventario real de cuentas en cache (dic 2026, pedido del dueño:
  // "TE Boxes" con icono generico), probada 200 OK antes de guardarla.
  "te-boxes": {
    "fixed": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Consume_07/Item_SuccessionWeapon_Box_02.png"
  },
  "any-box": {
    "2": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Consume_02/Item_Treasure_Box.png",
    "3": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Consume_08/ITEM_SELECT_BOX_023.png",
    "4": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Consume_07/ITEM_SELECT_BOX_006.png",
    "5": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Consume_07/ITEM_SELECT_BOX_019.png"
  },
  "selection-boxes": {
    "3": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Consume_08/ITEM_SELECT_BOX_023.png",
    "4": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Consume_07/ITEM_SELECT_BOX_006.png",
    "5": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Consume_07/ITEM_SELECT_BOX_019.png"
  },
  "summon-ticket-selection-box": {
    "3": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Consume_07/ITEM_SELECT_BOX_003.png",
    "4": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/GLEvent_Item_01/ITEM_GLEVENT_013.png"
  },
  "wayfarer-travel-pass": {
    "fixed": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_02/Icon_Item_ServerExchange.png"
  },
  "old-enchant-scroll-box": {
    "fixed": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Consume_01/Item_SealBox_Money.png"
  },
  "herb-root": {
    "1": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_01/Item_Rare_Root.png",
    "2": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_01/Item_Rare_Root.png",
    "3": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_01/Item_Rare_Root.png",
    "4": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_01/Item_Rare_Root.png",
    "5": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_01/Item_Rare_Root.png"
  },
  "herb-leaf": {
    "1": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_01/Icon_Item_Herb_001.png",
    "2": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_01/Icon_Item_Herb_001.png",
    "3": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_01/Icon_Item_Herb_001.png",
    "4": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_01/Icon_Item_Herb_001.png",
    "5": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_01/Icon_Item_Herb_001.png"
  },
  "reishi": {
    "1": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_01/Icon_Item_Mushroom.png",
    "2": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_01/Icon_Item_Mushroom.png",
    "3": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_01/Icon_Item_Mushroom.png",
    "4": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_01/Icon_Item_Mushroom.png",
    "5": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_01/Icon_Item_Mushroom.png"
  },
  "quintessence": {
    "2": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_01/Item_Production_ChivalryBead_01.png",
    "3": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_01/Item_Production_ChivalryBead_01.png",
    "4": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_01/Item_Production_ChivalryBead_01.png",
    "5": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_01/Item_Production_ChivalryBead_01.png",
    "6": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_01/Item_Production_ChivalryBead_01.png"
  },
  "evil-minded-orb": {
    "2": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_01/Item_Production_DarkHeartStone_01.png",
    "3": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_01/Item_Production_DarkHeartStone_01.png",
    "4": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_01/Item_Production_DarkHeartStone_01.png",
    "5": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_01/Item_Production_DarkHeartStone_01.png"
  },
  "moon-shadow-stone": {
    "2": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_01/Item_Production_MoonShadowStone_01.png",
    "3": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_01/Item_Production_MoonShadowStone_01.png",
    "4": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_01/Item_Production_MoonShadowStone_01.png",
    "5": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_01/Item_Production_MoonShadowStone_01.png"
  },
  "exorcism-bauble": {
    "2": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_01/Item_Production_AntiMagicBead_01.png",
    "3": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_01/Item_Production_AntiMagicBead_01.png",
    "4": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_01/Item_Production_AntiMagicBead_01.png",
    "5": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_01/Item_Production_AntiMagicBead_01.png",
    "6": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_01/Item_Production_AntiMagicBead_01.png"
  },
  "anima-stone": {
    "2": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_01/Item_Production_SpiritStone_01.png",
    "3": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_01/Item_Production_SpiritStone_01.png",
    "4": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_01/Item_Production_SpiritStone_01.png",
    "5": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_01/Item_Production_SpiritStone_01.png",
    "6": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_01/Item_Production_SpiritStone_01.png"
  },
  "illuminating-fragment": {
    "2": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_01/Item_Production_LightFragment_01.png",
    "3": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_01/Item_Production_LightFragment_01.png",
    "4": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_01/Item_Production_LightFragment_01.png",
    "5": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_01/Item_Production_LightFragment_01.png",
    "6": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_01/Item_Production_LightFragment_01.png"
  },
  "pomegranate-flower": {
    "3": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Consume_07/Icon_GarnetFlower.png",
    "4": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Consume_07/Icon_GarnetFlower.png"
  },
  "ice-crystal": {
    "2": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Consume_05/Icon_IceStone.png",
    "3": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Consume_05/Icon_IceStone.png",
    "4": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Consume_05/Icon_IceStone.png",
    "5": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Consume_05/Icon_IceStone.png"
  },
  "eternal-steel": {
    "3": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Consume_06/Icon_10000Y_Steel.png",
    "4": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Consume_06/Icon_10000Y_Steel.png",
    "5": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Consume_06/Icon_10000Y_Steel.png"
  },
  "eternal-coldsteel": {
    "3": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Consume_06/Icon_10000Y_Mithril.png",
    "4": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Consume_06/Icon_10000Y_Mithril.png",
    "5": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Consume_06/Icon_10000Y_Mithril.png"
  },
  "eternal-cold-jade": {
    "3": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Consume_06/Icon_10000Y_Jade.png",
    "4": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Consume_06/Icon_10000Y_Jade.png",
    "5": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Consume_06/Icon_10000Y_Jade.png"
  },
  "divine-tablet-fragment": {
    "5": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Consume_07/Item_TabletPiece_002.png"
  },
  "treasure-piece": {
    "5": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_01/Item_Meterial_PetEquip_Wind.png"
  },
  "treasure-shard": {
    "4": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_02/Icon_SprTreasureFrag_001.png",
    "5": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_02/Icon_SprTreasureFrag_001.png"
  },
  "forsakens-shard": {
    "2": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Consume_04/Icon_Summon_PlatePiece.png",
    "3": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Consume_04/Icon_Summon_PlatePiece.png",
    "4": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Consume_04/Icon_Summon_PlatePiece.png"
  },
  "moonlight-stone": {
    "2": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Consume_05/Icon_MoonLightStone.png",
    "3": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Consume_05/Icon_MoonLightStone.png",
    "4": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Consume_05/Icon_MoonLightStone.png"
  },
  "blue-dragon-statue": {
    "3": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_01/Item_Meterial_BlueDragon.png",
    "4": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_01/Item_Meterial_BlueDragon.png",
    "5": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_01/Item_Meterial_BlueDragon.png"
  },
  "ancient-dragons-token": {
    "3": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_02/Item_Make_AncientDragon_02.png"
  },
  "spectrumite": {
    "2": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_02/Item_Jewel_Rainbow_002.png",
    "3": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_02/Item_Jewel_Rainbow_003.png",
    "4": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_02/Item_Jewel_Rainbow_004.png",
    "5": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_02/Item_Jewel_Rainbow_005.png"
  },
  "blue-devil-stone": {
    "2": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_01/Item_Production_BuleDevilStone_01.png",
    "3": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_01/Item_Production_BuleDevilStone_01.png",
    "4": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_01/Item_Production_BuleDevilStone_01.png",
    "5": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_01/Item_Production_BuleDevilStone_01.png"
  },
  "snow-panax": {
    "2": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_02/Item_Meterial_Forceblood_05.png",
    "3": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_02/Item_Meterial_Forceblood_05.png",
    "4": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_02/Item_Meterial_Forceblood_05.png"
  },
  // Separado de "snow-panax" (nov 2026, ver comentario del preset en lib/presets.ts) -- la
  // imagen que antes estaba mal puesta en el grado "5" de snow-panax es en realidad la de
  // ESTA variante. Misma imagen para grado 4 y 5, mismo criterio que azureum-mineral-fluid
  // de arriba.
  "eternal-snow-panax": {
    "4": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_02/Item_Meterial_Forceblood_06.png",
    "5": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_02/Item_Meterial_Forceblood_06.png"
  },
  "flower-oil": {
    "2": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_01/Item_Meterial_Mastery_02.png",
    "3": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_01/Item_Meterial_Mastery_02.png",
    "4": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_01/Item_Meterial_Mastery_02.png",
    "5": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_01/Item_Meterial_Mastery_02.png"
  },
  "unihorn-slice": {
    "2": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_01/Item_Meterial_Mastery_01.png",
    "3": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_01/Item_Meterial_Mastery_01.png",
    "4": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_01/Item_Meterial_Mastery_01.png",
    "5": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_01/Item_Meterial_Mastery_01.png"
  },
  "noirsoul-herb": {
    "3": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Consume_03/Item_Close_Training_001.png",
    "4": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Consume_03/Item_Close_Training_001.png",
    "5": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Consume_03/Item_Close_Training_001.png"
  },
  "divine-anvil": {
    "4": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Consume_09/ITEM_InheritanceAnvil_01.png",
    "5": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Consume_09/ITEM_InheritanceAnvil_01.png"
  },
  "black-dragons-essence": {
    "5": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Consume_06/Icon_Dragon_Essence_Black.png"
  },
  // URL verificada en vivo contra file.mir4global.com (200 + imagen real, cristal blanco/
  // celeste con base de plata -- claramente distinto del Black violeta de arriba).
  "white-dragons-essence": {
    "5": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Consume_06/Icon_Dragon_Essence_White.png"
  },
  "dragon-artifact-enchant-scroll": {
    "fixed": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_02/Item_OptionFinder_Special.png"
  },
  "tablet-fragment": {
    "3": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Consume_07/Item_TabletPiece_001.png",
    "4": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Consume_07/Item_TabletPiece_001.png",
    "5": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Consume_07/Item_TabletPiece_001.png"
  },
  "powder-materials": {
    "3": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Consume_09/ITEM_SpiritPowder_01.png",
    "4": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Consume_07/Item_11Flore_005.png",
    "5": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Consume_07/Item_11Flore_006.png"
  },
  "divine-water": {
    "3": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Consume_02/Item_Potion_012.png",
    "4": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Consume_02/Item_HP_Potion_01.png"
  },
  "healing-tonic": {
    "4": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Consume_02/Item_Buff_Potion_08.png"
  },
  "advancement-pill-tonic": {
    "3": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Consume_03/Item_Buff_Potion_09.png",
    "4": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Consume_02/Item_Buff_Potion_07.png",
    "5": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Consume_03/Item_Buff_Potion_09.png"
  },
  "greed-tonic": {
    "3": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Consume_02/Item_Buff_Potion_05.png",
    "4": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Consume_02/Item_Buff_Potion_05.png",
    "5": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Consume_03/Item_Buff_Potion_11.png"
  },
  "prosperity-tonic-draught": {
    "3": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Consume_02/Item_Buff_Potion_06.png",
    "4": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Consume_02/Item_Buff_Potion_06.png",
    "5": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Consume_03/Item_Buff_Potion_10.png"
  },
  "heavy-atk-potion": {
    "4": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Consume_02/Item_Buff_Potion_03.png",
    "5": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Consume_02/Item_Buff_Potion_03.png"
  },
  "adamant-potion": {
    "4": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Consume_02/Item_Buff_Potion_04.png",
    "5": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Consume_02/Item_Buff_Potion_04.png"
  },
  "solitary-pill": {
    "4": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Consume_02/Item_Buff_Potion_02.png",
    "5": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Consume_02/Item_Buff_Potion_02.png"
  },
  "precision-potion": {
    "4": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Consume_04/Icon_HitTarget_Potion.png",
    "5": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Consume_04/Icon_HitTarget_Potion.png"
  },
  "vigor-pill": {
    "2": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Consume_02/Item_Buff_Potion_Exp.png",
    "3": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Consume_02/Item_Buff_Potion_Exp.png"
  },
  "hp-mp-restorative": {
    "2": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Consume_01/Item_Potion002.png",
    "3": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Consume_01/Item_Potion003.png",
    "4": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Consume_01/Item_Potion004.png"
  },
  "ancient-arcane-tome": {
    "2": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Consume_08/Item_ScriptureHall_RestoreBook_02.png",
    "3": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Consume_08/Item_ScriptureHall_RestoreBook_02.png"
  },
  "demons-essence": {
    "2": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Consume_03/Icon_Plate_BossMonster_002.png"
  },
  "conquerors-ring": {
    "3": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Consume_03/Icon_Trophy_BossMonster_004.png"
  },
  "darknyans-blessing": {
    "fixed": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_02/Icon_Item_DeathPenaltyEXPCoupon.png"
  },
  "fast-travel-scroll": {
    "fixed": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Consume_01/Icon_Item_TeleportResource.png"
  },
  "jump-scroll": {
    "fixed": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Consume_01/Icon_Item_ReturnWarpResource.png"
  },
  "magical-soul-orb": {
    "1": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Pet/MagicOrb_Item/Icon_Item_MagicOrb_Mon_Godzilla41.png",
    "2": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Pet/MagicOrb_Item/Icon_Item_MagicOrb_Mon_Drake22.png",
    "3": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Pet/MagicOrb_Item/Icon_Item_MagicOrb_Mon_Godzilla41.png",
    "4": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Pet/MagicOrb_Item/Icon_Item_MagicOrb_Pet_bat02.png",
    "5": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Pet/MagicOrb_Item/Icon_Item_MagicOrb_Pet_Tiger01.png"
  },
  "expedition-participation-ticket": {
    "fixed": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_02/Icon_Item_ServerVisit.png"
  },
  "millennial-fruit-leaf": {
    "3": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Pet/Pet_Equip/Item_PetEquip_Leaf01.png",
    "4": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Consume_01/Item_Production_Meterial02_OldTreeLeaf.png"
  },
  "divine-dragons-fragment": {
    "5": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Consume_08/ITEM_PIECE_DragonSoul.png"
  },
  "demonsoul-herb": {
    "5": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_01/Icon_Item_Herb_002.png"
  },
  "evilblood-herb": {
    "5": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_01/Icon_Item_Herb_004.png"
  },
  "seal-of-domination": {
    "4": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Consume_05/Icon_SealOfConQuest.png"
  },
  "mana-infused-token": {
    "3": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Consume_02/Item_SellAcquire_Coin_03.png"
  },
  "blue-brilliant-jade": {
    "4": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Consume_08/Item_BlackDragon_material_02.png"
  },
  "ancient-tablet": {
    "3": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Consume_07/Item_StoneTablets_001.png",
    "4": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Consume_07/Item_StoneTablets_001.png",
    "5": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Consume_07/Item_StoneTablets_001.png"
  },
  "divine-ancient-tablet": {
    "5": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Consume_07/Item_StoneTablets_002.png"
  },
  // Separado en los 5 tipos reales (ver comentario del preset en lib/presets.ts) -- 4 de 5
  // tienen icono real confirmado via file.mir4global.com (verificado visualmente: Haetae
  // es un incensario negro, WhiteTiger uno gris claro, BlueDragon uno azul, Hyunmoo
  // (Black Tortoise) uno verde -- misma forma de incensario, tapa de color distinto por
  // guardian). Vermilion Bird no tiene entrada aca a proposito -- se probaron 40+
  // variantes de nombre de archivo sin encontrar el real, asi que cae al icono generico en
  // vez de mostrar una imagen incorrecta/inventada.
  "unicorn-lions-tribute": {
    "4": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Consume_05/Item_Holy_Haetae.png"
  },
  "white-tigers-tribute": {
    "4": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Consume_05/Item_Holy_WhiteTiger.png"
  },
  "blue-dragons-tribute": {
    "4": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Consume_05/Item_Holy_BlueDragon.png"
  },
  // Encontrado sondeando el inventario real de cuentas en cache (dic 2026, pedido del
  // dueño: la que faltaba de las 5 tributos era esta, con icono generico) -- mismo molde
  // que los otros 3 (incensario), confirmado 200 OK antes de guardarla.
  "vermilion-birds-tribute": {
    "4": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Consume_05/Item_Holy_Phoneix.png"
  },
  // "Hyunmoo" (romanizacion coreana de Xuanwu/Hyeonmu, el guardian Tortuga Negra) --
  // encontrado y verificado en vivo (nov 2026, 2do intento tras el primer reporte del
  // dueño: "faltan 2 imagenes"). Incensario verde (mismo molde que los otros 3, tapa de
  // color distinto por guardian).
  "black-tortoises-tribute": {
    "4": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Consume_05/Item_Holy_Hyunmoo.png"
  },
  "te-enchant-scroll": {
    "fixed": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_03/Item_OptionFinder_SpecialEquip.png"
  },
  "magical-soul-orb-enchant-scroll": {
    "3": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_02/Item_OptionFinder_MagicOrb.png",
    "4": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_03/Item_OptionFinder_MagicOrb_Special.png"
  },
  "exchange-ticket-fragment": {
    "fixed": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Consume_03/Icon_Exchange_Piece.png"
  },
  "black-dragon-scute": {
    "fixed": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Consume_01/ITEM_RELATION_TYPE_009.png"
  },
  "trainees-crescent-jade": {
    "fixed": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Consume_08/ITEM_RELATION_TYPE_102.png"
  },
  "yellow-dragon-wayfarers-badge": {
    "fixed": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Consume_07/Agency_Event_Raids_003.png"
  },
  // Estaba guardado bajo la clave "fixed" en vez de un grado numerico -- TE ES tiene
  // gradeable:true en lib/presets.ts, asi que el picker busca images[grado], nunca
  // "fixed" (ese bug es el espejo del que tenia old-silver, ver mas arriba). Solo se
  // confirmo el grado 5 (Legendaria) sondeando el inventario real de cuentas en cache --
  // no se inventan los demas grados sin dato real.
  "te-es": {
    "5": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Consume_07/Icon_SpecialEquip_Smelting.png"
  },
  "mystic-stone": {
    "fixed": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_02/Icon_Bless_Stone.png"
  },
  "darkened-stone": {
    "fixed": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_02/Icon_Curse_Stone.png"
  },
  "old-sword-fragment": {
    "2": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Consume_01/ITEM_Collection_MagicSquare_005.png"
  },
  "ingot-of-chaos": {
    "fixed": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Consume_09/ITEM_INGOT_001.png"
  },
  "water-of-life": {
    "fixed": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Consume_03/Icon_ServerVisit_Life_Charge.png"
  },
  "hunting-potion": {
    "3": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Consume_06/Icon_Hunting_Potion.png",
    "4": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Consume_06/Icon_Hunting_Potion.png",
    "5": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Consume_06/Icon_Hunting_Potion.png"
  },
  "violet-cloud-pill": {
    "4": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Consume_02/Item_Buff_Potion_01.png",
    "5": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Consume_02/Item_Buff_Potion_01.png"
  },
  "celestial-soul-pill": {
    "fixed": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_03/Item_OptionFinder_Heaventraning.png"
  },
  "wanted-poster": {
    "fixed": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_02/Item_Request_Type_01.png"
  },
  "arena-ticket": {
    "fixed": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Consume_09/ITEM_BattleField_Ticket_01.png"
  },
  "competitive-raid-ticket": {
    "fixed": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Consume_09/ITEM_Compete_Ticket_01.png"
  },
  "dragon-breath": {
    "3": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Consume_07/Item_BlessBreath_001.png",
    "4": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Consume_07/Item_BlessBreath_001.png",
    "5": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Consume_07/Item_BlessBreath_001.png"
  },
  "ancient-treasure-enchant-scroll": {
    "fixed": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_03/Item_OptionFinder_AncientTreasure.png"
  },
  "coffer": {
    "4": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Consume_05/Item_HolyStuff_Box.png"
  },
  "yellow-moon-stone": {
    "fixed": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Consume_08/Item_BlackDragon_material_03.png"
  },
  "goblin-stele": {
    "fixed": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Consume_07/Item_11Flore_002.png"
  },
  "stolen-riches": {
    "fixed": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Consume_05/RELATION_TYPE_40.png"
  },
  "dragon-eye": {
    "2": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_02/Item_Make_Dragon_Eye.png",
    "3": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_02/Item_Make_Dragon_Eye.png",
    "4": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_02/Item_Make_Dragon_Eye.png",
    "5": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_02/Item_Make_Dragon_Eye.png"
  },
  "dragon-heart": {
    "2": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Consume_10/Item_Make_DragonHeart.png",
    "3": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Consume_10/Item_Make_DragonHeart.png",
    "4": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Consume_10/Item_Make_DragonHeart.png",
    "5": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Consume_10/Item_Make_DragonHeart.png"
  },
  "dragon-leather": {
    "2": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_01/Item_Make_DragonLeather.png",
    "3": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_01/Item_Make_BlueDragonLeather.png",
    "4": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_01/Item_Make_BlueDragonLeather.png",
    "5": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_01/Item_Make_DragonLeather.png"
  },
  "dragon-sphere": {
    "2": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Consume_06/Icon_DragonBead.png",
    "3": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Consume_06/Icon_DragonBead.png",
    "4": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Consume_06/Icon_DragonBead.png",
    "5": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Consume_06/Icon_DragonBead.png"
  },
  "enhancement-stone": {
    "2": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_01/Icon_Item_Smelting_Weapon.png",
    "3": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_01/Icon_Item_Smelting_Weapon.png",
    "4": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_01/Icon_Item_Smelting_Weapon.png",
    "5": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_01/Icon_Item_Smelting_Weapon.png"
  },
  "darkened-enhancement-stone": {
    "2": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_02/Icon_Item_Smelting_Down.png",
    "3": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_02/Icon_Item_Smelting_Down.png",
    "4": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_02/Icon_Item_Smelting_Down.png",
    "5": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_02/Icon_Item_Smelting_Down.png"
  },
  // Grado 6 (Mitica) agregado nov 2026 (pedido explicito del dueño: "aqui falta la
  // mitica") -- el preset de lib/presets.ts ya documentaba que esta variante SI existe en
  // Mitica (encuesta de 183 cuentas), pero nunca se agrego su imagen al picker. Misma
  // imagen que Epica/Legendaria (ya reusaban una sola entre si) -- no hay evidencia de un
  // icono real distinto para Mitica, y los otros numeros de esta misma carpeta
  // (GloTrance2/3) resultaron ser items completamente distintos (una urna dorada y un
  // cuenco con polvo, verificado visualmente) -- NO son variantes de grado de este item,
  // asi que no se usan.
  "special-enhancement-stone": {
    "4": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_02/Icon_Item_GloTrance1.png",
    "5": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_02/Icon_Item_GloTrance1.png",
    "6": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_02/Icon_Item_GloTrance1.png"
  },
  "mystic-enhancement-stone": {
    "2": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_01/Icon_Item_Smelting_Accessory.png",
    "3": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_01/Icon_Item_Smelting_Accessory.png",
    "4": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_01/Icon_Item_Smelting_Accessory.png",
    "5": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_01/Icon_Item_Smelting_Accessory.png"
  },
  "dragon-artifact-enhancement-stone": {
    "3": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Consume_06/Icon_Dragon_Smelting.png",
    "4": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Consume_06/Icon_Dragon_Smelting.png",
    "5": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Consume_06/Icon_Dragon_Smelting.png"
  },
  // Entrada sacada a proposito (nov 2026) -- la URL que estaba aca (Icon_AncientTreasure_
  // Smelting.png, sin sufijo) devuelve 404 real contra file.mir4global.com, confirmado en
  // vivo. Se probaron ~15 variantes de sufijo/carpeta sin encontrar el archivo real (las
  // variantes Darkened/"_Down" y Mystic/"_Accessory" SI existen y funcionan, ver sus
  // propias entradas, pero la version "a secas" no aparecio en ningun intento). Mejor sin
  // entrada (cae al icono generico, honesto) que un link roto que aparenta ser real.
  "darkened-ancient-treasure-enhancement-stone": {
    "2": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_03/Icon_AncientTreasure_Smelting_Down.png",
    "4": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_03/Icon_AncientTreasure_Smelting_Down.png",
    "5": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_03/Icon_AncientTreasure_Smelting_Down.png"
  },
  "mystic-ancient-treasure-enhancement-stone": {
    "2": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_03/Icon_AncientTreasure_Smelting_Accessory.png",
    "3": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_03/Icon_AncientTreasure_Smelting_Accessory.png",
    "4": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_03/Icon_AncientTreasure_Smelting_Accessory.png",
    "5": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_03/Icon_AncientTreasure_Smelting_Accessory.png"
  },
  "divine-dragons-dragon-artifact-enhancement-stone": {
    "3": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Consume_06/Icon_GodDragon_Smelting.png",
    "4": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Consume_06/Icon_GodDragon_Smelting.png",
    "5": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Consume_06/Icon_GodDragon_Smelting.png"
  },
  "oil-of-blessing": {
    "4": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_02/Icon_Item_GloTrance2.png",
    "5": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_02/Icon_Item_GloTrance2.png"
  },
  "dragon-oil-of-blessing": {
    "4": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Consume_06/Icon_Dragon_BlessPotion.png",
    "5": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Consume_06/Icon_Dragon_BlessPotion.png"
  },
  "divine-dragons-enhancement-stone-shard": {
    "3": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Consume_06/Icon_GodDragonPiece.png",
    "4": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Consume_06/Icon_GodDragonPiece.png",
    "5": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Consume_06/Icon_GodDragonPiece.png"
  },
  "divine-dragons-dragon-artifact-enhancement-stone-shard": {
    "4": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Consume_06/Item_GD_Smelting_Piece.png",
    "5": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Consume_06/Item_GD_Smelting_Piece.png"
  },
  "divine-oil-of-blessing": {
    "fixed": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Consume_05/Item_Holy_Potion.png"
  },
  "purified-water": {
    "2": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_01/Icon_Item_Material_Common03_006.png",
    "3": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_01/Icon_Item_Material_Common03_006.png",
    "4": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_01/Icon_Item_Material_Common03_006.png",
    "5": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_01/Icon_Item_Material_Common03_006.png"
  },
  "virtue-pill": {
    "2": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_01/Icon_Item_SkillMaterial_01_007.png",
    "3": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_01/Icon_Item_SkillMaterial_01_007.png",
    "4": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_01/Icon_Item_SkillMaterial_01_007.png",
    "5": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_01/Icon_Item_SkillMaterial_01_007.png"
  },
  // Normalizado a mano (nov 2026, mismo pedido que armas: "en armor haz lo mismo...toma
  // la imagen de una sola ropa puede ser guerrero tambien") -- el survey original traia
  // una imagen de una clase DISTINTA por grado en cada slot, se veia inconsistente. Las 5
  // piezas de armadura ahora usan el MISMO set de armadura del Guerrero/Warrior (indice
  // "07", confirmado en vivo que existe para las 5 piezas -- Top/Pants/Gloves/Shose/Sash
  // son las 5 del mismo conjunto, no piezas sueltas de sets distintos) para los 4 grados.
  "equipment-chest": {
    "2": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Equip/Item_Equip_Pcw_01/PCW_Armor_07_Top.png",
    "3": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Equip/Item_Equip_Pcw_01/PCW_Armor_07_Top.png",
    "4": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Equip/Item_Equip_Pcw_01/PCW_Armor_07_Top.png",
    "5": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Equip/Item_Equip_Pcw_01/PCW_Armor_07_Top.png"
  },
  "equipment-legs": {
    "2": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Equip/Item_Equip_Pcw_01/PCW_Armor_07_Pants.png",
    "3": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Equip/Item_Equip_Pcw_01/PCW_Armor_07_Pants.png",
    "4": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Equip/Item_Equip_Pcw_01/PCW_Armor_07_Pants.png",
    "5": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Equip/Item_Equip_Pcw_01/PCW_Armor_07_Pants.png"
  },
  "equipment-gloves": {
    "2": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Equip/Item_Equip_Pcw_01/PCW_Armor_07_Gloves.png",
    "3": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Equip/Item_Equip_Pcw_01/PCW_Armor_07_Gloves.png",
    "4": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Equip/Item_Equip_Pcw_01/PCW_Armor_07_Gloves.png",
    "5": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Equip/Item_Equip_Pcw_01/PCW_Armor_07_Gloves.png"
  },
  "equipment-boots": {
    "2": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Equip/Item_Equip_Pcw_01/PCW_Armor_07_Shose.png",
    "3": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Equip/Item_Equip_Pcw_01/PCW_Armor_07_Shose.png",
    "4": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Equip/Item_Equip_Pcw_01/PCW_Armor_07_Shose.png",
    "5": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Equip/Item_Equip_Pcw_01/PCW_Armor_07_Shose.png"
  },
  "equipment-belt": {
    "2": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Equip/Item_Equip_Pcw_01/PCW_Armor_07_Sash.png",
    "3": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Equip/Item_Equip_Pcw_01/PCW_Armor_07_Sash.png",
    "4": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Equip/Item_Equip_Pcw_01/PCW_Armor_07_Sash.png",
    "5": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Equip/Item_Equip_Pcw_01/PCW_Armor_07_Sash.png"
  },
  // Imagen real ya confirmada (usada por el preset catch-all "equipment" arriba, grado
  // 2) -- misma imagen para los 4 grados, mismo criterio de consistencia visual que el
  // resto de equipamiento (nov 2026).
  "ancient-treasure-accessory": {
    "2": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Equip/Item_Equip_AncientTreasure/Pcc_AncientTreasure_Ring_001.png",
    "3": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Equip/Item_Equip_AncientTreasure/Pcc_AncientTreasure_Ring_001.png",
    "4": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Equip/Item_Equip_AncientTreasure/Pcc_AncientTreasure_Ring_001.png",
    "5": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Equip/Item_Equip_AncientTreasure/Pcc_AncientTreasure_Ring_001.png"
  },
  // URLs verificadas en vivo contra file.mir4global.com (200 + imagen real) -- misma
  // imagen para los 4 grados, mismo criterio del resto de equipamiento. OJO: el archivo
  // de aretes es singular "Earring_001", no "Earrings_001" (ese devuelve 404).
  "ancient-treasure-ring": {
    "2": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Equip/Item_Equip_AncientTreasure/Pcc_AncientTreasure_Ring_001.png",
    "3": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Equip/Item_Equip_AncientTreasure/Pcc_AncientTreasure_Ring_001.png",
    "4": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Equip/Item_Equip_AncientTreasure/Pcc_AncientTreasure_Ring_001.png",
    "5": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Equip/Item_Equip_AncientTreasure/Pcc_AncientTreasure_Ring_001.png"
  },
  "ancient-treasure-necklace": {
    "2": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Equip/Item_Equip_AncientTreasure/Pcc_AncientTreasure_Necklace_001.png",
    "3": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Equip/Item_Equip_AncientTreasure/Pcc_AncientTreasure_Necklace_001.png",
    "4": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Equip/Item_Equip_AncientTreasure/Pcc_AncientTreasure_Necklace_001.png",
    "5": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Equip/Item_Equip_AncientTreasure/Pcc_AncientTreasure_Necklace_001.png"
  },
  "ancient-treasure-bracelet": {
    "2": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Equip/Item_Equip_AncientTreasure/Pcc_AncientTreasure_Bracelet_001.png",
    "3": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Equip/Item_Equip_AncientTreasure/Pcc_AncientTreasure_Bracelet_001.png",
    "4": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Equip/Item_Equip_AncientTreasure/Pcc_AncientTreasure_Bracelet_001.png",
    "5": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Equip/Item_Equip_AncientTreasure/Pcc_AncientTreasure_Bracelet_001.png"
  },
  "ancient-treasure-earrings": {
    "2": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Equip/Item_Equip_AncientTreasure/Pcc_AncientTreasure_Earring_001.png",
    "3": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Equip/Item_Equip_AncientTreasure/Pcc_AncientTreasure_Earring_001.png",
    "4": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Equip/Item_Equip_AncientTreasure/Pcc_AncientTreasure_Earring_001.png",
    "5": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Equip/Item_Equip_AncientTreasure/Pcc_AncientTreasure_Earring_001.png"
  },
  "equipment-necklace": {
    "2": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Equip/Item_Equip_Accessory_01/Pcc_Accessory_Necklace_005.png",
    "3": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Equip/Item_Equip_Accessory_01/Pcc_Accessory_Necklace_006.png",
    "4": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Equip/Item_Equip_Accessory_01/Pcc_Accessory_Necklace_003.png",
    "5": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Equip/Item_Equip_Accessory_01/Pcc_Accessory_Necklace_004.png"
  },
  "equipment-bracelet": {
    "2": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Equip/Item_Equip_Accessory_01/Pcc_Accessory_Bracelet_001.png",
    "3": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Equip/Item_Equip_Accessory_01/Pcc_Accessory_Bracelet_006.png",
    "4": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Equip/Item_Equip_Accessory_01/Pcc_Accessory_Bracelet_007.png",
    "5": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Equip/Item_Equip_Accessory_01/Pcc_Accessory_Bracelet_004.png"
  },
  "equipment-ring": {
    "2": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Equip/Item_Equip_Accessory_01/Pcc_Accessory_Ring_005.png",
    "3": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Equip/Item_Equip_Accessory_01/Pcc_Accessory_Ring_006.png",
    "4": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Equip/Item_Equip_Accessory_01/Pcc_Accessory_Ring_007.png",
    "5": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Equip/Item_Equip_Accessory_01/Pcc_Accessory_Ring_004.png"
  },
  "equipment-earrings": {
    "2": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Equip/Item_Equip_Accessory_01/Pcc_Accessory_EarRing_001.png",
    "3": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Equip/Item_Equip_Accessory_01/Pcc_Accessory_EarRing_003.png",
    "4": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Equip/Item_Equip_Accessory_01/Pcc_Accessory_EarRing_006.png",
    "5": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Equip/Item_Equip_Accessory_01/Pcc_Accessory_EarRing_007.png"
  },
  "equipment-medallion": {
    "2": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Equip/Item_Equip_Accessory_01/Pcc_Accessory_PairedBi_001.png",
    "3": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Equip/Item_Equip_Accessory_01/Pcc_Accessory_PairedBi_003.png",
    "4": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Equip/Item_Equip_Accessory_01/Pcc_Accessory_PairedBi_006.png",
    "5": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Equip/Item_Equip_Accessory_01/Pcc_Accessory_PairedBi_007.png"
  },
  "equipment-charm": {
    "2": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Equip/Item_Equip_Accessory_01/Pcc_Accessory_BellCharm_001.png",
    "3": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Equip/Item_Equip_Accessory_01/Pcc_Accessory_BellCharm_003.png",
    "4": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Equip/Item_Equip_Accessory_01/Pcc_Accessory_BellCharm_006.png",
    "5": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Equip/Item_Equip_Accessory_01/Pcc_Accessory_BellCharm_007.png"
  },
  "equipment-majestic-seal": {
    "2": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Equip/Item_Equip_Accessory_01/Pcc_Accessory_SealPendant_001.png",
    "3": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Equip/Item_Equip_Accessory_01/Pcc_Accessory_SealPendant_004.png",
    "4": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Equip/Item_Equip_Accessory_01/Pcc_Accessory_SealPendant_005.png",
    "5": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Equip/Item_Equip_Accessory_01/Pcc_Accessory_SealPendant_007.png"
  },
  // Normalizado a mano (nov 2026, pedido del dueño): el survey habia sacado una imagen
  // DISTINTA por grado (cada una de una clase distinta, pura coincidencia de que cuenta
  // cayo en la muestra) -- se veia inconsistente/feo mostrar 4 armas de clases distintas
  // en un mismo picker, cuando buscar por clase ya se hace arriba (selector de clase). Se
  // uso la MISMA imagen (arma del Guerrero/Warrior) para los 4 grados. URL verificada en
  // vivo contra file.mir4global.com (200 + imagen real), no es la que trajo el survey
  // original.
  "equipment-secondary-weapon": {
    "2": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Equip/Item_Equip_Pcw_01/PCW_SubWeapon_07.png",
    "3": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Equip/Item_Equip_Pcw_01/PCW_SubWeapon_07.png",
    "4": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Equip/Item_Equip_Pcw_01/PCW_SubWeapon_07.png",
    "5": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Equip/Item_Equip_Pcw_01/PCW_SubWeapon_07.png"
  },
  // Agregado a mano (nov 2026): el preset "equipment-weapon" es nuevo (arma principal,
  // pedido del dueño), el survey original nunca lo cubrio asi que no tenia ninguna imagen
  // (el picker mostraba un placeholder generico). URL verificada en vivo contra
  // file.mir4global.com (200 + imagen real, espada del Guerrero/Warrior) -- misma imagen
  // para los 4 grados, mismo criterio que equipment-secondary-weapon de arriba.
  "equipment-weapon": {
    "2": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Equip/Item_Equip_Pcw_01/PCW_Weapon_01.png",
    "3": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Equip/Item_Equip_Pcw_01/PCW_Weapon_01.png",
    "4": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Equip/Item_Equip_Pcw_01/PCW_Weapon_01.png",
    "5": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Equip/Item_Equip_Pcw_01/PCW_Weapon_01.png"
  },
  "speed-up-ticket": {
    "1": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Consume_01/Item_Acceleration.png",
    "2": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Consume_01/Item_Acceleration.png",
    "3": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Consume_01/Item_Acceleration.png",
    "4": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Consume_01/Item_Acceleration.png"
  },
  "quintessence-crystal": {
    "2": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_01/Item_Meterial_Secret_02.png",
    "3": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_01/Item_Meterial_Secret_02.png",
    "4": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_01/Item_Meterial_Secret_02.png"
  },
  "septaria": {
    "3": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Consume_05/Icon_Item_Septeria.png",
    "4": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Consume_09/ITEM_GREEN_SEPTERIA.png"
  },
  "ethereal-shard": {
    "2": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_01/Item_Meterial_MagicSquare_01.png",
    "3": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_01/Item_Meterial_MagicSquare_01.png",
    "4": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_01/Item_Meterial_MagicSquare_01.png"
  },
  "lunar-shard": {
    "2": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_01/Item_Meterial_MagicSquare_02.png",
    "3": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_01/Item_Meterial_MagicSquare_02.png",
    "4": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_01/Item_Meterial_MagicSquare_02.png"
  },
  "solar-shard": {
    "2": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_01/Item_Meterial_MagicSquare_03.png",
    "3": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_01/Item_Meterial_MagicSquare_03.png",
    "4": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_01/Item_Meterial_MagicSquare_03.png"
  },
  "boundless-shard": {
    "2": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_01/Item_Meterial_MagicSquare_04.png",
    "3": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_01/Item_Meterial_MagicSquare_04.png",
    "4": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_01/Item_Meterial_MagicSquare_04.png"
  },
  "hell-raid-ticket": {
    "fixed": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Consume_05/Icon_HellTicket.png"
  },
  "path-of-fiery-battle-ticket": {
    "fixed": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Consume_08/ITEM_Dungeon_Ticket_07.png"
  },
  "demon-summoning-scroll": {
    "fixed": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Meterial_02/ITEM_RELATION_TYPE_07.png"
  },
  "expedition-token": {
    "fixed": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Consume_03/Icon_ServerVisit_PK_Vister.png"
  },
  "raid-token": {
    "fixed": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Consume_03/Icon_ServerVisit_PK_NotVister.png"
  },
  "dragon-claw-summon-ticket": {
    "fixed": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Consume_05/Icon_DragonClaw_Gacha.png"
  },
  "dragon-eye-summon-ticket": {
    "fixed": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Consume_05/Icon_DragonEye_Gacha.png"
  },
  "dragon-heart-summon-ticket": {
    "fixed": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Consume_10/Item_DargonHeart_Gacha.png"
  },
  "dragon-horn-summon-ticket": {
    "fixed": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Consume_01/Item_Gacha_Weapon.png"
  },
  "dragon-leather-summon-ticket": {
    "fixed": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Consume_01/Item_Gacha_Accessory.png"
  },
  "dragon-material-summon-ticket": {
    "fixed": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Consume_02/Icon_DragonMaterial_Gacha.png"
  },
  "dragon-scale-summon-ticket": {
    "fixed": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Consume_01/Item_Gacha_Defense.png"
  },
  "dragon-sphere-summon-ticket": {
    "fixed": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Consume_06/Icon_DragonBead_Gacha.png"
  },
  "skill-tome-summon-ticket": {
    "fixed": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Consume_01/Item_Gacha_Skill.png"
  },
  "codex-gear-summon-ticket": {
    "fixed": "https://file.mir4global.com/xdraco-thumb/Content/UI/Atlas_N_Resource/Icon/Item/Consume_05/Icon_SpecterMaterial_Gacha.png"
  }
};
