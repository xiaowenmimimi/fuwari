import {
	AUTO_MODE,
	DARK_MODE,
	DEFAULT_THEME,
	FALLBACK_HUE,
	LIGHT_MODE,
} from "@constants/constants.ts";
import type { LIGHT_DARK_MODE, ThemeColorPreset } from "@/types/config";

/**
 * 色相面板模式：
 * - random：未保存色相，每次整页加载随机挑一个预设
 * - fixed：固定为某个色相（通常是预设）
 * - advanced：固定为滑块手动选的色相
 * 模式只影响设置面板的展示；颜色本身只由色相决定
 */
export type HueMode = "random" | "fixed" | "advanced";

/*
 * 存储约定（Layout.astro 的首屏内联脚本无法 import 本文件，那里有一份等价的读取逻辑，修改时需同步）：
 * - localStorage["hue"]：固定保存的色相；不存在即随机模式
 * - localStorage["hue-mode"]："fixed" | "advanced"
 * - sessionStorage["lastRandomHue"]：上一次随机到的色相，下次随机时避开
 * - <html data-random-hue>：随机模式下本次页面使用的色相
 */
const HUE_STORAGE_KEY = "hue";
const HUE_MODE_STORAGE_KEY = "hue-mode";
const LAST_RANDOM_HUE_STORAGE_KEY = "lastRandomHue";

/** 把任意数值归一化到 [0, 360) 的整数色相；非有限数返回 fallback */
export function normalizeHue(value: number, fallback = FALLBACK_HUE): number {
	if (!Number.isFinite(value)) return fallback;
	return ((Math.round(value) % 360) + 360) % 360;
}

/** 解析色相；空值或无法解析时返回 undefined */
function parseHue(raw: unknown): number | undefined {
	if (raw === null || raw === undefined || String(raw).trim() === "") {
		return undefined;
	}
	const value = Number(raw);
	return Number.isFinite(value) ? normalizeHue(value) : undefined;
}

let presetCache: { raw: string; presets: ThemeColorPreset[] } | undefined;

/** config.ts 中配置的主题色预设（色相已归一化，色相重复的只保留第一个） */
export function getThemePresets(): ThemeColorPreset[] {
	const raw =
		document.getElementById("config-carrier")?.dataset.themePresets ?? "";
	if (presetCache?.raw === raw) {
		return presetCache.presets;
	}

	const presets: ThemeColorPreset[] = [];
	try {
		const parsed: unknown = JSON.parse(raw);
		for (const item of Array.isArray(parsed) ? parsed : []) {
			const hue = parseHue(item?.hue);
			if (hue === undefined || presets.some((preset) => preset.hue === hue)) {
				continue;
			}
			const name = typeof item?.name === "string" ? item.name.trim() : "";
			presets.push({
				name: name || `Hue ${hue}`,
				hue,
				accentHue: parseHue(item?.accentHue),
			});
		}
	} catch {
		// 配置缺失或格式错误时按没有预设处理
	}
	presetCache = { raw, presets };
	return presets;
}

function findPreset(hue: number): ThemeColorPreset | undefined {
	const normalizedHue = normalizeHue(hue);
	return getThemePresets().find((item) => item.hue === normalizedHue);
}

export function getThemePresetName(hue: number): string {
	return findPreset(hue)?.name ?? `Hue ${normalizeHue(hue)}`;
}

/** 站点默认色相：config.ts 中第一个预设 */
export function getDefaultHue(): number {
	return getThemePresets()[0]?.hue ?? FALLBACK_HUE;
}

/** 从预设中随机挑一个色相，尽量避开 exclude */
export function pickRandomHue(exclude?: number): number {
	const candidates = getThemePresets().map((preset) => preset.hue);
	const others = candidates.filter((candidate) => candidate !== exclude);
	const pool = others.length > 0 ? others : candidates;
	return pool[Math.floor(Math.random() * pool.length)] ?? getDefaultHue();
}

/**
 * 把主色相写入页面，并同步撞色辅色相：
 * 色相命中配置了 accentHue 的预设时写入 --hue-tertiary，否则移除，回退到样式表中的“主色相 +35°”
 */
export function applyHueToDocument(hue: number): void {
	const root = document.documentElement;
	const normalizedHue = normalizeHue(hue);
	root.style.setProperty("--hue", String(normalizedHue));
	const accentHue = findPreset(normalizedHue)?.accentHue;
	if (accentHue === undefined) {
		root.style.removeProperty("--hue-tertiary");
	} else {
		root.style.setProperty("--hue-tertiary", String(accentHue));
	}
}

function emitHueChange(hue: number): void {
	document.dispatchEvent(
		new CustomEvent("theme-hue-change", { detail: { hue } }),
	);
}

/** 用户固定保存的色相；未保存或存储值无效时返回 undefined */
function getStoredHue(): number | undefined {
	return parseHue(localStorage.getItem(HUE_STORAGE_KEY));
}

export function getHueMode(): HueMode {
	if (getStoredHue() === undefined) return "random";
	return localStorage.getItem(HUE_MODE_STORAGE_KEY) === "advanced"
		? "advanced"
		: "fixed";
}

/** 当前生效的色相：已保存的色相 > 本次随机到的色相 > 默认色相 */
export function getHue(): number {
	return (
		getStoredHue() ??
		parseHue(document.documentElement.dataset.randomHue) ??
		getDefaultHue()
	);
}

/** 持久保存色相与面板模式，并应用到页面 */
export function setHue(
	hue: number,
	mode: Exclude<HueMode, "random"> = "fixed",
): void {
	const normalizedHue = normalizeHue(hue);
	localStorage.setItem(HUE_STORAGE_KEY, String(normalizedHue));
	localStorage.setItem(HUE_MODE_STORAGE_KEY, mode);
	applyHueToDocument(normalizedHue);
	emitHueChange(normalizedHue);
}

/** 清除保存的色相回到随机模式，并在本次页面内临时使用给定色相（不持久化） */
export function applyTransientHue(hue: number): void {
	const normalizedHue = normalizeHue(hue);
	localStorage.removeItem(HUE_STORAGE_KEY);
	localStorage.removeItem(HUE_MODE_STORAGE_KEY);
	document.documentElement.dataset.randomHue = String(normalizedHue);
	sessionStorage.setItem(LAST_RANDOM_HUE_STORAGE_KEY, String(normalizedHue));
	applyHueToDocument(normalizedHue);
	emitHueChange(normalizedHue);
}

export function applyThemeToDocument(theme: LIGHT_DARK_MODE) {
	switch (theme) {
		case LIGHT_MODE:
			document.documentElement.classList.remove("dark");
			break;
		case DARK_MODE:
			document.documentElement.classList.add("dark");
			break;
		case AUTO_MODE:
			if (window.matchMedia("(prefers-color-scheme: dark)").matches) {
				document.documentElement.classList.add("dark");
			} else {
				document.documentElement.classList.remove("dark");
			}
			break;
	}
}

export function setTheme(theme: LIGHT_DARK_MODE): void {
	localStorage.setItem("theme", theme);
	applyThemeToDocument(theme);
}

export function getStoredTheme(): LIGHT_DARK_MODE {
	return (localStorage.getItem("theme") as LIGHT_DARK_MODE) || DEFAULT_THEME;
}
