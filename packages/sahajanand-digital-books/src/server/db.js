/**
 * @OnlyCurrentDoc
 */

export const SHEETS = {
  INVOICES: 'Invoices',
  INVOICE_ITEMS: 'InvoiceItems',
  PAYMENTS: 'Payments',
  EXPENSES: 'Expenses',
  JOURNAL_ENTRIES: 'JournalEntries',
  JOURNAL_LEDGERS: 'JournalLedgers',
  ACCOUNTS: 'ChartOfAccounts',
  CUSTOMERS: 'Customers',
  ITEMS: 'Items',
  SETTINGS: 'CompanySettings',
  NUMBER_SERIES: 'NumberSeries',
};

export const SHEET_SCHEMAS = {
  [SHEETS.INVOICES]: ['InvoiceNo', 'Date', 'CustomerName', 'Account', 'NetTotal', 'DiscountAmount', 'GrandTotal', 'OutstandingAmount', 'Status', 'Terms', 'CreatedAt'],
  [SHEETS.INVOICE_ITEMS]: ['ID', 'InvoiceNo', 'ItemName', 'Description', 'HSN_SAC', 'Quantity', 'Rate', 'Amount'],
  [SHEETS.PAYMENTS]: ['PaymentNo', 'Date', 'CustomerName', 'InvoiceNo', 'Amount', 'PaymentMethod', 'Account', 'ReferenceTxnId', 'CreatedAt'],
  [SHEETS.EXPENSES]: ['ExpenseNo', 'Date', 'Category', 'PaidVia', 'Amount', 'Description', 'ReferenceTxnId', 'CreatedAt'],
  [SHEETS.JOURNAL_ENTRIES]: ['EntryNo', 'Date', 'EntryType', 'ReferenceNo', 'ReferenceDate', 'Narration', 'CreatedAt'],
  [SHEETS.JOURNAL_LEDGERS]: ['ID', 'EntryNo', 'AccountName', 'Debit', 'Credit'],
  [SHEETS.ACCOUNTS]: ['AccountName', 'RootType', 'ParentAccount', 'AccountType', 'IsGroup'],
  [SHEETS.CUSTOMERS]: ['CustomerName', 'Email', 'Phone', 'AddressLine1', 'AddressLine2', 'City', 'State', 'Pincode', 'GSTIN', 'GSTType', 'Currency', 'OutstandingAmount'],
  [SHEETS.ITEMS]: ['ItemName', 'ItemCode', 'ItemGroup', 'ItemType', 'Unit', 'Rate', 'Description', 'IncomeAccount', 'ExpenseAccount', 'HSN_SAC'],
  [SHEETS.SETTINGS]: ['Key', 'Value'],
  [SHEETS.NUMBER_SERIES]: ['SeriesName', 'Prefix', 'CurrentCount', 'PadZeros'],
};

export const DEFAULT_CHART_OF_ACCOUNTS = [
  ['Application of Funds (Assets)', 'Asset', '', '', true],
  ['Current Assets', 'Asset', 'Application of Funds (Assets)', '', true],
  ['Bank Accounts', 'Asset', 'Current Assets', 'Bank', true],
  ['Primary Bank', 'Asset', 'Bank Accounts', 'Bank', false],
  ['Secondary Bank', 'Asset', 'Bank Accounts', 'Bank', false],
  ['Cash In Hand', 'Asset', 'Current Assets', 'Cash', true],
  ['Cash', 'Asset', 'Cash In Hand', 'Cash', false],
  ['Accounts Receivable', 'Asset', 'Current Assets', 'Receivable', true],
  ['Debtors', 'Asset', 'Accounts Receivable', 'Receivable', false],
  ['Source of Funds (Liabilities)', 'Liability', '', '', true],
  ['Current Liabilities', 'Liability', 'Source of Funds (Liabilities)', '', true],
  ['Accounts Payable', 'Liability', 'Current Liabilities', 'Payable', true],
  ['Creditors', 'Liability', 'Accounts Payable', 'Payable', false],
  ['Equity', 'Equity', '', '', true],
  ['Income', 'Income', '', '', true],
  ['Direct Income', 'Income', 'Income', '', true],
  ['Service', 'Income', 'Direct Income', 'Service', false],
  ['Expenses', 'Expense', '', '', true],
  ['Direct Expenses', 'Expense', 'Expenses', '', true],
  ['Operating Expenses', 'Expense', 'Direct Expenses', 'Expense', false],
  ['Software & Hosting', 'Expense', 'Direct Expenses', 'Expense', false],
];

/**
 * Get the currently open active Google Spreadsheet directly.
 * Operates exclusively on the active container workbook with zero spreadsheet IDs
 * or external Drive/PropertiesService dependencies.
 *
 * @returns {GoogleAppsScript.Spreadsheet.Spreadsheet | null}
 */
export const getSpreadsheet = () => {
  try {
    if (typeof SpreadsheetApp === 'undefined') return null;
    return SpreadsheetApp.getActiveSpreadsheet() || null;
  } catch (e) {
    return null;
  }
};

/**
 * Get active Google Sheet workbook metadata (without exposing or relying on any IDs).
 */
export const getDatabaseInfo = () => {
  try {
    const ss = getSpreadsheet();
    if (!ss) {
      return {
        configured: false,
        isAddonMode: true,
        spreadsheetName: null,
        sheetCount: 0,
        message: 'No active Google Sheet found. Open this add-on from inside a Google Sheet.',
      };
    }

    return {
      configured: true,
      isAddonMode: true,
      spreadsheetName: ss.getName(),
      sheetCount: ss.getSheets().length,
      message: 'Connected to active Google Sheet',
    };
  } catch (e) {
    return {
      configured: false,
      isAddonMode: true,
      spreadsheetName: null,
      sheetCount: 0,
      message: e.message || String(e),
    };
  }
};

/**
 * Ensure headers exist, are bolded, styled, and frozen on a sheet.
 */
export const ensureSheetHeaders = (sheet, name) => {
  if (!sheet) return;
  const headers = SHEET_SCHEMAS[name];
  if (!headers) return;

  const lastRow = sheet.getLastRow();
  if (lastRow === 0) {
    sheet.appendRow(headers);
    sheet.getRange(1, 1, 1, headers.length).setFontWeight('bold').setBackground('#f1f5f9');
    sheet.setFrozenRows(1);
  } else {
    const lastCol = Math.max(1, sheet.getLastColumn());
    const firstRowValues = sheet.getRange(1, 1, 1, Math.min(headers.length, lastCol)).getValues()[0];
    const isBlank = firstRowValues.every((val) => val === '' || val === null || val === undefined);
    if (isBlank) {
      sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
      sheet.getRange(1, 1, 1, headers.length).setFontWeight('bold').setBackground('#f1f5f9');
      sheet.setFrozenRows(1);
    }
  }
};

/**
 * Get sheet by name from the active spreadsheet, or initialize and ensure headers.
 */
export const getSheet = (name) => {
  const ss = getSpreadsheet();
  if (!ss) {
    throw new Error('No active Google Sheet found. Please run this add-on from within an open Google Sheet.');
  }

  let sheet = ss.getSheetByName(name);
  if (!sheet) {
    sheet = ss.insertSheet(name);
  }
  ensureSheetHeaders(sheet, name);
  return sheet;
};

/**
 * Initialize all database sheets with headers and default configurations
 * inside the currently active Google Sheet.
 */
export const initDatabase = (ssOverride) => {
  const ss = ssOverride || getSpreadsheet();
  if (!ss) {
    return {
      success: false,
      message: 'No active Google Sheet found. Please open this add-on inside a Google Sheet.',
    };
  }

  Object.keys(SHEET_SCHEMAS).forEach((name) => {
    let sheet = ss.getSheetByName(name);
    if (!sheet) {
      sheet = ss.insertSheet(name);
    }
    ensureSheetHeaders(sheet, name);
  });

  // Default Company Settings
  const setSheet = ss.getSheetByName(SHEETS.SETTINGS);
  if (setSheet && setSheet.getLastRow() <= 1) {
    const defaultSettings = [
      ['companyName', 'My Organization'],
      ['fullname', ''],
      ['address', ''],
      ['phone', ''],
      ['email', ''],
      ['website', ''],
      ['pan', ''],
      ['udyam', ''],
      ['gstin', ''],
      ['primaryBankName', 'Primary Bank'],
      ['primaryBankBranch', ''],
      ['primaryAccountType', 'Current'],
      ['primaryAccountNo', ''],
      ['primaryIfsc', ''],
      ['primaryUpiId', ''],
      ['upiPayeeName', ''],
      ['secondaryBankName', 'Secondary Bank'],
      ['secondaryBankBranch', ''],
      ['secondaryAccountType', 'Savings'],
      ['secondaryAccountNo', ''],
      ['secondaryIfsc', ''],
      ['secondaryUpiId', ''],
      ['defaultPrintTemplate', 'IndianStyleTally'],
      ['brandColor', '#1e3a8a'],
      ['currency', 'INR'],
      ['organizationType', 'business'],
    ];
    setSheet.getRange(2, 1, defaultSettings.length, 2).setValues(defaultSettings);
  }

  // Default Number Series
  const seriesSheet = ss.getSheetByName(SHEETS.NUMBER_SERIES);
  if (seriesSheet && seriesSheet.getLastRow() <= 1) {
    const seriesData = [
      ['SalesInvoice', 'SINV-', 1001, 4],
      ['Payment', 'PAY-', 1001, 4],
      ['Expense', 'EXP-', 1001, 4],
      ['JournalEntry', 'JV-', 1001, 4],
      ['Receipt', 'RCPT-', 1001, 4],
      ['Quote', 'SQUOT-', 1001, 4],
    ];
    seriesSheet.getRange(2, 1, seriesData.length, 4).setValues(seriesData);
  }

  // Default Chart of Accounts
  const coaSheet = ss.getSheetByName(SHEETS.ACCOUNTS);
  if (coaSheet && coaSheet.getLastRow() <= 1) {
    coaSheet.getRange(2, 1, DEFAULT_CHART_OF_ACCOUNTS.length, 5).setValues(DEFAULT_CHART_OF_ACCOUNTS);
  }

  return { success: true, message: 'Database sheets and headers verified and initialized successfully' };
};

/**
 * Scan all sheets and enforce that missing headers are restored.
 */
export const ensureAllHeaders = () => {
  return initDatabase();
};

/**
 * Generic helper to read rows as an array of JavaScript objects.
 */
export const getRowsAsObjects = (sheetName) => {
  const sheet = getSheet(sheetName);
  const data = sheet.getDataRange().getValues();
  if (data.length <= 1) return [];

  const headers = data[0];
  const rows = data.slice(1);

  return rows.map((row) => {
    const obj = {};
    headers.forEach((h, i) => {
      obj[h] = row[i];
    });
    return obj;
  });
};

/**
 * Increment and get the next sequential number series code.
 */
export const getNextSeriesNumber = (seriesName) => {
  const sheet = getSheet(SHEETS.NUMBER_SERIES);
  const data = sheet.getDataRange().getValues();
  if (data.length <= 1) return `${seriesName}-${Date.now().toString().slice(-4)}`;

  for (let i = 1; i < data.length; i++) {
    if (data[i][0] === seriesName) {
      const prefix = data[i][1];
      const count = parseInt(data[i][2], 10);
      const nextCode = `${prefix}${count}`;
      sheet.getRange(i + 1, 3).setValue(count + 1);
      return nextCode;
    }
  }

  return `${seriesName}-${Date.now().toString().slice(-4)}`;
};
