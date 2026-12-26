# QR Digital Menu

One React app that serves digital menus for many restaurants. Each restaurant has its own Google Sheet, branding, permanent address and QR code. Adding a restaurant means adding one row to a master sheet: no code change and no new deployment.

It is view-only and has no backend: no ordering, payments, logins or admin panel.

## Contents

- [Try it locally](#try-it-locally)
- [First-time setup](#first-time-setup)
- [Automatic customer sheets (recommended)](#automatic-customer-sheets-recommended)
- [How to Add a New Restaurant Without Redeployment](#how-to-add-a-new-restaurant-without-redeployment)
- [Everyday changes](#everyday-changes)
- [How quickly changes appear](#how-quickly-changes-appear)
- [Sheet reference](#sheet-reference)
- [Direct-sheet QR codes](#direct-sheet-qr-codes)
- [Security and limitations](#security-and-limitations)
- [Troubleshooting](#troubleshooting)
- [For developers](#for-developers)

## Try it locally

Needs Node.js 20.19 or newer.

```bash
npm install
npm run dev
```

Copy `.env.example` to `.env` and set `VITE_MASTER_SHEET_URL` first (see below). Without it, menus show an error and the QR generator reports that the master sheet is not set.

## First-time setup

You do this once.

### 1. Create the master sheet

1. Upload `public/templates/Digital_Menu_Master_Template.xlsx` to Google Drive, open it with Google Sheets and choose **File → Save as Google Sheets**.
2. Rename the new sheet to `Digital_Menu_Master`. The tab is already named `Restaurants`.
3. Choose **File → Share → Publish to web**. Select the **Restaurants** tab and **Comma-separated values (.csv)**, then **Publish**.
4. Copy the link. It looks like `https://docs.google.com/spreadsheets/d/e/2PACX-…/pub?gid=0&single=true&output=csv`.

### 2. Create the customer template

1. Upload `public/templates/Restaurant_Digital_Menu_Template.xlsx` to Google Drive, open it with Google Sheets and choose **File → Save as Google Sheets**.
2. Rename it to `TEMPLATE_Digital_Menu` and keep it empty. The `Menu`, `Settings` and `Guide` tabs are ready to use.

Both templates can also be downloaded from the **New restaurant** tab of `/qr-generator`.

### 3. Deploy to Vercel

1. Push this folder to a Git repository and import it in Vercel. `vercel.json` already contains the build settings and the rewrites that make links such as `/menu/biryani-house` open directly.
2. Add these variables under **Settings → Environment Variables**:

| Variable | Value |
|---|---|
| `VITE_MASTER_SHEET_URL` | The published CSV link of the Restaurants tab |
| `VITE_SCRIPT_URL` | Optional. Web app link of the Google script, ending in `/exec` |
| `VITE_PUBLIC_BASE_URL` | Your live address, for example `https://yourmenu.vercel.app` |
| `VITE_REFRESH_INTERVAL` | How often an open menu re-checks its sheet, in milliseconds. Default `60000`, minimum `15000`, `0` turns it off |
| `VITE_PLATFORM_NAME` | Your product name, shown in "Powered by …" |

3. Deploy. Changing one of these variables later requires a redeploy; adding restaurants never does.

> **Settle on your domain before printing.** Every QR code contains `VITE_PUBLIC_BASE_URL`. If that domain stops working, every printed code stops working. A domain you own is safer than a `vercel.app` address, because you can move it to another host. The QR generator warns when this address looks wrong.

## Automatic customer sheets (recommended)

With a small Google script connected, adding a customer takes one step: type the name in `/qr-generator` → **Add customer**. The script creates the customer's Google Sheet, shares it for viewing, adds it to the master sheet, and the QR code appears.

### Connect the script (once)

1. Open your master Google Sheet and choose **Extensions → Apps Script**.
2. Delete the code shown there, paste all of `google-script/Code.gs`, and save.
3. Select **setup** in the toolbar, click **Run**, and allow access. Google warns that the app is unverified because you wrote it yourself: choose **Advanced → Go to project**.
4. The execution log shows a `VITE_MASTER_SHEET_URL=` line and your passcode. Put the line in `.env`, replacing the old one. Keep the passcode private and never put it in `.env`.
5. Choose **Deploy → New deployment → Web app**. Set **Execute as: Me** and **Who has access: Anyone**, then deploy.
6. Copy the web app link ending in `/exec` into `.env` as `VITE_SCRIPT_URL`.
7. Restart `npm run dev`. On Vercel, set both variables and redeploy.

After editing the script, use **Deploy → Manage deployments → Edit → New version**. This keeps the same link.

### Good to know

- Sheets created this way are read live, so an open menu shows changes within about a minute (`VITE_REFRESH_INTERVAL`).
- Each sheet is viewable by anyone who has its link, and the link is public. Only people you invite can edit. To let a customer edit, use **Share** in their sheet.
- The passcode is checked inside Google and saved in your browser after the first use. To change it, edit `PASSCODE` under Apps Script → **Project Settings → Script properties**.
- Some company Google accounts block "Anyone" sharing or web apps. Ask your admin or use a personal Gmail account.
- Google limits how often sheets can be read and does not publish a limit for these links. For a very busy restaurant, use a "Publish to web" link instead.

## How to Add a New Restaurant Without Redeployment

This is the manual way, without the script. With the script connected, open it from **Manual ways** in the QR generator.

1. Duplicate the customer Google Sheet template (**File → Make a copy**).
2. Rename it to the restaurant's name, for example `Biryani_House_Digital_Menu`.
3. Update the Menu worksheet with the dishes, prices, photos and offers.
4. Update the Settings worksheet with the name, colours, logo and contact details.
5. Publish the Menu worksheet: **File → Share → Publish to web → Menu → CSV → Publish**.
6. Publish the Settings worksheet in the same way. Select the **Settings** tab, not "Entire document".
7. Copy both published URLs. They differ in the `gid` number.
8. Open `/qr-generator` on your live site and choose **New restaurant**.
9. Enter the restaurant name and check the suggested slug. The slug is permanent.
10. Paste both sheet URLs.
11. Click **Validate Sheet Links** and fix anything it reports. **Open draft menu** shows how the menu will look.
12. Click **Generate Master Sheet Row**, then **Copy Master Sheet Row**.
13. In `Digital_Menu_Master` → `Restaurants`, click the first empty cell in column A and paste. The app cannot do this for you.
14. Wait about 5 minutes for Google to publish the change, then click **Refresh**.
15. Choose **Registered** and select the restaurant. Its status must be "Registered — Found in master sheet".
16. The permanent QR code appears.
17. Download the PNG or SVG, or print the A4 poster or table standee, and deliver it to the restaurant.
18. Scan the printed code with a phone and check that it opens the correct menu.
19. Check the name, logo, prices and phone number, and confirm that no other restaurant's data appears.
20. Change one price in the customer sheet and confirm that only this menu updates after a few minutes.

## Everyday changes

| To do this | Change this | New QR code? |
|---|---|---|
| Change prices, dishes, photos or offers | The restaurant's Menu tab | No |
| Mark a dish sold out | `available` → `FALSE` | No |
| Change colours, logo or hours | The restaurant's Settings tab | No |
| Switch a restaurant off or on | `active` in the master sheet | No |
| Move a restaurant to a new Google Sheet | `menu_sheet_url` and `settings_sheet_url` in the master sheet. Keep the slug | No |
| Change a slug or your domain | Avoid this | **Yes** |

## How quickly changes appear

Sheets created by the script are read live, so changes appear within about a minute. The rest of this section is about "Publish to web" links.

**Usually within about 5 minutes, sometimes longer.** Google caches published CSV files for about 5 minutes, and nothing in this app can shorten that. On top of that:

- An open menu re-checks its own sheets every `VITE_REFRESH_INTERVAL`, only while the page is visible.
- It re-checks the master sheet at most every 5 minutes, so switching a restaurant off can take around 10 minutes to reach menus that are already open.
- **Refresh menu** checks everything immediately, but still receives Google's cached copy.

"Last updated" is the last time the app successfully read the sheets, not the last time someone edited them.

## Sheet reference

Column order does not matter. Capital letters and spaces in headers are accepted (`Item Name` = `item_name`). Yes/no cells accept `TRUE/FALSE`, `YES/NO` and `1/0`.

### Restaurants (master sheet)

| Column | Notes |
|---|---|
| `id` | A number for your own reference |
| `restaurant_name` | Shown in the QR generator and on QR labels |
| `slug` | Lowercase letters, numbers and hyphens. Must be unique |
| `menu_sheet_url`, `settings_sheet_url` | Google Sheets CSV links only |
| `active` | Must be `TRUE` for the menu to open. Blank counts as off |

If two rows share a slug, **that menu is blocked** until you fix it, because either row could be the wrong restaurant. The QR generator lists duplicates and other problems.

### Menu

| Column | Notes |
|---|---|
| `id` | Optional. Repeated ids are handled |
| `category` | Groups dishes. Categories appear in the order of their first dish |
| `item_name` | Required. Rows without a name are skipped |
| `description` | Optional |
| `price` | `249`, `₹249` and `1,299.50` all work. If unreadable, guests see "Ask for price" |
| `original_price` | Shown crossed out, only when higher than `price` |
| `image_url` | A public `https://` image. Google Drive links work if shared with "Anyone with the link". A placeholder is used if missing or broken |
| `food_type` | `VEG`, `NON_VEG` or `EGG`. Anything else shows no symbol |
| `available` | `FALSE` shows "Sold out". Blank counts as available |
| `offer` | Short badge text such as `15% OFF`. It does not change the price |
| `is_bestseller` | `TRUE` adds a badge and lists the dish under Bestsellers while available |
| `sort_order` | Lower numbers come first. Blank goes last |

The food type filter shows only the types a menu contains.

### Settings

All keys are optional except `restaurant_name`, which is strongly recommended.

| Key | Notes |
|---|---|
| `restaurant_name`, `tagline`, `footer_text` | Text |
| `logo_url`, `banner_url` | Public image links. A square logo and a wide banner work best |
| `primary_color`, `secondary_color` | Hex colours such as `#B45309`. A near-black secondary colour gives a dark menu. Text colours are adjusted to stay readable |
| `currency_symbol` | Default `₹` |
| `offer_banner` | Hidden when empty |
| `address`, `phone`, `whatsapp`, `instagram_url` | Hidden when empty. WhatsApp needs the country code, for example `919800000000` |
| `opening_time`, `closing_time` | Shown exactly as written |
| `show_unavailable_items`, `show_bestsellers`, `show_search` | `TRUE` or `FALSE`. Default `TRUE` |

## Direct-sheet QR codes

The **Direct-sheet QR** tab creates a `/quick-menu?menu=…&settings=…` address that contains the sheet links themselves and needs no master sheet row. Prefer registered restaurants for customers, because with a direct-sheet QR:

- Changing either sheet link requires a new QR code.
- The address is long, so the code is denser and harder to scan when small.
- There is no central on/off switch.

## Security and limitations

- **Published sheets are public.** Anyone with a CSV link can read that tab.
- **The master sheet is public too.** Its link is inside the website's code, so anyone, including competitors, can find the list of your restaurants and their sheet links.
- Never put passwords, private phone numbers, costs, contracts or other confidential information in any of these sheets.
- **`/qr-generator` is not a secure admin area.** Anyone who knows the address can open it and see your restaurant list. Adding a customer needs your passcode, which the Google script checks.
- The website itself cannot write to Google Sheets. Only your Google script can, and it can only add customers.
- Who may edit a sheet is controlled only through Google Sheets sharing. Give each restaurant edit access to its own sheet, and nobody else access to the master sheet.
- Anyone can build a `/quick-menu` link that shows their own sheet on your domain. Sheet text is shown as plain text, so it cannot run code.
- `VITE_` variables are public. Never put keys or credentials in them.
- The app depends on Google keeping published CSV links available and may be slowed by Google during heavy traffic.
- If you later need secure onboarding, private data or restaurant logins, add an authenticated backend.

### How restaurants are kept apart

- A menu is loaded only from the two links in the row whose slug matches exactly.
- Unknown, inactive and duplicate slugs show a message. No other restaurant is ever used as a fallback.
- Changing restaurant clears the previous data in the same render, cancels its requests and ignores late answers.
- If a refresh fails, only that restaurant's own earlier data stays visible, with a notice.
- The offline copy in the guest's browser is saved per slug, expires after 24 hours and is deleted when the restaurant is switched off.
- Only Google Sheets CSV links are fetched. `vercel.json` also restricts connections to Google.

## Troubleshooting

| Problem | Likely cause |
|---|---|
| "We couldn't find this restaurant" | The slug is misspelled or missing in the master sheet, or Google has not published the new row yet |
| "This menu is currently unavailable" | `active` is not `TRUE`, or the slug is used twice |
| "The menu is taking a break" | A tab is no longer published, a link is wrong, or Google is unreachable. Check the links in the QR generator |
| "missing column item_name" | The Settings link was pasted as the Menu link, the whole document was published, or a header was renamed |
| Phone number lost its `+` | Format the `value` column as plain text |
| A photo does not appear | The link opens a web page instead of an image, or the Drive file is not shared publicly |
| Photos load slowly | Use images around 800 px wide, below 200 KB |

## For developers

```bash
npm run dev      # development server
npm run lint     # ESLint
npm test         # unit and isolation tests
npm run build    # production build in dist/
npm run check    # lint, test and build
```

To use your own sheet locally, copy `.env.example` to `.env` and fill it in.

```
src/
  components/   Menu and QR generator UI
  pages/        One file per route
  hooks/        useRestaurantMenu, useRestaurantRegistry
  services/     Sheet download, registry lookup, QR codes, offline copy
  utils/        Normalizing, validation, theme and formatting
google-script/    Script that creates customer sheets
public/templates/ Excel templates to open with Google Sheets
tests/            Normalizing, QR decoding and restaurant isolation
```

`useRestaurantMenu(slug)` returns `restaurant`, `menuItems`, `settings`, `loading`, `refreshing`, `error`, `lastUpdated` and `refresh`.
