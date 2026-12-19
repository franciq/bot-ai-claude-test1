const { pathfinder, Movements, goals } = require("mineflayer-pathfinder");
const { farmStep } = require("./farm");
const { fishStep } = require("./fish");
const { eatIfHungry, hasFood, HUNGRY_AT } = require("./survival");

const rand = (a, b) => a + Math.random() * (b - a);

function startBehavior(bot, { radius = 12 } = {}) {
  const moves = new Movements(bot);
  moves.canDig = false;          // nie niszczy bloków
  moves.allowParkour = false;    // skoki niszczą grządki
  moves.allowSprinting = false;
  moves.allow1by1towers = false; // nie stawia wież
  moves.scafoldingBlocks = [];   // nie buduje mostów
  bot.pathfinder.setMovements(moves);
  bot.pathfinder.thinkTimeout = 3000; // mniej CPU przy trudnych ścieżkach

  const home = bot.entity.position.clone();
  let mode = "wander"; // wander | follow | stay | farm | fish
  let timer = null;
  let alive = true;
  let spot = null;
  const state = { casting: false };

  const nearestPlayer = () =>
    bot.nearestEntity(e => e.type === "player" && e.position.distanceTo(bot.entity.position) < 8);
  const reel = () => { if (state.casting) bot.activateItem(); };

  // Głodny bot przerywa łowienie, żeby zjeść
  const hungerWatch = setInterval(() => {
    if (state.casting && bot.food <= HUNGRY_AT && hasFood(bot)) bot.activateItem();
  }, 5000);

  const next = ms => { if (alive) timer = setTimeout(tick, ms); };

  async function tick() {
    if (!alive) return;
    try { await eatIfHungry(bot, msg => bot.chat(msg)); } catch {}
    if (!alive) return;

    if (mode === "fish") {
      try { await fishStep(bot, spot, () => alive && mode === "fish", state); }
      catch (err) {
        console.log("[fish]", err.message);
        if (mode === "fish" && !/cancel/i.test(err.message)) { mode = "stay"; bot.chat(`Nie łowię: ${err.message}`); }
      }
      return next(rand(800, 2000));
    }
    if (mode === "farm") {
      let worked = false;
      try { worked = await farmStep(bot); }
      catch (err) { console.log("[farm]", err.message); }
      // brak pracy: rzadziej szukamy, bo szukanie bloków kosztuje CPU
      return next(worked ? rand(400, 1200) : rand(5000, 9000));
    }
    if (mode !== "follow" && !bot.pathfinder.isMoving()) {
      const player = nearestPlayer();
      const r = Math.random();
      if (player && r < 0.4) {
        bot.lookAt(player.position.offset(0, 1.6, 0));
      } else if (mode === "wander" && r < 0.75) {
        const x = home.x + rand(-radius, radius);
        const z = home.z + rand(-radius, radius);
        bot.pathfinder.setGoal(new goals.GoalNearXZ(x, z, 1));
      } else if (r < 0.9) {
        bot.look(rand(-Math.PI, Math.PI), rand(-0.4, 0.4));
      } else {
        bot.swingArm();
      }
    }
    next(rand(2000, 7000));
  }
  tick();

  return {
    follow(username) {
      const target = bot.players[username]?.entity;
      if (!target) return false;
      reel();
      mode = "follow";
      bot.pathfinder.setGoal(new goals.GoalFollow(target, 2), true);
      return true;
    },
    fish() { mode = "fish"; spot = bot.entity.position.clone(); bot.pathfinder.setGoal(null); },
    farm() { reel(); mode = "farm"; bot.pathfinder.setGoal(null); },
    isBusy: () => mode === "farm" || mode === "fish",
    stay() { reel(); mode = "stay"; bot.pathfinder.setGoal(null); },
    wander() { reel(); mode = "wander"; bot.pathfinder.setGoal(null); },
    stop() { alive = false; clearTimeout(timer); clearInterval(hungerWatch); }
  };
}

module.exports = { pathfinder, startBehavior };
