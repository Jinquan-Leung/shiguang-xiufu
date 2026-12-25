// 本機進度儲存：只存進度與音效偏好，不收集姓名、帳號或位置。
import { createInitialState, normalizeState } from "./logic.js";

export const STORAGE_KEY = "shiguang-xiufu-v1";
let memoryFallback = null;
let storageUsable = null;

function canUseStorage() {
  if (storageUsable !== null) return storageUsable;
  try {
    const probe = "__shiguang_probe__";
    window.localStorage.setItem(probe, "1");
    window.localStorage.removeItem(probe);
    storageUsable = true;
  } catch {
    storageUsable = false;
  }
  return storageUsable;
}

export function loadState() {
  if (!canUseStorage()) return normalizeState(memoryFallback || createInitialState());
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return normalizeState(createInitialState());
    return normalizeState(JSON.parse(raw));
  } catch {
    return normalizeState(createInitialState());
  }
}

export function saveState(state) {
  const clean = normalizeState(state);
  memoryFallback = clean;
  if (!canUseStorage()) return clean;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(clean));
  } catch {
    // 私隱模式或空間不足時，改用本次分頁的記憶備份。
  }
  return clean;
}

export function clearState() {
  memoryFallback = normalizeState(createInitialState());
  if (canUseStorage()) {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // 忽略，交回初始狀態。
    }
  }
  return memoryFallback;
}
