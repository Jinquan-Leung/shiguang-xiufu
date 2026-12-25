// 純邏輯：不接觸 DOM、Storage 或網絡，方便測試與日後移植。
import {
  ERAS,
  TOTAL_ERAS,
  TOTAL_QUESTIONS,
  getEra,
} from "./content.js";

export const STATE_VERSION = 1;
// v1.0.1 之前的四塊位置 ID；只用來把「已完成」的舊拼圖進度升級為新版六塊。
const LEGACY_PLACE_SLOTS = {
  han: ["tl", "tr", "bl", "br"],
  song: ["huo", "zi", "yin", "shua"],
  ming: ["tl", "tr", "bl", "br"],
};

export function createInitialState() {
  return {
    version: STATE_VERSION,
    stations: {},
    settings: { sound: true },
  };
}

function defaultStation() {
  return { answers: {}, slots: {}, completed: false, completedAt: null };
}

/** 讀取存檔時做白名單驗證；任何損壞或未知資料都會被安全忽略。 */
export function normalizeState(raw) {
  const clean = createInitialState();
  if (!raw || typeof raw !== "object") return clean;
  clean.settings.sound = raw.settings?.sound !== false;

  for (const era of ERAS) {
    const source = raw.stations?.[era.id];
    const station = defaultStation();
    if (source && typeof source === "object") {
      const validQuestionIds = new Set(era.questions.map((q) => q.id));
      if (source.answers && typeof source.answers === "object") {
        for (const [questionId, value] of Object.entries(source.answers)) {
          if (value === true && validQuestionIds.has(questionId)) {
            station.answers[questionId] = true;
          }
        }
      }
      if (source.slots && typeof source.slots === "object") {
        for (const [slotId, partId] of Object.entries(source.slots)) {
          if (typeof partId !== "string") continue;
          if (isValidPlacement(era, station, slotId, partId)) {
            station.slots[slotId] = partId;
          }
        }
      }
      // 舊版拼圖只有四塊；已完成的可延續為新版六塊已完成，未完成的部分則重新開始。
      const legacy = LEGACY_PLACE_SLOTS[era.id];
      const legacyEntries = source.slots && typeof source.slots === "object" ? Object.keys(source.slots) : [];
      if (
        legacy &&
        source.completed === true &&
        legacyEntries.length === legacy.length &&
        legacy.every((id) => source.slots[id] === id) &&
        !isRepairFilled(era, station.slots)
      ) {
        for (const part of era.repair.parts) station.slots[part.id] = part.id;
      }
      if (isRepairFilled(era, station.slots)) {
        station.completed = true;
        station.completedAt =
          typeof source.completedAt === "number" && source.completedAt > 0
            ? source.completedAt
            : null;
      }
    }
    clean.stations[era.id] = station;
  }
  return clean;
}

function isValidPlacement(era, station, slotId, partId) {
  return canPlacePart(era, station, slotId, partId).ok;
}

function isRepairFilled(era, slots) {
  return Object.keys(slots).length === era.repair.zones.length;
}

export function stationOf(state, eraId) {
  return state.stations?.[eraId] || defaultStation();
}

export function ensureStation(state, eraId) {
  if (!state.stations) state.stations = {};
  if (!state.stations[eraId]) state.stations[eraId] = defaultStation();
  return state.stations[eraId];
}

export function isEraUnlocked(state, eraId) {
  const index = ERAS.findIndex((era) => era.id === eraId);
  if (index < 0) return false;
  if (index === 0) return true;
  return ERAS.slice(0, index).every(
    (era) => stationOf(state, era.id).completed === true,
  );
}

export function completedCount(state) {
  return ERAS.filter((era) => stationOf(state, era.id).completed).length;
}

export function answeredCountInEra(state, eraId) {
  const era = getEra(eraId);
  if (!era) return 0;
  const answers = stationOf(state, eraId).answers || {};
  return era.questions.filter((q) => answers[q.id] === true).length;
}

export function answeredCount(state) {
  return ERAS.reduce((sum, era) => sum + answeredCountInEra(state, era.id), 0);
}

export function isQuizComplete(state, eraId) {
  const era = getEra(eraId);
  if (!era) return false;
  return answeredCountInEra(state, eraId) === era.questions.length;
}

export function nextQuestionIndex(state, eraId) {
  const era = getEra(eraId);
  if (!era) return null;
  const answers = stationOf(state, eraId).answers || {};
  const index = era.questions.findIndex((q) => answers[q.id] !== true);
  return index === -1 ? null : index;
}

export function recordCorrectAnswer(state, eraId, questionId) {
  const era = getEra(eraId);
  if (!era || !era.questions.some((q) => q.id === questionId)) return false;
  const station = ensureStation(state, eraId);
  station.answers[questionId] = true;
  return true;
}

/** 修復小遊戲的放置規則。paint 與 place 都要按證據配對：每塊碎片只屬於一個目標位置。 */
export function canPlacePart(era, station, slotId, partId) {
  if (!era || !era.repair || !station) return { ok: false, reason: "invalid" };
  if (station.completed) return { ok: false, reason: "completed" };
  if (!era.repair.zones.includes(slotId)) return { ok: false, reason: "invalid" };
  const part = era.repair.parts.find((p) => p.id === partId);
  if (!part) return { ok: false, reason: "invalid" };
  if (Object.prototype.hasOwnProperty.call(station.slots, slotId)) {
    return { ok: false, reason: "filled" };
  }
  if (Object.values(station.slots).includes(partId)) {
    return { ok: false, reason: "used" };
  }
  if (part.target !== slotId) {
    return { ok: false, reason: "wrong-slot" };
  }
  return { ok: true, reason: null };
}

export function placePart(state, eraId, slotId, partId, now = Date.now()) {
  const era = getEra(eraId);
  if (!era) return { ok: false, reason: "invalid" };
  const station = ensureStation(state, eraId);
  const check = canPlacePart(era, station, slotId, partId);
  if (!check.ok) return check;
  station.slots[slotId] = partId;
  const wasCompleted = station.completed === true;
  const completed = isRepairFilled(era, station.slots);
  if (completed) {
    station.completed = true;
    if (!wasCompleted) station.completedAt = now;
  }
  return { ok: true, completed, station };
}

export function placedCountInEra(state, eraId) {
  return Object.keys(stationOf(state, eraId).slots || {}).length;
}

export function getCompletionPercent(state, eraId) {
  const era = getEra(eraId);
  if (!era) return 0;
  if (stationOf(state, eraId).completed) return 100;
  const total = era.questions.length + era.repair.zones.length + 1;
  const answered = answeredCountInEra(state, eraId);
  const placed = placedCountInEra(state, eraId);
  return Math.round(((answered + placed) / total) * 100);
}

export function nextIncompleteEra(state) {
  return ERAS.find((era) => !stationOf(state, era.id).completed) || null;
}

/** 該時代按目前進度應顯示的下一頁。completed -> codex；未答完 -> quiz；已答完 -> repair。 */
export function nextActionForEra(state, eraId) {
  const era = getEra(eraId);
  if (!era) return null;
  if (!isEraUnlocked(state, eraId)) return null;
  const station = stationOf(state, eraId);
  if (station.completed) return "codex";
  if (!isQuizComplete(state, eraId)) return "quiz";
  return "repair";
}

export function nextAction(state) {
  const era = nextIncompleteEra(state);
  if (!era) return { kind: "all-done", eraId: null };
  return { kind: nextActionForEra(state, era.id), eraId: era.id };
}

export function recentlyCompleted(state) {
  return ERAS.filter((era) => stationOf(state, era.id).completed).sort(
    (a, b) =>
      (stationOf(state, b.id).completedAt || 0) -
      (stationOf(state, a.id).completedAt || 0),
  )[0] || null;
}

export function progressSummary(state) {
  const completed = completedCount(state);
  const correct = answeredCount(state);
  const next = nextAction(state);
  return {
    completed,
    totalEras: TOTAL_ERAS,
    correct,
    totalQuestions: TOTAL_QUESTIONS,
    next,
    allDone: completed === TOTAL_ERAS,
  };
}

export { ERAS, TOTAL_ERAS, TOTAL_QUESTIONS, getEra };
