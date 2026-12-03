import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { SHEETS, SHEET_SCHEMAS, getSpreadsheet, getDatabaseInfo, initDatabase } from '../src/server/db.js';
import { onInstall, onOpen, openErpDialog, openErpSidebar } from '../src/server/addon.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const pkgRoot = path.resolve(__dirname, '..');

function createMockSpreadsheet(name = 'My Company Books') {
  const sheetsMap = new Map();

  const makeSheet = (sheetName) => {
    let data = [];
    return {
      getName: () => sheetName,
      getLastRow: () => data.length,
      getLastColumn: () => (data[0] ? data[0].length : 0),
      appendRow: (row) => {
        data.push([...row]);
      },
      setFrozenRows: () => {},
      getDataRange: () => ({
        getValues: () => data.map((r) => [...r]),
      }),
      getRange: (row, col, numRows = 1, numCols = 1) => ({
        getValues: () => {
          const out = [];
          for (let r = 0; r < numRows; r++) {
            const src = data[row - 1 + r] || [];
            const slice = [];
            for (let c = 0; c < numCols; c++) {
              slice.push(src[col - 1 + c] ?? '');
            }
            out.push(slice);
          }
          return out;
        },
        setValues: (values) => {
          for (let r = 0; r < values.length; r++) {
            const targetRow = row - 1 + r;
            if (!data[targetRow]) data[targetRow] = [];
            for (let c = 0; c < values[r].length; c++) {
              data[targetRow][col - 1 + c] = values[r][c];
            }
          }
        },
        setValue: (val) => {
          if (!data[row - 1]) data[row - 1] = [];
          data[row - 1][col - 1] = val;
        },
        setFontWeight: () => ({ setBackground: () => {} }),
        setBackground: () => {},
      }),
    };
  };

  return {
    getName: () => name,
    getSheets: () => Array.from(sheetsMap.values()),
    getSheetByName: (n) => sheetsMap.get(n) || null,
    insertSheet: (n) => {
      const s = makeSheet(n);
      sheetsMap.set(n, s);
      return s;
    },
    toast: () => {},
  };
}

test('Add-on db.js uses active spreadsheet only with zero ID or PropertiesService dependencies', () => {
  const prevSpreadsheetApp = globalThis.SpreadsheetApp;
  const mockSs = createMockSpreadsheet('Gurukul Trust 2026');

  globalThis.SpreadsheetApp = {
    getActiveSpreadsheet: () => mockSs,
    openById: () => {
      throw new Error('openById must never be called');
    },
    create: () => {
      throw new Error('SpreadsheetApp.create must never be called');
    },
  };

  try {
    assert.equal(getSpreadsheet(), mockSs);

    const initRes = initDatabase();
    assert.equal(initRes.success, true);
    assert.equal(mockSs.getSheets().length, Object.keys(SHEET_SCHEMAS).length);
    Object.values(SHEETS).forEach((name) => {
      assert.ok(mockSs.getSheetByName(name), `Expected sheet ${name} to exist`);
    });

    const info = getDatabaseInfo();
    assert.equal(info.configured, true);
    assert.equal(info.isAddonMode, true);
    assert.equal(info.spreadsheetName, 'Gurukul Trust 2026');
    assert.equal(info.sheetCount, Object.keys(SHEET_SCHEMAS).length);
    assert.equal('spreadsheetId' in info, false);
    assert.equal('savedDatabases' in info, false);
  } finally {
    globalThis.SpreadsheetApp = prevSpreadsheetApp;
  }
});

test('Add-on initDatabase and getDatabaseInfo handle missing active spreadsheet gracefully', () => {
  const prevSpreadsheetApp = globalThis.SpreadsheetApp;
  globalThis.SpreadsheetApp = {
    getActiveSpreadsheet: () => null,
  };

  try {
    const info = getDatabaseInfo();
    assert.equal(info.configured, false);
    assert.equal(info.isAddonMode, true);

    const initRes = initDatabase();
    assert.equal(initRes.success, false);
  } finally {
    globalThis.SpreadsheetApp = prevSpreadsheetApp;
  }
});

test('Editor Add-on onInstall and onOpen build createAddonMenu safely without accessing active spreadsheet (AuthMode.NONE safe)', () => {
  const prevSpreadsheetApp = globalThis.SpreadsheetApp;
  const menuItems = [];
  let addedToUi = false;

  const menuBuilder = {
    addItem: (label, fn) => {
      menuItems.push({ label, fn });
      return menuBuilder;
    },
    addSeparator: () => {
      menuItems.push({ separator: true });
      return menuBuilder;
    },
    addToUi: () => {
      addedToUi = true;
    },
  };

  globalThis.SpreadsheetApp = {
    getActiveSpreadsheet: () => {
      throw new Error('getActiveSpreadsheet must NOT be called during onOpen / AuthMode.NONE');
    },
    getUi: () => ({
      createAddonMenu: () => menuBuilder,
    }),
  };

  try {
    onInstall({ authMode: 'NONE' });
    assert.equal(addedToUi, true);
    assert.ok(menuItems.some((m) => m.fn === 'openErpDialog'));
    assert.ok(menuItems.some((m) => m.fn === 'openErpSidebar'));
  } finally {
    globalThis.SpreadsheetApp = prevSpreadsheetApp;
  }
});

test('openErpDialog and openErpSidebar render index.html via HtmlService', () => {
  const prevSpreadsheetApp = globalThis.SpreadsheetApp;
  const prevHtmlService = globalThis.HtmlService;

  let modalShown = null;
  let sidebarShown = null;

  globalThis.HtmlService = {
    createHtmlOutputFromFile: (file) => {
      const output = {
        file,
        width: null,
        height: null,
        title: null,
        setWidth: (w) => {
          output.width = w;
          return output;
        },
        setHeight: (h) => {
          output.height = h;
          return output;
        },
        setTitle: (t) => {
          output.title = t;
          return output;
        },
      };
      return output;
    },
  };

  globalThis.SpreadsheetApp = {
    getUi: () => ({
      showModalDialog: (html, title) => {
        modalShown = { html, title };
      },
      showSidebar: (html) => {
        sidebarShown = { html };
      },
    }),
  };

  try {
    openErpDialog();
    assert.equal(modalShown.title, 'Gurukul Books ERP');
    assert.equal(modalShown.html.file, 'index.html');
    assert.equal(modalShown.html.width, 1280);
    assert.equal(modalShown.html.height, 820);

    openErpSidebar();
    assert.equal(sidebarShown.html.file, 'index.html');
    assert.equal(sidebarShown.html.title, 'Gurukul Books ERP');
  } finally {
    globalThis.SpreadsheetApp = prevSpreadsheetApp;
    globalThis.HtmlService = prevHtmlService;
  }
});

test('appsscript.json is configured for Marketplace Sheets Editor Add-on with minimal scopes', () => {
  const manifest = JSON.parse(fs.readFileSync(path.join(pkgRoot, 'appsscript.json'), 'utf8'));
  assert.deepEqual(manifest.oauthScopes, [
    'https://www.googleapis.com/auth/spreadsheets.currentonly',
    'https://www.googleapis.com/auth/script.container.ui',
  ]);
  assert.equal(manifest.addOns, undefined);
  assert.equal(manifest.webapp, undefined);
});
