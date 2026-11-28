// Prueba exploratoria: NO se usa en el watcher real todavia.
// Busca items duplicados (mismo nombre, itemID distinto en un solo digito) dentro
// del inventario de un personaje -- esa duplicacion coincide con lo que dice la wiki
// de MIR4: "Bound and unbound items have their own stacks". Todavia no sabemos cual
// de los dos itemID es el tradeable y cual el bound, asi que este script imprime
// ambos lado a lado para compararlos a mano contra lo que se ve en xdraco.com/el juego.
//
// Uso: npx tsx scripts/inspect-tradeable.ts <transportID> [seq]
//   transportID: el mismo que usa el watcher (viene de nft/lists -> transportID)
//   seq (opcional): si lo pasas, imprime tambien el link a xdraco.com/nft/trade/<seq>

const API_HEADERS = {
  Referer: "https://www.xdraco.com/",
  Accept: "application/json, text/plain, */*",
  "User-Agent":
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
};

interface InventoryItem {
  itemUID: string;
  itemID: string;
  stack: number;
  itemName: string;
  grade: string;
}

interface InventoryResponse {
  code: number;
  data: InventoryItem[];
}

function bindDigit(itemID: string): string {
  // Posicion observada donde alterna 1/2 entre pares "mismo item, itemID distinto".
  return itemID[3] ?? "?";
}

async function main() {
  const transportID = process.argv[2];
  const seq = process.argv[3];

  if (!transportID) {
    console.error("Uso: npx tsx scripts/inspect-tradeable.ts <transportID> [seq]");
    process.exit(1);
  }

  if (seq) {
    console.log(`Personaje en xdraco: https://www.xdraco.com/nft/trade/${seq}`);
    console.log("(abrilo en el navegador y compara los items que tengan la balanza blanca = tradeable)\n");
  }

  const url = `https://webapi.mir4global.com/nft/character/inven?transportID=${transportID}&languageCode=en`;
  const res = await fetch(url, { headers: API_HEADERS });
  const json = (await res.json()) as InventoryResponse;

  if (json.code !== 200) {
    console.error("Error de API, code:", json.code);
    process.exit(1);
  }

  const byName = new Map<string, InventoryItem[]>();
  for (const item of json.data) {
    const list = byName.get(item.itemName) ?? [];
    list.push(item);
    byName.set(item.itemName, list);
  }

  const pairs = [...byName.entries()].filter(([, items]) => {
    const digits = new Set(items.map((i) => bindDigit(i.itemID)));
    return items.length >= 2 && digits.size >= 2;
  });

  console.log(`Total items en inventario: ${json.data.length}`);
  console.log(`Nombres con posible par tradeable/bound (digito distinto): ${pairs.length}\n`);

  console.log("nombre | itemID (digito 4) | stack");
  console.log("-".repeat(70));
  for (const [name, items] of pairs) {
    for (const item of items.sort((a, b) => bindDigit(a.itemID).localeCompare(bindDigit(b.itemID)))) {
      console.log(`${name} | ${item.itemID} (${bindDigit(item.itemID)}) | stack=${item.stack}`);
    }
    console.log();
  }

  console.log(
    "Anota (mirando xdraco.com o el juego) si el digito '1' o el '2' es el que aparece como tradeable, y me avisas.",
  );
}

main().catch((err) => {
  console.error("Error:", err);
  process.exit(1);
});
