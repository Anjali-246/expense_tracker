import React, { useState, useEffect } from "react";
import axios from "axios";
import "./App.css";

import { Pie } from "react-chartjs-2";
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from "chart.js";

ChartJS.register(ArcElement, Tooltip, Legend);

function App() {

  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("");
  const [expenses, setExpenses] = useState([]);
  const [filter, setFilter] = useState("All");

  useEffect(() => {
    fetchExpenses();
  }, []);

  const fetchExpenses = async () => {
    const res = await axios.get("http://localhost:5000/api/expenses");
    setExpenses(res.data);
  };

  const addExpense = async () => {
    await axios.post("http://localhost:5000/api/expenses/add", {
      title,
      amount: Number(amount),
      category
    });

    fetchExpenses();

    setTitle("");
    setAmount("");
    setCategory("");
  };

  const deleteExpense = async (id) => {
    await axios.delete(`http://localhost:5000/api/expenses/${id}`);
    fetchExpenses();
  };

  const filteredExpenses =
    filter === "All"
      ? expenses
      : expenses.filter((exp) => exp.category === filter);

  const total = filteredExpenses.reduce((sum, exp) => sum + exp.amount, 0);

  const categories = ["All", ...new Set(expenses.map((exp) => exp.category))];

  const chartData = {
    labels: categories.filter((cat) => cat !== "All"),
    datasets: [
      {
        data: categories
          .filter((cat) => cat !== "All")
          .map((cat) =>
            expenses
              .filter((exp) => exp.category === cat)
              .reduce((sum, exp) => sum + exp.amount, 0)
          ),
        backgroundColor: [
          "#ff6384",
          "#36a2eb",
          "#ffce56",
          "#4bc0c0",
          "#9966ff",
        ],
      },
    ],
  };

  const expenseCount = expenses.length;

  const grandTotal = expenses.reduce((sum, exp) => sum + exp.amount, 0);

  const highestCategory = categories
    .filter((cat) => cat !== "All")
    .map((cat) => ({
      category: cat,
      total: expenses
        .filter((exp) => exp.category === cat)
        .reduce((sum, exp) => sum + exp.amount, 0)
    }))
    .sort((a, b) => b.total - a.total)[0];

  return (
    <div className="main-container">

      <div className="tracker">

        <h2>💰 Personal Expense Tracker</h2>

        <input
          type="text"
          placeholder="Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />

        <input
          type="number"
          placeholder="Amount"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
        />

        <input
          type="text"
          placeholder="Category"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        />

        <button onClick={addExpense}>Add Expense</button>

        <br /><br />

        <select value={filter} onChange={(e) => setFilter(e.target.value)}>
          {categories.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>

        <h3>Total Expense: ₹{total}</h3>

        <h3>Expenses</h3>

        <div className="expense-list">

          {filteredExpenses.length === 0 ? (
            <p>No expenses found</p>
          ) : (
            filteredExpenses.map((exp) => (
              <div className="expense-item" key={exp._id}>
                <span>
                  {exp.title} - ₹{exp.amount} ({exp.category})
                </span>
                <button onClick={() => deleteExpense(exp._id)}>Delete</button>
              </div>
            ))
          )}

        </div>

      </div>

      <div className="chart">

        <h3>Expense Chart</h3>

        {expenses.length > 0 && <Pie data={chartData} />}

        <div className="stats">

          <p>📊 Total Expenses: {expenseCount}</p>

          <p>💰 Total Spent: ₹{grandTotal}</p>

          {highestCategory && (
            <p>🏆 Top Category: {highestCategory.category}</p>
          )}

        </div>

      </div>

    </div>
  );
}

export default App;