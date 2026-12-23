# MoneyMate – Income & Expense Tracker

A responsive personal finance tracker built with **HTML5, CSS3 and Vanilla JavaScript**. It follows the Milestone Project 1 requirements and does not use React or any JavaScript framework.

## Features
- Add income and expense transactions with description, amount, type, category and date.
- Automatically calculate total income, total expenses and available balance.
- Delete individual transactions or clear all transactions.
- Validate required fields and positive amounts.
- Save transactions in browser `localStorage`, so they remain after refreshing the page in the same browser.
- Search by description/category and filter by income or expense.
- Category-wise expense breakdown.
- Dark/light mode toggle.
- Export transactions to a CSV file.
- Responsive layout for mobile, tablet and desktop.

## Project files
- `index.html` – page structure and form.
- `style.css` – styling and responsive layout.
- `script.js` – validation, calculations, DOM updates, filters, CSV export and localStorage.

## How to run
1. Download and extract `Income_Expense_Tracker.zip`.
2. Open the extracted `income_expense_tracker` folder.
3. Double-click `index.html` to open it in Chrome, Edge or Firefox.

**Recommended:** Open the folder in Visual Studio Code and use the **Live Server** extension:
1. Open VS Code.
2. Select **File → Open Folder** and choose `income_expense_tracker`.
3. Install the extension named **Live Server** if it is not installed.
4. Right-click `index.html` and select **Open with Live Server**.
5. The project opens in your browser, usually at an address such as `http://127.0.0.1:5500`.

No npm install, database, backend or internet connection is required for the app's core features. The Google Font may use an internet connection; the page still works with a fallback font if offline.

## How to test
1. Add an income transaction: description `Part-time salary`, amount `5000`, type `Income`, category `Salary`, and today's date.
2. Add an expense transaction: description `Food`, amount `500`, type `Expense`, category `Food`, and today's date.
3. Confirm the dashboard shows income ₹5,000, expenses ₹500 and balance ₹4,500.
4. Refresh the browser. The transactions should still be present.
5. Try submitting an empty description or amount `0` to see validation.
6. Search for `Food`, then test the type filter.
7. Delete one transaction and confirm the summary changes.
8. Click **Export CSV** to download the transaction data.
9. Toggle dark mode and resize the browser to test responsiveness.

## Important note
Transactions are stored in the browser's local storage on the current device/browser. Clearing browser site data or using a different browser/device may remove or not show those saved entries. This is a learning project, not a secure banking application.

## AI assistance disclosure
AI assistance was used to help plan the project structure, generate an initial implementation, and prepare explanations/documentation. The code should be reviewed, tested and understood by the student before submission, as required by the project brief.

## Suggested Git commits
- `Create HTML structure for MoneyMate tracker`
- `Add responsive dashboard styling`
- `Implement transaction form and validation`
- `Add localStorage and summary calculations`
- `Add search, filter and CSV export`
- `Write project README and testing steps`
