// Obtener elementos del DOM
const display = document.getElementById('display');
const numberButtons = document.querySelectorAll('.btn-number');
const operatorButtons = document.querySelectorAll('.btn-operator');
const equalsButton = document.querySelector('.btn-equals');
const clearButton = document.querySelector('.btn-clear');

let currentInput = '0';
let firstOperand = null;
let operator = null;
let waitingForSecondOperand = false;

// 1. Objeto de operaciones
const operations = {
    '+': (a, b) => a + b,
    '-': (a, b) => a - b,
    '*': (a, b) => a * b,
    '/': (a, b) => b === 0 ? 'Error' : a / b,
};

// 2. Funciones de la calculadora

function updateDisplay() {
    display.textContent = currentInput;
}

function handleNumberClick(event) {
    const digit = event.target.textContent;
    if (waitingForSecondOperand) {
        currentInput = digit;
        waitingForSecondOperand = false;
    } else {
        currentInput = currentInput === '0' ? digit : currentInput + digit;
    }
    updateDisplay();
}

function handleOperatorClick(event) {
    const nextOperator = event.target.dataset.op;

    if (operator && waitingForSecondOperand) {
        operator = nextOperator;
        return;
    }

    if (firstOperand === null) {
        firstOperand = parseFloat(currentInput);
    } else if (operator) {
        const result = calculate(firstOperand, operator, parseFloat(currentInput));
        currentInput = `${parseFloat(result.toFixed(7))}`;
        firstOperand = parseFloat(currentInput);
    }

    waitingForSecondOperand = true;
    operator = nextOperator;
    updateDisplay();
}

function handleEqualsClick() {
    if (operator === null || waitingForSecondOperand) {
        return;
    }

    const secondOperand = parseFloat(currentInput);
    const result = calculate(firstOperand, operator, secondOperand);
    currentInput = `${parseFloat(result.toFixed(7))}`;
    firstOperand = null;
    operator = null;
    waitingForSecondOperand = true;
    updateDisplay();
}

function handleClearClick() {
    currentInput = '0';
    firstOperand = null;
    operator = null;
    waitingForSecondOperand = false;
    updateDisplay();
}

// 3. Función principal para el cálculo
function calculate(first, op, second) {
    // 4. Utilización del objeto de operaciones
    const operationFunction = operations[op];
    
    // 5. Validación más clara usando return
    if (!operationFunction) {
        return 'Operación no válida';
    }
    
    return operationFunction(first, second);
}

// 6. Agregar eventos a los botones
numberButtons.forEach(button => {
    button.addEventListener('click', handleNumberClick);
});

operatorButtons.forEach(button => {
    button.addEventListener('click', handleOperatorClick);
});

equalsButton.addEventListener('click', handleEqualsClick);
clearButton.addEventListener('click', handleClearClick);