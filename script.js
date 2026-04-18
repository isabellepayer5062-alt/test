const resultEl = document.getElementById("result");
const expressionEl = document.getElementById("expression");

let currentValue = "0";
let previousValue = null;
let operator = null;
let shouldResetDisplay = false;
let expression = "";

function updateDisplay(value) {
  if (value === "Error") {
    resultEl.textContent = "Error";
  } else {
    // Limit display length to avoid overflow
    const formatted = parseFloat(value).toString();
    resultEl.textContent = formatted.length > 12 ? parseFloat(value).toExponential(5) : formatted;
  }
  expressionEl.textContent = expression;
}

function handleDigit(digit) {
  if (shouldResetDisplay) {
    currentValue = digit;
    shouldResetDisplay = false;
  } else {
    if (currentValue === "0" && digit !== ".") {
      currentValue = digit;
    } else if (currentValue.length < 12) {
      currentValue += digit;
    }
  }
  updateDisplay(currentValue);
}

function handleDecimal() {
  if (shouldResetDisplay) {
    currentValue = "0.";
    shouldResetDisplay = false;
    updateDisplay(currentValue);
    return;
  }
  if (!currentValue.includes(".")) {
    currentValue += ".";
    updateDisplay(currentValue);
  }
}

function handleOperator(op) {
  if (currentValue === "Error") return;
  const current = parseFloat(currentValue);

  if (previousValue !== null && !shouldResetDisplay) {
    const result = calculate(previousValue, current, operator);
    expression = `${result} ${op}`;
    previousValue = result;
    currentValue = String(result);
    updateDisplay(currentValue);
  } else {
    previousValue = current;
    expression = `${current} ${op}`;
  }

  operator = op;
  shouldResetDisplay = true;
  updateDisplay(currentValue);

  // Highlight active operator button
  document.querySelectorAll(".btn-operator").forEach((btn) => btn.classList.remove("active"));
  document.querySelectorAll("[data-value]").forEach((btn) => {
    if (btn.dataset.value === op) btn.classList.add("active");
  });
}

function handleEquals() {
  if (operator === null || previousValue === null) return;
  if (currentValue === "Error") return;

  const current = parseFloat(currentValue);
  const result = calculate(previousValue, current, operator);

  expression = `${previousValue} ${operator} ${current} =`;
  currentValue = String(result);
  previousValue = null;
  operator = null;
  shouldResetDisplay = true;

  updateDisplay(currentValue);

  document.querySelectorAll(".btn-operator").forEach((btn) => btn.classList.remove("active"));
}

function calculate(a, b, op) {
  switch (op) {
    case "+": return a + b;
    case "−": return a - b;
    case "×": return a * b;
    case "÷": return b !== 0 ? a / b : "Error";
    default: return b;
  }
}

function handleClear() {
  currentValue = "0";
  previousValue = null;
  operator = null;
  shouldResetDisplay = false;
  expression = "";
  updateDisplay(currentValue);
  document.querySelectorAll(".btn-operator").forEach((btn) => btn.classList.remove("active"));
}

function handleToggleSign() {
  if (currentValue === "0") return;
  currentValue = String(parseFloat(currentValue) * -1);
  updateDisplay(currentValue);
}

function handlePercent() {
  currentValue = String(parseFloat(currentValue) / 100);
  updateDisplay(currentValue);
}

// Event delegation on the buttons container
document.querySelector(".buttons").addEventListener("click", (e) => {
  const btn = e.target.closest(".btn");
  if (!btn) return;

  const action = btn.dataset.action;
  const value = btn.dataset.value;

  switch (action) {
    case "digit":       handleDigit(value); break;
    case "decimal":     handleDecimal(); break;
    case "operator":    handleOperator(value); break;
    case "equals":      handleEquals(); break;
    case "clear":       handleClear(); break;
    case "toggle-sign": handleToggleSign(); break;
    case "percent":     handlePercent(); break;
  }
});

// Keyboard support
document.addEventListener("keydown", (e) => {
  if (e.key >= "0" && e.key <= "9") handleDigit(e.key);
  else if (e.key === ".") handleDecimal();
  else if (e.key === "+") handleOperator("+");
  else if (e.key === "-") handleOperator("−");
  else if (e.key === "*") handleOperator("×");
  else if (e.key === "/") { e.preventDefault(); handleOperator("÷"); }
  else if (e.key === "Enter" || e.key === "=") handleEquals();
  else if (e.key === "Escape") handleClear();
  else if (e.key === "Backspace") {
    if (currentValue.length > 1) {
      currentValue = currentValue.slice(0, -1);
    } else {
      currentValue = "0";
    }
    updateDisplay(currentValue);
  }
});
