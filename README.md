# Budgie Budget

A private budget app at **https://budgie.crowmade.app** that runs in your browser on Windows and Android. It has no server and no account, and it makes no outside connections.
Your data is stored in the browser on each device and in one shared file, `family-budget.json`, in Google Drive.

## Files
- `index.html`: the whole app, including the built-in PDF statement reader
- `manifest.json`, `icon*`, `sw.js`: let it install as an app and work offline (only when it's served over https)
- `desktop/`, `package.json`: the Windows and Mac app (Electron). `npm install` then `npm start` runs it.
  The installers are built by GitHub Actions (`.github/workflows/desktop.yml`): bump `version` in `package.json` and push a tag such as `v1.2.0`.
  The website is published with `tools/deploy-site.sh` (a Cloudflare Worker at budgie.crowmade.app). It also serves the
  downloads and the Windows app's updates at budgie.crowmade.app/download/.

## Get it
- **Phone or any browser:** https://budgie.crowmade.app (in Chrome: ⋮ → Add to Home screen → Install).
- **Windows:** download https://budgie.crowmade.app/download/windows and run it.
  Windows may say "Windows protected your PC" because the installer isn't code-signed: click **More info → Run anyway**. It updates itself.
- **Mac:** download https://budgie.crowmade.app/download/mac and drag the app to Applications.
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
- **Budgie Budget app for Windows or Mac**: remembers the file and opens it every time. It also notices changes saved by your spouse's copy.
- **Chrome or Edge on a computer**: the same, but after the browser restarts it asks once to use the file again (tap **Reconnect**).
- **Phones, Firefox and Safari**: these can't keep a file open, so use **Open budget file**, make your changes, then **Save budget file**.

## Importing statements
- **CSV** (most reliable): on the bank's website, open the account's activity and choose Download/Export → CSV. The app recognises the
  layouts of Chase, Bank of America, Wells Fargo (even its header-less CSV), Citi, Capital One and Capital One 360, American Express,
  Discover, Apple Card, U.S. Bank, PNC, Truist, TD Bank, Ally, Charles Schwab, USAA, Navy Federal, Barclays and Synchrony, and reads most
  credit unions' CSVs too. It handles separate debit/credit columns, "Debit"/"Credit" type columns, either sign convention, $ and (12.00)
  amounts, summary lines above the table, and skips pending lines.
- **OFX / QFX** (the Quicken / Microsoft Money download most banks offer).
- **PDF statements**: the monthly card or checking statement from the same banks. It finds the statement dates, the balance, and which
  lines are money in or out.
- **Paste**: open a PDF, press Ctrl+A, copy, and paste into the Import screen.
**Several at once:** choose or drop as many files as you like (say a year of monthly PDFs, or a CSV and a PDF together). One screen lists
them all with their bank and month, the number of new purchases in each, and any month missing between them. Tap **Check** to look through one file,
then import them all with one button. A purchase in two files from the same bank (the month's CSV and its PDF) is added once.
If you import the same statement twice, the duplicate transactions are skipped. If the statement shows a balance, the app can update one of your
accounts with it.

## Paychecks and pay stubs
Every income in the household lives on the **Paychecks** page: both jobs, side jobs, rent, anything else. Upload a pay stub (PDF, or paste its text) and Budgie reads the gross pay, each tax (federal, state, local, Social Security, Medicare, state disability), each deduction (401(k), Roth, HSA, FSA, medical, dental, vision, other) and the take-home, then shows where each paycheck goes over a year. It's tested on made-up stubs in the layouts of ADP, Paychex, Gusto, Workday and a plain small-business stub. Photos are read on the device too, with Tesseract (Apache-2.0, in `ocr/`): its 7 MB of files load the first time someone picks a photo and are then cached; the photo itself never leaves the device. Every income can be changed by hand (the pencil, or **Settings**).

Each new year Budgie asks once whether anything changed: a raise, new withholding, new benefits. Answer per income with *No change*, *New pay stub* or *Edit*.

## Taxes
**Settings** or **Taxes**: the state you live in, city and local income tax, filing status, children and dependents. The Taxes page estimates the year: your federal bracket (with a chart of where you sit), effective rate, state and local tax, Social Security and Medicare, self-employment tax on business profit, the child tax credit, and whether you're heading for a refund or a bill, from paycheck withholding plus the tax payments you log (business quarterly payments count automatically). It uses the IRS 2026 and 2027 brackets and each state's published 2026 rates. It's a planning estimate, not tax advice.

## Pay tools
On **Paychecks**: what a raise really adds per paycheck, a 401(k) slider (take-home vs. saving, with the yearly limit), a bonus estimator (22% federal withholding vs. your bracket), the employer match tracker (warns when you leave match money behind), paydays and extra-paycheck months (also on the Bills calendar), a fair share of the month's spending between the two of you (by income or half each), and an alert when a new pay stub differs from the last.

## Tax tools
On **Taxes**: a W-4 helper (how much extra or less to withhold per paycheck), standard deduction vs. itemizing (property tax, mortgage interest, donations, with the 2026 SALT cap), a refund planner that sends the refund to your plans when it lands, a donations log and a child care log (with the 2026 child care credit), an HSA tracker (limits, room left, receipts to pay yourself back), "what if we moved" to another state, and a checklist of forms and deadlines for the return.

## Health plans, retirement, kids, monthly recap
- **Health plans:** compare your employer's plans by real yearly cost for a healthy, average, your-guess and bad year.
- **Retirement:** a projection in today's dollars from your 401(k)s, match and other savings.
- **Kids:** allowance (added automatically each payday), chores with a value, spending and a savings goal per child.
- **Monthly recap:** one page per month to save as a PDF.

## Keeping your budget safe

- The app asks the browser to keep its data even when space runs low (browsers that agree say so on the Sync tab). Installed apps (Add to Home Screen) are kept most reliably.
- If nothing is saved outside the browser, Home shows a backup reminder: after a week of real use with no backup, then whenever the last backup is over 30 days old. Saving to a file or Google Drive stops it, and it can be turned off in Settings.

## Help and what's new

- Settings → Help has **Report a problem**, which opens an email to support@crowmade.app with the app version and browser filled in, and none of the budget.
- After an update, a short note lists what's new (once per version; can be turned off in Settings, and reopened from Settings → Help).

## Quiet settings
Settings → *Reminders, pop-ups and cards*: switch off any reminder, pop-up or Home card you find annoying (16 of them), or all at once.

## Past years
When a new year starts, last year folds away but keeps working for you:
- **Spending** with "All months" shows this year in full and each earlier year as one line (transactions, total, top categories), opened with a tap.
- **Home**, January to March: a short card on last year (spent, income, left over, where most of it went), linked to its full summary.
- **Home**, all year: a heads-up when next month cost much more last year (Christmas, insurance, back to school), with what it went on.
- **Home**: each month's spending shows the same month last year. **Year in review** compares every month and category with the year before.
- **Monthly budgets** show last year's monthly average next to the 3-month average. Month pickers group months by year.

## Find duplicates
On **Spending**, **Find duplicates** lists purchases that look charged or imported twice: the same store and amount within 3 days,
or the same statement line from two imports. Subscriptions, phone, internet, other bills and anything charged on a regular
schedule are left out; stores such as Amazon, Costco and the supermarket are always checked. Delete the extra one, or mark
**Not a duplicate** and it won't be shown again.

## Look
The design follows the tokens of Astryx, Meta's open-source design system (its "Butter" theme: cream surfaces, soft shadows,
the Outfit typeface), recoloured after a budgie. Outfit is included under the SIL Open Font License (`fonts/OFL-Outfit.txt`).

## Categories
When you change a transaction's category, the app remembers it for that store. It updates past purchases from that store and uses the same category for future imports.

## Plan a purchase
On the **Plans** tab, add something you're saving for with its price and either a month to buy it by or an amount to set aside each month.
The app compares this with what you usually have left over (income minus spending, averaged over the last 3 full months) and tells you
whether it fits, how much to set aside, and when you can buy it. Tap **Add savings** whenever you put money towards it, and **Bought it** when it's done.

## Safe to spend
Home shows one number: what's left this month after what you've spent, this month's bills that aren't in your purchases (paid from the bank, or
still to come), and the money set aside for plans and yearly costs. It also shows about how much that is per day.

## Bills
**Bills** shows a calendar and the next 30 days. Add bills yourself or add the repeating charges the app finds. A bill counts as paid when a
purchase from the same store for about the same amount appears near its due date (or tick it by hand; autopay bills count as paid on the day).
**Turn on reminders** for a reminder 2 days before, whenever the app is open, and **Add to my calendar** for a calendar file with every bill and
its reminder (Google Calendar, Outlook, Apple Calendar).

## Yearly and irregular costs
Under **Plans**: car insurance, Christmas, birthdays… The app works out what to set aside each month. **Paid it** starts the next round.

## Accounts, net worth and debt payoff
**Accounts** (under More on a phone): checking, savings, investments, cards and loans. Update the balances once a month to see net worth over
time. With interest rates and minimum payments, the debt payoff plan shows your debt-free date and interest, paying the highest interest first
or the smallest balance first, with any extra amount you choose.

## Split, tags and refunds
Edit a purchase to **Split** it into parts with their own categories, add **tags** (e.g. "Vacation 2027") to total up a trip or project, and link a
refund to the purchase it refunds.

## Weekly check-in
Five minutes, once a week, from the card on Home: check new purchases, anything odd, budgets, what's coming up, and one win. It keeps a streak.

## Password
**Sync → Set a password** encrypts the budget file and backups (AES-256, with a key made from the password). Share the password with your
spouse in person. If you both forget it, the file can't be opened. Data inside the app on each device is not encrypted.

## Google Drive sync on phones and browsers
On the **Sync** tab choose **Google Drive**: sign in with Google, then create the shared budget file or pick the one your
household already uses. Every change is saved to it, and changes from the other phones arrive by themselves. The app asks only for
access to files it made or that you pick (`drive.file`). Google Cloud project "Budgie Budget": the OAuth client allows only
https://budgie.crowmade.app, and the Picker API key works only from that address (`GDRIVE` in `index.html`).

## Freelance business
**Business** keeps a freelancer's money apart: client payments (they also count as household income), business purchases (tick
**Business expense** on a purchase, and **Always for this store** to mark that store's future imports too), and business miles.
It shows profit, money to set aside for tax (a % you choose), the four US quarterly estimated-tax dates with what to pay, and
downloads a CSV for your accountant. Business purchases show as one *Business* category in household spending. Not tax advice.

## Price rises, budget pace and fun money
- **Price went up**: flags a bill or subscription that now costs more than it used to.
- **Budget heads-up**: Home warns when a category is ahead of pace or over budget (and a reminder, if reminders are on).
- **Fun money**: set a monthly allowance for each person under **Income**, mark purchases as fun money, and Home shows what's left.

## Emergency fund
On **Accounts**: how many months of essentials your savings and cash accounts cover, against a goal of 3 to 12 months.

## What if…?
Try cutting categories, cancelling subscriptions or earning more, and see the new left-over amount, Safe to spend, debt-free date and plan
dates. **Make these my budgets** turns the cuts into budgets.

## Year in review and tax export
**Year**: income, spending, savings rate, each category against last year, and the top 10 stores. The tax export downloads a CSV of the
categories and tags you tick (tag donations *charity*, medical costs *medical*…).

## Receipts and quick add
- Edit a purchase to add a **receipt photo**. Photos are shrunk on the device and kept in your budget file.
- **Quick add**: in *Add a purchase*, paste a bank text or email to fill it in. With the app installed on Android, **Share** a bank text to
  Budgie Budget to do the same.

## Find unnecessary purchases
The **Find unnecessary purchases** button (on Insights and Spending) lists purchases worth a second look: possible double charges, fees and
interest, buys much bigger than usual at a store, delivery orders, subscriptions and small frequent habits. Groceries, bills, gas and health are
never flagged. Tap **Needed it** to hide one or **Not needed** to keep it on the list. Plans show how much sooner you could buy if you cut them.
