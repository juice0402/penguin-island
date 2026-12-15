// Game Center の 実績と ランキングの 表（12/15・App Store の アプリだけ）
// id は docs/kobo/gamecenter.json と 同じ。一度 App Store に 出したら 変えない・消して 使いまわさない
// ok(G, X)：とれているか。X は game/gamecenter.js が 数える { stage 島の段階・crew なかまの数・wear きせかえの数 }
// どれも ふえるだけの 数で 見る（あとで 開いた ときも 同じ 答え＝送りなおしが できる）
import { RECIPES } from './recipes.js';
import { BUILDINGS } from './buildings.js';

const MEISHO = Object.keys(BUILDINGS).filter(t => BUILDINGS[t].meisho);
const built = (G, t) => G.unlock.has('b_' + t) || G.blds.some(b => b.type === t && !b.site);

export const GC_ACH = [
  { id: 'petapeta_friend', ok: (G, X) => X.crew >= 1 },
  { id: 'petapeta_lv5', ok: G => G.lv >= 5 },
  { id: 'petapeta_crew5', ok: (G, X) => X.crew >= 5 },
  { id: 'petapeta_village', ok: (G, X) => X.stage >= 2 },
  { id: 'petapeta_wear30', ok: (G, X) => X.wear >= 30 },
  { id: 'petapeta_lv10', ok: G => G.lv >= 10 },
  { id: 'petapeta_crew10', ok: (G, X) => X.crew >= 10 },
  { id: 'petapeta_dishes', ok: G => RECIPES.every(r => G.unlock.has(r.id)) },
  { id: 'petapeta_wear100', ok: (G, X) => X.wear >= 100 },
  { id: 'petapeta_harbor', ok: (G, X) => X.stage >= 3 },
  { id: 'petapeta_town', ok: (G, X) => X.stage >= 4 },
  { id: 'petapeta_onsen', ok: (G, X) => X.stage >= 5 },
  { id: 'petapeta_contest', ok: G => G.unlock.has('r_trophy') },
  { id: 'petapeta_matsuri', ok: (G, X) => X.stage >= 6 },
  { id: 'petapeta_meisho', ok: G => MEISHO.length > 0 && MEISHO.every(t => built(G, t)) },
];

// ランキング：島の にぎわい（にぎわいの 合計・大きいほど よい）
export const GC_BOARD = { id: 'petapeta_best', score: G => Math.max(0, Math.floor(G.nigi || 0)) };
