import type { AUTO_MODE, DARK_MODE, LIGHT_MODE } from "@constants/constants";

export type SiteConfig = {
	title: string;
	subtitle: string;
	homeSubtitle: string;
	launchDate: string;

	lang:
		| "en"
		| "zh_CN"
		| "zh_TW"
		| "ja"
		| "ko"
		| "es"
		| "th"
		| "vi"
		| "tr"
		| "id";

	themeColor: {
		presets: ThemeColorPreset[];
		fixed: boolean;
	};
	banner: {
		enable: boolean;
		src: BannerImageSource;
		position?: "top" | "center" | "bottom";
		credit: {
			enable: boolean;
			text: string | string[];
			url?: string | string[];
		};
	};
	toc: {
		enable: boolean;
		depth: 1 | 2 | 3;
	};

	favicon: Favicon[];
	waline: WalineConfig;
	umami: UmamiConfig;
};

export type ThemeColorPreset = {
	name: string;
	hue: number;
	/** 撞色点缀的辅色相；不填时取主色相 +35° */
	accentHue?: number;
};

export type NonEmptyStringArray = [string, ...string[]];

export type RandomApiBannerSource = {
	random: boolean;
	fallback: string | NonEmptyStringArray;
	api: string;
	ossBase: string;
};

export type BannerImageSource =
	| string
	| NonEmptyStringArray
	| RandomApiBannerSource;

export type Favicon = {
	src: string;
	theme?: "light" | "dark";
	sizes?: string;
};

export enum LinkPreset {
	Home = 0,
	Archive = 1,
	About = 2,
}

export type NavBarLink = {
	name: string;
	url: string;
	external?: boolean;
};

export type NavBarConfig = {
	links: (NavBarLink | LinkPreset)[];
};

export type ProfileConfig = {
	avatar?: string;
	name: string;
	bio?: string;
	links: {
		name: string;
		url: string;
		icon: string;
	}[];
};

export type LicenseConfig = {
	enable: boolean;
	name: string;
	url: string;
};

export type LIGHT_DARK_MODE =
	| typeof LIGHT_MODE
	| typeof DARK_MODE
	| typeof AUTO_MODE;

export type BlogPostData = {
	body: string;
	title: string;
	published: Date;
	description: string;
	tags: string[];
	draft?: boolean;
	image?: string;
	category?: string;
	prevTitle?: string;
	prevSlug?: string;
	nextTitle?: string;
	nextSlug?: string;
};

export type ExpressiveCodeConfig = {
	theme: string;
	lightTheme?: string;
};

export type WalineConfig = {
	serverURL: string;
	lang?: string;
	login?: string;
	dark?: string;
	imageUpload?: {
		endpoint: string;
		token?: string;
		maxSizeMB?: number;
	};
};

export type UmamiConfig = {
	host: string;
	apiKey: string;
};
