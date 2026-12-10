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

## Save to a file (on this computer or in Google Drive)
Your budget is always kept on the device. On **Sync** you can also keep it in a file you choose:
- **A file on this computer**: *Create a new file* suggests `Documents/Family Budget/family-budget.json`. Every change is saved into it a moment later.
- **Google Drive, shared with your spouse**: install **Google Drive for desktop**, save the file in a Drive folder, share that folder, and each of you
  chooses *Use an existing file* and picks the same file. Both people's edits are merged, so nothing gets overwritten.

Where it works:
- **Family Budget app for Windows or Mac**: remembers the file and opens it every time. It also notices changes saved by your spouse's copy.
- **Chrome or Edge on a computer**: the same, but after the browser restarts it asks once to use the file again (tap **Reconnect**).
- **Phones, Firefox and Safari**: these can't keep a file open, so use **Open budget file**, make your changes, then **Save budget file**.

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
