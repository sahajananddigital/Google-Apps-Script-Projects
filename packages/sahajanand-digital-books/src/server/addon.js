import { initDatabase, ensureAllHeaders, getSpreadsheet } from './db.js';
import { syncFullJournalLedgers } from './accounting.js';
import { syncExpensesFromJournalLedgers } from './expense.js';
import { syncCustomerOutstanding } from './customer.js';

const APP_TITLE = 'Gurukul Books ERP';
const UI_FILE = 'index.html';

/**
 * Show a non-blocking toast notification on the active spreadsheet when available.
 */
const notifyUser = (title, message) => {
  try {
    const ss = getSpreadsheet();
    if (ss && typeof ss.toast === 'function') {
      ss.toast(message, title, 5);
      return;
    }
  } catch (e) {
    // Fallback to alert below
  }

  try {
    SpreadsheetApp.getUi().alert(`${title}\n\n${message}`);
  } catch (e) {
    // Headless execution
  }
};

/**
 * Triggered when the user installs the Google Sheets Editor Add-on from Marketplace.
 * Delegates to onOpen(e) so the add-on menu appears immediately.
 *
 * @param {Object} e
 */
export function onInstall(e) {
  onOpen(e);
}

/**
 * Triggered when a Google Sheet is opened.
 * Safe under AuthMode.NONE: only builds the Extensions add-on menu without
 * accessing spreadsheet contents or PropertiesService.
 *
 * @param {Object} e
 */
export function onOpen(e) {
  try {
    const ui = SpreadsheetApp.getUi();
    ui.createAddonMenu()
      .addItem('Open Gurukul Books ERP', 'openErpDialog')
      .addItem('Open Quick Sidebar', 'openErpSidebar')
      .addSeparator()
      .addItem('Initialize Sheets & Headers', 'initDatabaseAction')
      .addItem('Ensure Sheet Headers', 'ensureAllHeadersAction')
      .addSeparator()
      .addItem('Audit General Ledger Entries', 'auditLedgersAction')
      .addItem('Sync Expenses from Ledgers', 'syncExpensesAction')
      .addItem('Sync Customer Outstanding', 'syncCustomerOutstandingAction')
      .addToUi();
  } catch (err) {
    // Ignore when UI is unavailable (e.g. unit tests or non-UI contexts)
  }
}

/**
 * Open the full Gurukul Books ERP application in a large modal dialog
 * bound directly to the active Google Sheet.
 */
export function openErpDialog() {
  const html = HtmlService.createHtmlOutputFromFile(UI_FILE)
    .setWidth(1280)
    .setHeight(820);
  SpreadsheetApp.getUi().showModalDialog(html, APP_TITLE);
}

/**
 * Open the Gurukul Books ERP application in the Google Sheets right sidebar
 * bound directly to the active Google Sheet.
 */
export function openErpSidebar() {
  const html = HtmlService.createHtmlOutputFromFile(UI_FILE)
    .setTitle(APP_TITLE);
  SpreadsheetApp.getUi().showSidebar(html);
}

/**
 * Menu action: Initialize all 11 ERP sheets & defaults in the active workbook.
 */
export function initDatabaseAction() {
  const res = initDatabase();
  notifyUser(APP_TITLE, res.message || 'Sheets initialized.');
  return res;
}

/**
 * Menu action: Verify and restore missing sheet headers in the active workbook.
 */
export function ensureAllHeadersAction() {
  const res = ensureAllHeaders();
  notifyUser(APP_TITLE, res.message || 'Sheet headers verified.');
  return res;
}

/**
 * Menu action: Audit General Ledger entries in the active workbook.
 */
export function auditLedgersAction() {
  const res = syncFullJournalLedgers();
  notifyUser(APP_TITLE, res.message || 'Ledger audit completed.');
  return res;
}

/**
 * Menu action: Sync Expenses sheet from JournalLedgers in the active workbook.
 */
export function syncExpensesAction() {
  const res = syncExpensesFromJournalLedgers();
  const msg = res.success
    ? `Synced ${res.totalExpenses || 0} expense records.`
    : (res.message || 'Expense sync failed.');
  notifyUser(APP_TITLE, msg);
  return res;
}

/**
 * Menu action: Recalculate customer outstanding balances in the active workbook.
 */
export function syncCustomerOutstandingAction() {
  const res = syncCustomerOutstanding();
  const msg = res.success
    ? 'Customer outstanding balances synchronized.'
    : (res.message || 'Sync failed.');
  notifyUser(APP_TITLE, msg);
  return res;
}
