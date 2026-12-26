const monthlyBudget = 10000;

async function loadExpenses() {
    try {
        const response = await fetch("/api/expenses");

        if (!response.ok) {
            throw new Error("Unable to load expenses");
        }

        const expenses = await response.json();
        updateDashboard(expenses);

    } catch (error) {
        console.error(error);
        alert("Could not load expenses. Please refresh the page.");
    }
}

async function addExpense() {
    const nameInput = document.getElementById("name");
    const amountInput = document.getElementById("amount");

    const name = nameInput.value.trim();
    const amount = Number(amountInput.value);

    if (!name || !Number.isFinite(amount) || amount <= 0) {
        alert("Please enter valid expense details!");
        return;
    }

    try {
        const response = await fetch("/api/expenses", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ name, amount })
        });

        if (!response.ok) {
            throw new Error("Unable to save expense");
        }

        nameInput.value = "";
        amountInput.value = "";

        await loadExpenses();

    } catch (error) {
        console.error(error);
        alert("Unable to save expense. Please try again.");
    }
}

function updateDashboard(expenses) {
    const total = expenses.reduce(
        (sum, item) => sum + Number(item.amount),
        0
    );

    const remaining = monthlyBudget - total;

    document.getElementById("total").textContent =
        "₹" + total.toFixed(2);

    document.getElementById("balance").textContent =
        "₹" + remaining.toFixed(2);

    document.getElementById("budget-spent").textContent =
        "₹" + total.toFixed(2);

    const progress = Math.min(
        (total / monthlyBudget) * 100,
        100
    );

    document.getElementById("progress-fill").style.width =
        progress + "%";

    const list = document.getElementById("transactions-list");
    list.innerHTML = "";

    if (expenses.length === 0) {
        const empty = document.createElement("li");
        empty.className = "empty";
        empty.textContent = "No expenses added yet.";
        list.appendChild(empty);
        return;
    }

    expenses.forEach(item => {
        const li = document.createElement("li");

        li.textContent =
            item.name + " — ₹" + Number(item.amount).toFixed(2);

        list.appendChild(li);
    });
}

loadExpenses();