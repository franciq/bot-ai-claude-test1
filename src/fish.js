const { goals } = require("mineflayer-pathfinder");
const { deposit } = require("./farm");

// state.casting jest true tylko, gdy żyłka jest naprawdę zarzucona
async function fishStep(bot, spot, active, state) {
  if (bot.inventory.emptySlotCount() < 2) {
    await deposit(bot);
    await bot.pathfinder.goto(new goals.GoalBlock(Math.floor(spot.x), Math.floor(spot.y), Math.floor(spot.z)));
    if (bot.inventory.emptySlotCount() < 1) throw new Error("pełny ekwipunek, brak miejsca w skrzyni");
  }
  const rod = bot.inventory.items().find(i => i.name === "fishing_rod");
  if (!rod) throw new Error("brak wędki");
  const water = bot.findBlock({
    matching: b => b.name === "water" && b.position &&
      b.position.distanceTo(bot.entity.position) >= 3 &&
      bot.blockAt(b.position.offset(0, 1, 0))?.name === "air",
    maxDistance: 7, useExtraInfo: true
  });
  if (!water) throw new Error("nie widzę wody w pobliżu");
  await bot.equip(rod, "hand");
  await bot.lookAt(water.position.offset(0.5, 1, 0.5), true);
  if (!active()) return;
  const timeout = setTimeout(() => bot.activateItem(), 60000); // zaciętą żyłkę zwija
  state.casting = true;
  try { await bot.fish(); }
  finally { state.casting = false; clearTimeout(timeout); }
}

module.exports = { fishStep };
