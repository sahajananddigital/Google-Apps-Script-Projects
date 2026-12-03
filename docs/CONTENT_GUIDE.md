# Content Editing Guide for Sahajanand Digital Docs

This guide covers editing documentation for all packages in the monorepo.

---

## Quick Start

All package documentation is stored under `/docs/`. Each package has:

```
docs/
├── index.html                    # Monorepo homepage
├── sahajanand-digital-books/     # ERP package (already has full docs)
│   ├── index.html
│   ├── privacy.html
│   ├── terms.html
│   ├── marketplace_submission_guide.md
│   └── assets/
├── inventory-management-system/  # NEW: Add your changes here
│   ├── index.html
│   ├── privacy.html
│   ├── terms.html
│   └── marketplace_submission_guide.md
├── gurukul-account-manager/      # NEW: Add your changes here
│   ├── index.html
│   ├── privacy.html
│   ├── terms.html
│   └── marketplace_submission_guide.md
├── harismruti-path-tracker/      # NEW: Add your changes here
│   ├── index.html
│   ├── privacy.html
│   ├── terms.html
│   └── marketplace_submission_guide.md
└── todo-reminder/                # NEW: Add your changes here
    ├── index.html
    ├── privacy.html
    ├── terms.html
    └── marketplace_submission_guide.md
```

---

## Choosing Your Editing Tool

### Option 1: VS Code + VitePress (Recommended for complex edits)

VitePress gives you Markdown editing with live preview and theme control.

```bash
# Install VitePress globally (one-time)
npm install -g vitepress

# In any package directory
cd packages/inventory-management-system
vitepress dev ../../docs/inventory-management-system
```

**Pros:**
- Live preview with auto-reload
- Markdown editing is cleaner than raw HTML
- Theme customization

**Cons:**
- Requires npm setup
- Overkill for simple text changes

---

### Option 2: VS Code + Live Server (Recommended for most edits)

Use VS Code's "Live Server" extension to preview HTML files.

1. Install the **Live Server** extension from the VS Code marketplace
2. Right-click any HTML file → **Open with Live Server**
3. Changes save automatically (Cmd/Ctrl+S)

**Pros:**
- Instant visual feedback
- No npm dependencies
- Works with existing VS Code setup

---

### Option 3: Direct GitHub Web Editor (For quick fixes)

1. Navigate to `/docs/` in the GitHub web UI
2. Click any file → pencil icon to edit
3. Make your change → commit with a descriptive message

**Pros:**
- No local setup needed
- Good for typos, small wording changes

**Cons:**
- No preview before commit
- Harder to make complex changes

---

## Editing Reference

### Home Page (`index.html`)

This is a single-page marketing site for each application.

**Key sections to edit:**

| Section | HTML Element | What to change |
| :--- | :--- | :--- |
| Title | `<title>` | App name + tagline |
| Hero heading | `h1` | Main value proposition |
| Feature cards | `.grid > .bg-white` | Each feature's title and description |
| Scopes list | `.space-y-3 .text-xs` | OAuth permissions description |

**Common edits:**

```html
<!-- Change the tagline (after the app name) -->
<span class="text-[11px] text-slate-500 font-medium block">Your New Tagline Here</span>

<!-- Change a feature card -->
<div class="bg-white rounded-2xl p-5 border border-slate-200">
  <h3 class="text-base font-bold text-slate-900">Feature Title</h3>
  <p class="text-sm text-slate-600 leading-relaxed mt-1.5">Description text here.</p>
</div>
```

---

### Privacy Policy (`privacy.html`)

**Sections to verify:**

1. **Introduction** - Update if the app's purpose changed
2. **Google API Services User Data Policy** - Always leave as-is (required)
3. **Permissions** - Update if scopes changed in `appsscript.json`
4. **What is stored** - Update the list of data being written

**Scope descriptions template:**

```html
<div class="p-3.5 rounded-xl border border-slate-200 bg-slate-50/50">
  <span class="font-bold text-slate-800 font-mono text-[11px] break-all block">{SCOPE_URL}</span>
  <p class="text-slate-600 mt-1">
    <strong>What it is used for:</strong> {purpose description}.
  </p>
</div>
```

Each scope should have its own `div` with a unique purpose.

---

### Terms of Service (`terms.html`)

**Sections to verify:**

1. **What it does** - Update if functionality changed
2. **Responsibilities** - Update liability disclaimers
3. **Data ownership** - Always keep "your data stays yours"

**No warranty clause (standard):**

```html
<p class="text-sm text-slate-600 leading-relaxed">
  The application is provided as is, without warranty of any kind.
  It depends on Google Sheets and Google Apps Script, and it will stop working when those services do.
</p>
```

---

### Marketplace Guide (`marketplace_submission_guide.md`)

This is a reference for filling out Google Cloud Console forms.

**Fields to update:**

| Field | Value | Where it's used |
| :--- | :--- | :--- |
| App name | The app's display name | Google Cloud form field |
| Home page | `https://sahajananddigital.github.io/Google-Apps-Script-Projects/{package}/` | OAuth consent screen |
| Privacy policy | Same URL + `privacy.html` | OAuth consent screen |
| Terms of service | Same URL + `terms.html` | OAuth consent screen |

**Before submitting to Marketplace:**

1. Create a 120×120 PNG logo
2. Capture 3 store screenshots (dashboard, main flow, settings)
3. Update the guide with the URLs where these assets will live

---

## Content Style Guide

### Voice and Tone

- **Be direct** - "The app stores your data in Google Sheets" not "Your data is stored"
- **Be clear about limitations** - "This is not a tax record" not "This may not be suitable for tax purposes"
- **Use active voice** - "You can delete rows" not "Rows can be deleted"

### Formatting

| Format | Markdown | HTML |
| :--- | :--- | :--- |
| Code | `` `code` `` | `<code>code</code>` |
| Bold | `**bold**` | `<strong>bold</strong>` |
| Link | `[text](url)` | `<a href="url">text</a>` |
| Bullet list | `- item` | `<ul><li>item</li></ul>` |

---

## Workflow for Changes

1. **Make your edit** in the HTML or Markdown file
2. **Preview locally** using Live Server or VitePress
3. **Test links** - open the file and click each link
4. **Check accessibility** - verify headings are in order (h1 → h2 → h3, no gaps)
5. **Commit** with message: `docs: {what changed} in {package}`

**Example commit:**

```
docs: update inventory feature list in inventory-management-system
```

---

## Common Tasks

### Add a new feature card

```html
<div class="bg-white rounded-2xl p-5 border border-slate-200">
  <h3 class="text-base font-bold text-slate-900">New Feature Name</h3>
  <p class="text-sm text-slate-600 leading-relaxed mt-1.5">
    Describe what it does and why it matters.
  </p>
</div>
```

### Update a scope description

1. Open `appsscript.json` to verify the exact scope URL
2. Find the scope in `privacy.html`
3. Update the description between `<strong>What it is used for:</strong>` and `</p>`

### Change the accent color

Each app uses a specific color theme. To change:

1. Update the `bg-{color}-50` and `text-{color}-600` classes
2. Make sure all instances use the same color family

| Package | Accent color |
| :--- | :--- |
| Gurukul Books | blue |
| Inventory | emerald |
| Accounts | indigo |
| Path Tracker | amber |
| Todo Reminder | rose |

---

## Validation Checklist

Before committing any changes:

- [ ] All links open (both local and external)
- [ ] No broken HTML (run `npm install -g html-validate && html-validate **/*.html`)
- [ ] Headings are in order (one h1, h2 for sections, h3 for subsections)
- [ ] Alt text exists on images
- [ ] Text is readable on both light and dark backgrounds (contrast check)
- [ ] No personal data in the docs (emails, phone numbers other than the support email)

---

## Need Help?

- Check existing documentation in `/docs/sahajanand-digital-books/` as a reference
- Review the monorepo's `CLAUDE.md` for project conventions
- Ask in the team channel if the content affects legal/privacy statements
