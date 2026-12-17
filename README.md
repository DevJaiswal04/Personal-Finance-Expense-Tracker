# SpendWise — Personal Finance & Expense Tracker

SpendWise is a responsive, browser-based personal finance dashboard built with **HTML5, CSS3 and vanilla JavaScript**. It helps users record income and expenses, manage monthly budgets, understand category-wise spending and track savings.

## Highlights

- **Income and expense tracking:** Create, edit and delete transactions with date, amount, type and category.
- **Monthly budget management:** Set a separate budget for each month and see remaining funds, usage percentage and overspending warnings.
- **Category-wise reports:** Review expense totals and each category's share of monthly spending.
- **Savings calculation:** Automatically calculate monthly net savings, savings rate and overall net balance.
- **Savings goal:** Set a target and track progress using overall net savings.
- **Six-month trend chart:** Compare income and expenses across the six months ending with the selected month.
- **Search and filters:** Search descriptions and filter by transaction type and category.
- **CSV export:** Download transactions for the selected month in spreadsheet-friendly CSV format.
- **Persistent storage:** Save transactions, monthly budgets and the savings target in browser `localStorage`.
- **Responsive interface:** Designed for desktop, tablet and mobile screens.
- **INR formatting:** Uses Indian currency formatting (`₹`).

## Tech stack

| Technology | Use |
|---|---|
| HTML5 | Semantic application structure and forms |
| CSS3 | Responsive layout, dashboard styling and visual states |
| JavaScript (ES6+) | Transaction logic, calculations, charts and CSV export |
| Browser Local Storage | Local persistence without a backend |

No framework, build tool, package installation, API key or backend server is required.

## Run locally

1. Download or clone this repository.
2. Open the project folder in VS Code or another editor.
3. Open `index.html` in a modern browser. For local development, you can also use the VS Code **Live Server** extension.

## Deploy with GitHub Pages

1. Create a GitHub repository, e.g. `personal-finance-expense-tracker`.
2. Upload the contents of this folder to the repository root (so `index.html` is at the root).
3. Open **Settings → Pages**.
4. Under **Build and deployment**, choose **Deploy from a branch**.
5. Select the `main` branch and `/ (root)`, then save.
6. Wait for GitHub Pages to publish the site. The URL appears in the Pages settings.

## Project structure

```text
Personal-Finance-Expense-Tracker/
├── index.html          # Dashboard, dialogs and semantic page structure
├── style.css           # Design system and responsive styles
├── app.js              # App logic, storage, calculations and export
├── README.md           # Setup, features and documentation
├── LICENSE             # MIT license
├── .gitignore          # Common local/editor files
└── CONTRIBUTING.md     # Contribution and testing guide
```

## Core calculations

- **Monthly savings** = Income in selected month − Expenses in selected month.
- **Savings rate** = (Monthly savings ÷ Monthly income) × 100. If income is zero, the rate is shown as 0%.
- **Overall net balance** = All recorded income − All recorded expenses.
- **Budget remaining** = max(0, Monthly budget − Monthly expenses).
- **Savings goal progress** = max(0, Overall net balance) ÷ Savings target × 100%, capped visually at 100%.

## Data storage and privacy

This is a client-side learning project. Transactions, budgets and the savings target are stored in the current browser's `localStorage`. Data is not synced between browsers or devices. Clearing browser site data can erase it. The app does not connect to banks or financial institutions. Do not enter banking passwords, card numbers or other sensitive credentials.

There is no authentication or cloud backup in this version. Anyone with access to the same browser profile may be able to access its locally stored data.

## Manual test checklist

- [ ] Add an income transaction and confirm the income and balance cards update.
- [ ] Add an expense and confirm the expense, savings and category report update.
- [ ] Edit a transaction and verify the updated values are reflected.
- [ ] Delete a transaction and confirm it disappears from the list and totals.
- [ ] Change the selected month and confirm monthly summaries update.
- [ ] Set a budget and test both normal and over-budget states.
- [ ] Set a savings goal and confirm progress updates with net balance.
- [ ] Search transactions and apply type/category filters.
- [ ] Export the selected month's transactions to CSV.
- [ ] Refresh the page and confirm locally stored data remains.

## Known limitations

- Data is local to one browser profile; there is no account system, server database or cross-device synchronization.
- The chart is drawn with the browser Canvas API and does not use a charting library.
- The app is a personal tracking aid, not a bank-connected accounting system or financial advice service.
- CSV export is available; PDF statement generation and recurring transaction automation are possible future enhancements.

## Future roadmap

- Optional backend with secure authentication and encrypted cloud synchronization.
- Recurring transactions and custom user-defined categories.
- Downloadable PDF statements and richer analytics.
- Multi-currency support and import from bank-provided CSV files.
- Automated unit and end-to-end tests.

## Interview talking points

1. **State and persistence:** Explain how transactions and budgets are loaded from and saved to `localStorage`.
2. **Derived data:** Explain why totals and category reports are calculated from the transaction list instead of storing duplicate totals.
3. **Filtering:** Explain how month, type, category and text search are combined before rendering.
4. **Data safety:** Explain input validation, HTML escaping for user-entered text and storage error handling.
5. **Trade-offs:** Explain why a no-backend architecture is easy to deploy but does not provide authentication or multi-device sync.

## License

Released under the MIT License. See [LICENSE](LICENSE).
