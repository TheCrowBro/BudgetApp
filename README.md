# Family Budget

A private budget app that runs in your browser on Windows and Android. It has no server and no account, and it makes no outside connections.
Your data is stored in the browser on each device and in one shared file, `family-budget.json`, in Google Drive.

## Files
- `index.html`: the whole app, including the built-in Chase PDF reader
- `manifest.json`, `icon*`, `sw.js`: let it install as an app and work offline (only when it's served over https)
- `desktop/`, `package.json`: the Windows and Mac app (Electron). `npm install` then `npm start` runs it.
  The installers are built by GitHub Actions (`.github/workflows/desktop.yml`): bump `version` in `package.json` and push a tag such as `v1.2.0`.

## Get it
- **Phone or any browser:** https://thecrowbro.github.io/BudgetApp/ (in Chrome: ⋮ → Add to Home screen → Install).
- **Windows:** download `Family-Budget-Setup.exe` from the [latest release](https://github.com/TheCrowBro/BudgetApp/releases/latest) and run it.
  Windows may say "Windows protected your PC" because the installer isn't code-signed: click **More info → Run anyway**. It updates itself.
- **Mac:** download `Family-Budget.dmg` from the [latest release](https://github.com/TheCrowBro/BudgetApp/releases/latest) and drag the app to Applications.
  The first time, macOS blocks it because it isn't signed by Apple: open **System Settings → Privacy & Security** and click **Open Anyway**.
  To update on a Mac, download the new version the same way.

The desktop app keeps its own data, separate from the browser's. To see the same budget everywhere, link every copy to the
same `family-budget.json` file in Google Drive (below).

## Share with your spouse (Google Drive)
1. Install **Google Drive for desktop** so Drive shows up as a drive letter (for example `G:\My Drive`).
2. In the app, go to **Sync → Create shared file** and save `family-budget.json` in a Drive folder.
3. Share that Drive folder with your spouse.
4. On each other device, go to **Sync → Link existing file** and pick the same file.
   - Desktop Chrome/Edge: the app saves to the file automatically and picks up the other person's changes when you return to the window.
   - Android: tap **Open shared file** (choose it from Drive), make your changes, then tap **Save shared file** and choose Drive.
     Both people's edits are merged, so nothing gets overwritten.

## Importing Chase statements
- **PDF**: the monthly statement from chase.com → Statements.
- **CSV** (most reliable): chase.com → Activity → Download → CSV.
- **Paste**: open the PDF, press Ctrl+A, copy, and paste into the Import screen.
If you import the same statement twice, the duplicate transactions are skipped.

## Categories
When you change a transaction's category, the app remembers it for that store. It updates past purchases from that store and uses the same category for future imports.

## Plan a purchase
On the **Plans** tab, add something you're saving for with its price and either a month to buy it by or an amount to set aside each month.
The app compares this with what you usually have left over (income minus spending, averaged over the last 3 full months) and tells you
whether it fits, how much to set aside, and when you can buy it. Tap **Add savings** whenever you put money towards it, and **Bought it** when it's done.

## Find unnecessary purchases
The **Find unnecessary purchases** button (on Insights and Spending) lists purchases worth a second look: possible double charges, fees and
interest, buys much bigger than usual at a store, delivery orders, subscriptions and small frequent habits. Groceries, bills, gas and health are
never flagged. Tap **Needed it** to hide one or **Not needed** to keep it on the list. Plans show how much sooner you could buy if you cut them.
