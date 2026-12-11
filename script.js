
// ======================================
// INCOME & EXPENSE TRACKER
// JavaScript Functionality
// ======================================

// 1. Get HTML elements
const transactionForm = document.getElementById("transaction-form");

const descriptionInput = document.getElementById("description");
const amountInput = document.getElementById("amount");
const typeInput = document.getElementById("type");
const categoryInput = document.getElementById("category");
const dateInput = document.getElementById("date");

const totalIncomeElement = document.getElementById("total-income");
const totalExpensesElement = document.getElementById("total-expenses");
const balanceElement = document.getElementById("balance");

const transactionList = document.getElementById("transaction-list");
const errorMessage = document.getElementById("error-message");

// 2. Store transactions in an array
let transactions = [];

try {
    transactions = JSON.parse(
        localStorage.getItem("transactions")
    ) || [];
} catch (error) {
    transactions = [];
}

// Check whether saved data is valid
if (!Array.isArray(transactions)) {
    transactions = [];
}

// 3. Format amount into Indian currency
const formatCurrency = (amount) => {
    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR"
    }).format(amount);
};

// 4. Save transactions in localStorage
const saveTransactions = () => {
    localStorage.setItem(
        "transactions",
        JSON.stringify(transactions)
    );
};

// 5. Create a transaction filter
const filterSelect = document.createElement("select");

filterSelect.id = "transaction-filter";
filterSelect.setAttribute("aria-label", "Filter transactions");

const filterOptions = [
    { value: "all", text: "All Transactions" },
    { value: "income", text: "Income Only" },
    { value: "expense", text: "Expenses Only" }
];

filterOptions.forEach((optionData) => {
    const option = document.createElement("option");
    option.value = optionData.value;
    option.textContent = optionData.text;
    filterSelect.appendChild(option);
});

transactionList.parentElement.insertBefore(
    filterSelect,
    transactionList
);

// 6. Add a new transaction
transactionForm.addEventListener("submit", (event) => {

    event.preventDefault();

    const description = descriptionInput.value.trim();
    const amount = Number(amountInput.value);
    const type = typeInput.value;
    const category = categoryInput.value.trim();
    const date = dateInput.value;

    // Validate user inputs
    if (
        !description ||
        !category ||
        !date ||
        !type ||
        !Number.isFinite(amount) ||
        amount <= 0
    ) {
        errorMessage.textContent =
            "Please fill all fields and enter a positive amount.";
        return;
    }

    if (type !== "income" && type !== "expense") {
        errorMessage.textContent = "Please select a valid transaction type.";
        return;
    }

    // Create transaction object
    const transaction = {
        id: Date.now().toString() + Math.random().toString(16).slice(2),
        description,
        amount,
        type,
        category,
        date
    };

    // Add transaction to array
    transactions.push(transaction);

    // Save data
    saveTransactions();

    // Update the website
    updateDashboard();

    // Clear form
    transactionForm.reset();

    errorMessage.textContent = "";
});

// 7. Calculate income, expenses and balance
const updateSummary = () => {

    const totalIncome = transactions
        .filter((item) => item.type === "income")
        .reduce((total, item) => total + item.amount, 0);

    const totalExpenses = transactions
        .filter((item) => item.type === "expense")
        .reduce((total, item) => total + item.amount, 0);

    const balance = totalIncome - totalExpenses;

    totalIncomeElement.textContent =
        formatCurrency(totalIncome);

    totalExpensesElement.textContent =
        formatCurrency(totalExpenses);

    balanceElement.textContent =
        formatCurrency(balance);
};

// 8. Display transaction history
const displayTransactions = () => {

    transactionList.innerHTML = "";

    // Filter transactions
    const selectedFilter = filterSelect.value;

    const filteredTransactions = transactions.filter((item) => {
        return selectedFilter === "all" ||
            item.type === selectedFilter;
    });

    // Show empty message
    if (filteredTransactions.length === 0) {

        const emptyMessage = document.createElement("p");
        emptyMessage.id = "empty-message";

        emptyMessage.textContent =
            transactions.length === 0
                ? "No transactions yet. Add your first transaction!"
                : "No transactions found for this filter.";

        transactionList.appendChild(emptyMessage);
        return;
    }

    // Display each transaction
    filteredTransactions.forEach((item) => {

        const transactionItem = document.createElement("div");

        transactionItem.className =
            `transaction-item ${item.type}`;

        const details = document.createElement("div");
        details.className = "transaction-details";

        const title = document.createElement("h3");
        title.textContent = item.description;

        const information = document.createElement("p");
        information.textContent =
            `${item.category} | ${item.date}`;

        details.appendChild(title);
        details.appendChild(information);

        const amount = document.createElement("span");
        amount.className = "transaction-amount";

        const sign = item.type === "income" ? "+" : "-";

        amount.textContent =
            `${sign}${formatCurrency(item.amount)}`;

        // Delete button
        const deleteButton = document.createElement("button");

        deleteButton.textContent = "Delete";
        deleteButton.className = "delete-button";

        deleteButton.setAttribute(
            "aria-label",
            `Delete ${item.description}`
        );

        deleteButton.addEventListener("click", () => {
            deleteTransaction(item.id);
        });

        transactionItem.appendChild(details);
        transactionItem.appendChild(amount);
        transactionItem.appendChild(deleteButton);

        transactionList.appendChild(transactionItem);
    });
};

// 9. Delete a transaction
const deleteTransaction = (id) => {

    transactions = transactions.filter(
        (item) => item.id !== id
    );

    saveTransactions();

    updateDashboard();
};

// 10. Update the complete dashboard
const updateDashboard = () => {
    updateSummary();
    displayTransactions();
};

// 11. Filter transactions
filterSelect.addEventListener("change", displayTransactions);

// 12. Set today's date automatically
dateInput.value = new Date().toLocaleDateString("en-CA");

// 13. Display saved transactions when page opens
updateDashboard();
