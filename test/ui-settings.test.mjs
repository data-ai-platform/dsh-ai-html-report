import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_HTML_REPORT_UI_SETTINGS,
  HTML_REPORT_UI_SETTINGS_KEY,
  getHtmlReportUiSettings,
  normalizeHtmlReportUiSettings,
  parseHtmlReportUiSettings,
  reloadHtmlReportUiSettings,
  subscribeHtmlReportUiSettings,
  updateHtmlReportUiSettings,
} from '../src/ui-settings.ts';

test('界面入口设置：缺省固定侧边栏入口，缺失或损坏字段回落到默认值', () => {
  assert.deepEqual(normalizeHtmlReportUiSettings(undefined), DEFAULT_HTML_REPORT_UI_SETTINGS);
  assert.deepEqual(parseHtmlReportUiSettings(null), DEFAULT_HTML_REPORT_UI_SETTINGS);
  assert.deepEqual(parseHtmlReportUiSettings('{broken'), DEFAULT_HTML_REPORT_UI_SETTINGS);
  assert.deepEqual(
    parseHtmlReportUiSettings(JSON.stringify({ sidebarHub: false })),
    { ...DEFAULT_HTML_REPORT_UI_SETTINGS, sidebarHub: false },
  );
  assert.deepEqual(
    normalizeHtmlReportUiSettings({ sidebarHub: 'no', unknown: false }),
    DEFAULT_HTML_REPORT_UI_SETTINGS,
  );
});

test('界面入口设置：变化即时通知并持久化到当前浏览器', () => {
  const previous = globalThis.localStorage;
  const storage = new Map();
  globalThis.localStorage = {
    getItem: (key) => storage.get(key) ?? null,
    setItem: (key, value) => { storage.set(key, value); },
    removeItem: (key) => { storage.delete(key); },
  };
  let unsubscribe = () => {};
  try {
    reloadHtmlReportUiSettings();
    assert.deepEqual(getHtmlReportUiSettings(), DEFAULT_HTML_REPORT_UI_SETTINGS);

    let calls = 0;
    unsubscribe = subscribeHtmlReportUiSettings(() => { calls += 1; });
    updateHtmlReportUiSettings({ sidebarHub: false });
    assert.equal(calls, 1);
    assert.equal(getHtmlReportUiSettings().sidebarHub, false);
    assert.deepEqual(
      JSON.parse(storage.get(HTML_REPORT_UI_SETTINGS_KEY)),
      getHtmlReportUiSettings(),
    );

    reloadHtmlReportUiSettings();
    assert.equal(getHtmlReportUiSettings().sidebarHub, false);
  } finally {
    unsubscribe();
    if (previous === undefined) delete globalThis.localStorage;
    else globalThis.localStorage = previous;
    reloadHtmlReportUiSettings();
  }
});
