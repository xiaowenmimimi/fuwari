import type { AstroIntegration } from "@swup/astro";

declare global {
	interface Window {
		// type from '@swup/astro' is incorrect
		swup: AstroIntegration;
		pagefind: {
			options: (options: { excerptLength?: number }) => Promise<void>;
			search: (query: string) => Promise<{
				results: Array<{
					data: () => Promise<SearchResult>;
				}>;
			}>;
		};
		ensurePagefindLoaded?: () => Promise<unknown>;
		// 外链确认弹窗是否已初始化，防止 swup 重新执行脚本时重复绑定事件
		__externalLinkModalInit?: boolean;
		// 以下标记同理：Markdown 复制按钮、导航栏透明效果、站点运行天数定时器
		__markdownCopyInit?: boolean;
		__transparentNavInit?: boolean;
		__siteUptimeTimer?: number;
	}
}

interface SearchResult {
	url: string;
	meta: {
		title: string;
	};
	excerpt: string;
	content?: string;
	word_count?: number;
	filters?: Record<string, unknown>;
	anchors?: Array<{
		element: string;
		id: string;
		text: string;
		location: number;
	}>;
	weighted_locations?: Array<{
		weight: number;
		balanced_score: number;
		location: number;
	}>;
	locations?: number[];
	raw_content?: string;
	raw_url?: string;
	sub_results?: SearchResult[];
}
