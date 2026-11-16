<script lang="ts">
import I18nKey from "@i18n/i18nKey";
import { i18n } from "@i18n/translation";
import Icon from "@iconify/svelte";
import {
	applyTransientHue,
	getDefaultHue,
	getHue,
	getHueMode,
	getThemePresets,
	type HueMode,
	normalizeHue,
	pickRandomHue,
	setHue,
} from "@utils/setting-utils";

const advancedStep = 5;
// 滑块上限取 360 - step：360° 与 0° 是同一颜色，归一化后会让滑块跳回起点
const advancedMax = 360 - advancedStep;

const presets = getThemePresets();
const themeColorLabel = i18n(I18nKey.themeColor);

// 面板只持有界面状态；色相与模式的读写、持久化都在 setting-utils 中
let hue = getHue();
let mode: HueMode = getHueMode();

$: canReset = mode !== "random";

/** 固定保存色相 */
function persistHue(nextMode: Exclude<HueMode, "random">, nextHue: number) {
	mode = nextMode;
	hue = normalizeHue(nextHue);
	setHue(hue, nextMode);
}

/** 回到随机模式，本次页面内临时使用给定色相 */
function useTransientHue(nextHue: number) {
	mode = "random";
	hue = normalizeHue(nextHue);
	applyTransientHue(hue);
}

function updateAdvancedHue(event: Event) {
	const input = event.currentTarget as HTMLInputElement;
	persistHue("advanced", Number(input.value));
}
</script>

<div
	id="display-setting"
	class="float-panel nav-float-glass nav-float-glass--theme float-panel-closed absolute right-4 px-4 py-4 transition-all"
>
	<div class="theme-panel-head">
		<div class="theme-panel-title">{themeColorLabel}</div>
		<div class="theme-panel-actions">
			<div class="hue-badge">Hue {hue}</div>
			<!-- 重置：清除保存的色相，回到随机模式并临时显示站点默认色相（config.ts 第一个预设） -->
			<button
				aria-label={i18n(I18nKey.themeColorReset)}
				title={i18n(I18nKey.themeColorReset)}
				class="reset-button"
				class:is-hidden={!canReset}
				on:click={() => useTransientHue(getDefaultHue())}
				type="button"
			>
				<Icon icon="fa6-solid:arrow-rotate-left" class="text-[0.75rem]" />
			</button>
		</div>
	</div>

	<div class="mode-tabs" role="group" aria-label={themeColorLabel}>
		<button
			type="button"
			class:active={mode === "random"}
			aria-pressed={mode === "random"}
			on:click={() => useTransientHue(pickRandomHue(hue))}
		>
			{i18n(I18nKey.themeColorRandom)}
		</button>
		<button
			type="button"
			class:active={mode === "fixed"}
			aria-pressed={mode === "fixed"}
			on:click={() => persistHue("fixed", hue)}
		>
			{i18n(I18nKey.themeColorFixed)}
		</button>
		<button
			type="button"
			class:active={mode === "advanced"}
			aria-pressed={mode === "advanced"}
			on:click={() => persistHue("advanced", hue)}
		>
			{i18n(I18nKey.themeColorAdvanced)}
		</button>
	</div>

	<div class="theme-palette">
		{#each presets as preset (preset.hue)}
			<button
				type="button"
				class="theme-preset tone"
				class:active={preset.hue === hue}
				aria-pressed={preset.hue === hue}
				style={`--tone-hue: ${preset.hue}`}
				on:click={() => persistHue("fixed", preset.hue)}
				aria-label={`${preset.name} Hue ${preset.hue}`}
			>
				<span>{preset.name}</span>
				<small>Hue {preset.hue}</small>
			</button>
		{/each}
	</div>

	{#if mode === "advanced"}
		<div class="advanced-panel">
			<div class="advanced-control tone" style={`--tone-hue: ${hue}`}>
				<button
					aria-label={`Hue -${advancedStep}`}
					class="advanced-step-button"
					on:click={() => persistHue("advanced", hue - advancedStep)}
					type="button"
				>
					-{advancedStep}
				</button>
				<div class="advanced-readout">
					<span>Hue</span>
					<strong>{hue}</strong>
				</div>
				<button
					aria-label={`Hue +${advancedStep}`}
					class="advanced-step-button"
					on:click={() => persistHue("advanced", hue + advancedStep)}
					type="button"
				>
					+{advancedStep}
				</button>
			</div>
			<div class="slider-shell">
				<input
					aria-label={themeColorLabel}
					type="range"
					min="0"
					max={advancedMax}
					value={hue}
					class="slider"
					step={advancedStep}
					on:input={updateAdvancedHue}
				/>
			</div>
		</div>
	{/if}
</div>


<style>
	/*
	 * 面板内的局部变量：玻璃面板上的半透明填充/描边没有对应的全局 token，
	 * 亮暗差异统一收在这里，下面的规则不再各写一份 .dark 分支。
	 * 文字颜色直接使用 variables.styl 中的全局 token。
	 */
	#display-setting {
		--panel-fill: rgba(255, 255, 255, 0.58);
		--panel-stroke: rgba(255, 255, 255, 0.7);
		/* 主色浅底的混入比例 */
		--primary-tint: 9%;
		/* 色块角落光晕的强度系数 */
		--glow-strength: 1;
		width: min(21rem, calc(100vw - 2rem));
		overflow: hidden;
	}

	:global(.dark) #display-setting {
		--panel-fill: rgba(255, 255, 255, 0.05);
		--panel-stroke: rgba(255, 255, 255, 0.08);
		--primary-tint: 12%;
		--glow-strength: 0.82;
	}

	/* 由 --tone-hue 派生的展示色；色度曲线与 variables.styl 的 --chroma 一致 */
	.tone {
		--tone-chroma: calc(0.09 + 0.02 * cos((var(--tone-hue) - 340) * 1deg));
		--tone-color: oklch(0.66 calc(var(--tone-chroma) * 1.3) var(--tone-hue));
		--tone-glow: 42%;
		background:
			radial-gradient(
				circle at 100% 0,
				color-mix(in srgb, var(--tone-color) calc(var(--tone-glow) * var(--glow-strength)), transparent),
				transparent 66%
			),
			var(--panel-fill);
		border: 1px solid color-mix(in srgb, var(--tone-color) 18%, var(--panel-stroke));
	}

	.theme-panel-head,
	.theme-panel-actions {
		display: flex;
		align-items: center;
	}

	.theme-panel-head {
		justify-content: space-between;
		gap: 0.75rem;
		margin-bottom: 0.75rem;
	}

	.theme-panel-actions {
		gap: 0.4rem;
	}

	.theme-panel-title {
		min-width: 0;
		flex: 1;
		color: var(--text-strong);
		font-size: 1rem;
		font-weight: 800;
		line-height: 1.2;
	}

	.hue-badge,
	.reset-button {
		min-height: 1.9rem;
		border-radius: 999px;
		border: 1px solid color-mix(in srgb, var(--primary) 18%, transparent);
		background: color-mix(in srgb, var(--primary) var(--primary-tint), transparent);
		color: var(--primary);
		font-size: 0.72rem;
		font-weight: 800;
	}

	.hue-badge {
		display: inline-flex;
		align-items: center;
		padding: 0 0.65rem;
		white-space: nowrap;
	}

	.reset-button {
		width: 1.9rem;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		transition:
			opacity 160ms ease,
			transform 160ms ease,
			background 160ms ease;
	}

	.reset-button:hover {
		background: color-mix(in srgb, var(--primary) calc(var(--primary-tint) + 6%), transparent);
	}

	.reset-button:active {
		transform: scale(0.94);
	}

	.reset-button.is-hidden {
		opacity: 0;
		pointer-events: none;
	}

	.mode-tabs {
		display: flex;
		gap: 0.35rem;
		margin-bottom: 0.65rem;
		padding: 0.3rem;
		border-radius: 0.95rem;
		background: var(--panel-fill);
		border: 1px solid var(--panel-stroke);
	}

	.mode-tabs button {
		flex: 1;
		height: 1.9rem;
		border-radius: 0.7rem;
		color: var(--text-muted);
		font-size: 0.75rem;
		font-weight: 800;
		transition:
			background 180ms ease,
			color 180ms ease,
			transform 180ms ease,
			box-shadow 180ms ease;
	}

	.mode-tabs button.active {
		color: var(--on-primary);
		background: var(--primary);
		box-shadow: 0 8px 20px color-mix(in srgb, var(--primary) 18%, transparent);
	}

	.mode-tabs button:active,
	.advanced-step-button:active,
	.theme-preset:active {
		transform: scale(0.98);
	}

	.theme-palette {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: 0.5rem;
	}

	.theme-preset {
		min-height: 4rem;
		padding: 0.55rem;
		text-align: left;
		border-radius: 1rem;
		color: var(--text-body);
		transition:
			background 180ms ease,
			color 180ms ease,
			border-color 180ms ease,
			transform 180ms ease,
			box-shadow 180ms ease;
	}

	.theme-preset.active {
		color: white;
		background:
			radial-gradient(circle at 100% 0, color-mix(in srgb, var(--tone-color) 50%, transparent), transparent 64%),
			color-mix(in oklab, var(--tone-color) 76%, oklch(0.28 0.04 var(--tone-hue)));
		box-shadow: 0 10px 24px color-mix(in srgb, var(--tone-color) 20%, transparent);
	}

	.theme-preset span,
	.theme-preset small {
		display: block;
	}

	.theme-preset span {
		font-size: 0.76rem;
		font-weight: 900;
		line-height: 1.2;
	}

	.theme-preset small {
		margin-top: 0.28rem;
		color: currentColor;
		font-size: 0.62rem;
		font-weight: 850;
		opacity: 0.68;
	}

	.advanced-panel {
		display: grid;
		gap: 0.55rem;
		margin-top: 0.65rem;
	}

	.advanced-control {
		--tone-glow: 28%;
		display: grid;
		grid-template-columns: 3rem minmax(0, 1fr) 3rem;
		align-items: center;
		gap: 0.42rem;
		padding: 0.42rem;
		border-radius: 0.95rem;
	}

	.advanced-step-button,
	.advanced-readout {
		min-height: 2.25rem;
		border-radius: 0.72rem;
		font-size: 0.76rem;
		font-weight: 900;
		line-height: 1;
	}

	.advanced-step-button {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		padding: 0;
		color: var(--primary);
		background: color-mix(in srgb, var(--primary) var(--primary-tint), var(--panel-fill));
		border: 1px solid color-mix(in srgb, var(--primary) calc(var(--primary-tint) + 6%), transparent);
		transition:
			background 180ms ease,
			color 180ms ease,
			transform 180ms ease;
	}

	.advanced-step-button:hover {
		background: color-mix(in srgb, var(--primary) calc(var(--primary-tint) + 6%), var(--panel-fill));
	}

	.advanced-readout {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 0.32rem;
		color: var(--text-body);
		background: var(--panel-fill);
		border: 1px solid var(--panel-stroke);
	}

	.advanced-readout span,
	.advanced-readout strong {
		font-size: 0.82rem;
		font-weight: 900;
		line-height: 1;
		letter-spacing: 0.01em;
		font-variant-numeric: tabular-nums;
	}

	.advanced-readout span {
		opacity: 0.72;
	}

	.advanced-readout strong {
		opacity: 0.96;
	}

	.slider-shell {
		height: 2.1rem;
		border-radius: 0.85rem;
		padding: 0.3rem;
		background: var(--color-selection-bar);
	}

	#display-setting input[type="range"] {
		-webkit-appearance: none;
		width: 100%;
		height: 1.5rem;
		background: transparent;
	}

	#display-setting input[type="range"]::-webkit-slider-thumb {
		-webkit-appearance: none;
		width: 0.75rem;
		height: 1.5rem;
		border-radius: 999px;
		background: rgba(255, 255, 255, 0.92);
		box-shadow: 0 4px 14px rgba(0, 0, 0, 0.18);
	}

	#display-setting input[type="range"]::-moz-range-thumb {
		width: 0.75rem;
		height: 1.5rem;
		border: 0;
		border-radius: 999px;
		background: rgba(255, 255, 255, 0.92);
		box-shadow: 0 4px 14px rgba(0, 0, 0, 0.18);
	}
</style>
