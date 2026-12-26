from flask import Flask, render_template, request, jsonify
import sqlite3

app = Flask(__name__)

DATABASE = "spendwise.db"

def init_db():
    conn = sqlite3.connect(DATABASE)
    conn.execute("""
        CREATE TABLE IF NOT EXISTS expenses (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            amount REAL NOT NULL
        )
    """)
    conn.commit()
    conn.close()

@app.route("/")
def home():
    return render_template("index.html")

@app.route("/api/expenses", methods=["GET"])
def get_expenses():
    conn = sqlite3.connect(DATABASE)
    conn.row_factory = sqlite3.Row
    rows = conn.execute(
        "SELECT * FROM expenses ORDER BY id DESC"
    ).fetchall()
    conn.close()

    return jsonify([dict(row) for row in rows])

@app.route("/api/expenses", methods=["POST"])
def add_expense():
    data = request.get_json()

    name = str(data.get("name", "")).strip()
    amount = data.get("amount")

    try:
        amount = float(amount)
    except (TypeError, ValueError):
        return jsonify({"error": "Invalid amount"}), 400

    if not name or amount <= 0:
        return jsonify({"error": "Invalid expense"}), 400

    conn = sqlite3.connect(DATABASE)
    cursor = conn.execute(
        "INSERT INTO expenses (name, amount) VALUES (?, ?)",
        (name, amount)
    )
    conn.commit()
    expense_id = cursor.lastrowid
    conn.close()

    return jsonify({
        "id": expense_id,
        "name": name,
        "amount": amount
    }), 201

if __name__ == "__main__":
    init_db()
    app.run(debug=True)