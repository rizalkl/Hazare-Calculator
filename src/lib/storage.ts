import type { ActiveGame, ArchivedGame } from '../types';
import { createDefaultGame } from './hazare';

const ACTIVE_GAME_KEY = 'hazare_active_game_v2';
const HISTORY_KEY = 'hazare_game_history_v2';
const SOUND_KEY = 'hazare_sound_enabled_v2';

export function loadActiveGame(): ActiveGame {
  try {
    const raw = window.localStorage.getItem(ACTIVE_GAME_KEY);
    if (!raw) return createDefaultGame();
    const parsed = JSON.parse(raw) as ActiveGame;
    if (!parsed || !Array.isArray(parsed.players) || parsed.players.length < 2) {
      return createDefaultGame();
    }
    return parsed;
  } catch {
    return createDefaultGame();
  }
}

export function saveActiveGame(game: ActiveGame): void {
  try {
    window.localStorage.setItem(ACTIVE_GAME_KEY, JSON.stringify(game));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function loadHistory(): ArchivedGame[] {
  try {
    const raw = window.localStorage.getItem(HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as ArchivedGame[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveHistory(history: ArchivedGame[]): void {
  try {
    window.localStorage.setItem(HISTORY_KEY, JSON.stringify(history.slice(0, 50)));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function loadSoundPref(): boolean {
  try {
    const raw = window.localStorage.getItem(SOUND_KEY);
    return raw === null ? true : raw === 'true';
  } catch {
    return true;
  }
}

export function saveSoundPref(enabled: boolean): void {
  try {
    window.localStorage.setItem(SOUND_KEY, String(enabled));
  } catch {
    // Ignore
  }
}
