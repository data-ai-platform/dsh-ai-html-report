/** 插件界面入口设置：保存在当前浏览器的 localStorage 中。 */
export const HTML_REPORT_UI_SETTINGS_KEY = 'ai-html-dashboard.ui-settings.v1';

export interface HtmlReportUiSettings {
  /** 左侧边栏「看板」入口。 */
  sidebarHub: boolean;
}

export const DEFAULT_HTML_REPORT_UI_SETTINGS: HtmlReportUiSettings = {
  sidebarHub: true,
};

function booleanOr(value: unknown, fallback: boolean): boolean {
  return typeof value === 'boolean' ? value : fallback;
}

export function normalizeHtmlReportUiSettings(value: unknown): HtmlReportUiSettings {
  const record = value !== null && typeof value === 'object' && !Array.isArray(value)
    ? value as Record<string, unknown>
    : {};
  return {
    sidebarHub: booleanOr(record.sidebarHub, true),
  };
}

export function parseHtmlReportUiSettings(raw: string | null): HtmlReportUiSettings {
  if (!raw) return normalizeHtmlReportUiSettings(undefined);
  try {
    return normalizeHtmlReportUiSettings(JSON.parse(raw));
  } catch {
    return normalizeHtmlReportUiSettings(undefined);
  }
}

let cached: HtmlReportUiSettings | undefined;
const listeners = new Set<() => void>();

function readSettings(): HtmlReportUiSettings {
  if (cached) return cached;
  let raw: string | null = null;
  try {
    if (typeof localStorage !== 'undefined') raw = localStorage.getItem(HTML_REPORT_UI_SETTINGS_KEY);
  } catch {
    raw = null;
  }
  cached = parseHtmlReportUiSettings(raw);
  return cached;
}

/** React useSyncExternalStore 订阅：返回对象只在设置变化时替换。 */
export function getHtmlReportUiSettings(): HtmlReportUiSettings {
  return readSettings();
}

export function subscribeHtmlReportUiSettings(listener: () => void): () => void {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

function notify(): void {
  for (const listener of [...listeners]) listener();
}

export function updateHtmlReportUiSettings(patch: Partial<HtmlReportUiSettings>): HtmlReportUiSettings {
  const next = normalizeHtmlReportUiSettings({ ...readSettings(), ...patch });
  cached = next;
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(HTML_REPORT_UI_SETTINGS_KEY, JSON.stringify(next));
    }
  } catch {
    // localStorage 不可用时仍更新当前页面内存状态。
  }
  notify();
  return next;
}

export function resetHtmlReportUiSettings(): HtmlReportUiSettings {
  return updateHtmlReportUiSettings(DEFAULT_HTML_REPORT_UI_SETTINGS);
}

/** 其他标签页修改设置后重新读取并通知当前页面的插槽同步。 */
export function reloadHtmlReportUiSettings(): HtmlReportUiSettings {
  cached = undefined;
  const next = readSettings();
  notify();
  return next;
}
