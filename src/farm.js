const { goals } = require("mineflayer-pathfinder");

const CROPS = {
  wheat: { age: 7, seed: "wheat_seeds" },
  carrots: { age: 7, seed: "carrot" },
  potatoes: { age: 7, seed: "potato" },
  beetroots: { age: 3, seed: "beetroot_seeds" }
};
const SEEDS = Object.values(CROPS).map(c => c.seed);
const PRODUCE = ["wheat", "beetroot", "carrot", "potato", "sugar_cane", "cod", "salmon", "tropical_fish",
  "wheat_seeds", "beetroot_seeds"];
const KEEP_FOOD = { cod: 8, salmon: 8 }; // zapas na jedzenie

const near = (bot, pos, range) => bot.pathfinder.goto(new goals.GoalNear(pos.x, pos.y, pos.z, range));
const find = (bot, matching) => bot.findBlock({ matching, maxDistance: 24, useExtraInfo: true });

// findBlocks po id jest dużo tańsze niż funkcja sprawdzająca każdy blok
function nearestMatching(bot, names, test, maxDistance = 20) {
  const ids = names.map(n => bot.registry.blocksByName[n]?.id).filter(id => id !== undefined);
  for (const pos of bot.findBlocks({ matching: ids, maxDistance, count: 48 })) {
    const block = bot.blockAt(pos);
    if (block && test(block)) return block;
  }
  return null;
}

async function plant(bot, soil, seedName) {
  const seed = bot.inventory.items().find(i => seedName ? i.name === seedName : SEEDS.includes(i.name));
  if (!seed) return false;
  await bot.equip(seed, "hand");
  await bot.placeBlock(soil, soil.position.offset(0, 1, 0).minus(soil.position));
  return true;
}

// Pełny ekwipunek: odkłada plony do skrzyni, zostawia nasiona i trochę jedzenia
async function deposit(bot) {
  const block = find(bot, b => b.name === "chest");
  if (!block) return false;
  await near(bot, block.position, 2);
  const chest = await bot.openContainer(block);
  const kept = new Set();
  const foodLeft = { ...KEEP_FOOD };
  try {
    for (const item of bot.inventory.items()) {
      if (!PRODUCE.includes(item.name)) continue;
      let count = item.count;
      if (SEEDS.includes(item.name) && !kept.has(item.name)) { kept.add(item.name); continue; }
      if (foodLeft[item.name] > 0) {
        const keep = Math.min(foodLeft[item.name], count);
        foodLeft[item.name] -= keep;
        count -= keep;
      }
      if (count > 0) await chest.deposit(item.type, null, count);
    }
  } finally {
    chest.close();
  }
  return true;
}

// Jedna czynność na wywołanie. Zwraca true, jeśli coś zrobiła.
async function farmStep(bot) {
  if (bot.inventory.emptySlotCount() < 2 && await deposit(bot)) return true;

  const ripe = nearestMatching(bot, Object.keys(CROPS),
    b => Number(b.getProperties().age) === CROPS[b.name].age);
  if (ripe) {
    const { seed } = CROPS[ripe.name];
    await near(bot, ripe.position, 1);
    await bot.dig(ripe);
    await near(bot, ripe.position, 0); // zbiera drop
    await bot.waitForTicks(10);
    const soil = bot.blockAt(ripe.position.offset(0, -1, 0));
    if (soil?.name === "farmland") await plant(bot, soil, seed);
    return true;
  }

  // Trzcina: ścina od drugiego bloku, dolny zostaje i odrasta
  const below = (b, n) => bot.blockAt(b.position.offset(0, -n, 0))?.name;
  const cane = nearestMatching(bot, ["sugar_cane"],
    b => below(b, 1) === "sugar_cane" && below(b, 2) !== "sugar_cane");
  if (cane) {
    await near(bot, cane.position, 2);
    await bot.dig(cane);
    await near(bot, cane.position, 1);
    await bot.waitForTicks(10);
    return true;
  }

  if (bot.inventory.items().some(i => SEEDS.includes(i.name))) {
    const empty = nearestMatching(bot, ["farmland"],
      b => bot.blockAt(b.position.offset(0, 1, 0))?.name === "air");
    if (empty) {
      await near(bot, empty.position, 2);
      await plant(bot, empty);
      return true;
    }
  }
  return false;
}

module.exports = { farmStep, deposit };
