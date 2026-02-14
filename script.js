class ScientificCalculator {
  constructor() {
    this.expression = '';
    this.result = '0';
    this.history = [];
    this.isNewCalculation = false;
    
    this.expressionDisplay = document.getElementById('expression');
    this.resultDisplay = document.getElementById('result');
    this.historyPanel = document.getElementById('historyPanel');
    this.historyList = document.getElementById('historyList');
    this.historyToggle = document.getElementById('historyToggle');
    this.clearHistoryBtn = document.getElementById('clearHistory');
    
    this.initEventListeners();
    this.loadHistory();
  }

  initEventListeners() {
    document.querySelectorAll('.btn-number').forEach(btn => {
      btn.addEventListener('click', () => this.handleNumber(btn.dataset.value));
    });

    document.querySelectorAll('.btn-operator, .btn-function').forEach(btn => {
      btn.addEventListener('click', () => this.handleAction(btn.dataset.action));
    });

    document.querySelector('[data-action="clear"]').addEventListener('click', () => this.clear());
    document.querySelector('[data-action="backspace"]').addEventListener('click', () => this.backspace());
    document.querySelector('[data-action="equals"]').addEventListener('click', () => this.calculate());

    this.historyToggle.addEventListener('click', () => this.toggleHistory());
    this.clearHistoryBtn.addEventListener('click', () => this.clearHistory());

    document.addEventListener('keydown', (e) => this.handleKeyboard(e));
  }

  handleNumber(value) {
    if (this.isNewCalculation) {
      this.expression = '';
      this.isNewCalculation = false;
    }

    if (value === '.' && this.expression.slice(-1) === '.') return;
    
    this.expression += value;
    this.updateDisplay();
  }

  handleAction(action) {
    if (this.isNewCalculation && !['+', '-', '*', '/'].includes(action)) {
      this.expression = '';
      this.isNewCalculation = false;
    }

    switch(action) {
      case '+':
      case '-':
      case '*':
      case '/':
        if (this.isNewCalculation) {
          this.expression = this.result;
          this.isNewCalculation = false;
        }
        const lastChar = this.expression.slice(-1);
        if (['+', '-', '*', '/'].includes(lastChar)) {
          this.expression = this.expression.slice(0, -1);
        }
        this.expression += action;
        break;
      
      case '(':
      case ')':
        this.expression += action;
        break;
      
      case 'sin':
      case 'cos':
      case 'tan':
      case 'log':
      case 'sqrt':
        this.expression += action + '(';
        break;
      
      case 'pi':
        this.expression += Math.PI;
        break;
      
      case 'e':
        this.expression += Math.E;
        break;
      
      case 'power':
        this.expression += '^2';
        break;
    }

    this.updateDisplay();
  }

  backspace() {
    if (this.isNewCalculation) {
      this.clear();
      return;
    }
    
    this.expression = this.expression.slice(0, -1);
    this.updateDisplay();
  }

  clear() {
    this.expression = '';
    this.result = '0';
    this.isNewCalculation = false;
    this.updateDisplay();
  }

  calculate() {
    if (!this.expression) return;

    try {
      let expr = this.expression;
      
      expr = expr.replace(/sin\(/g, 'Math.sin(');
      expr = expr.replace(/cos\(/g, 'Math.cos(');
      expr = expr.replace(/tan\(/g, 'Math.tan(');
      expr = expr.replace(/log\(/g, 'Math.log10(');
      expr = expr.replace(/sqrt\(/g, 'Math.sqrt(');
      expr = expr.replace(/\^2/g, '**2');
      
      const calculated = eval(expr);
      
      if (isNaN(calculated) || !isFinite(calculated)) {
        this.result = 'Error';
      } else {
        this.result = this.formatResult(calculated);
        this.addToHistory(this.expression, this.result);
      }
      
      this.isNewCalculation = true;
      this.updateDisplay();
      this.resultDisplay.classList.add('flash');
      setTimeout(() => this.resultDisplay.classList.remove('flash'), 500);
      
    } catch (error) {
      this.result = 'Error';
      this.isNewCalculation = true;
      this.updateDisplay();
    }
  }

  formatResult(num) {
    if (Number.isInteger(num)) {
      return num.toString();
    }
    
    const str = num.toString();
    if (str.length > 12) {
      if (Math.abs(num) < 0.000001 || Math.abs(num) > 999999999) {
        return num.toExponential(6);
      }
      return num.toPrecision(10);
    }
    
    return num.toString();
  }

  updateDisplay() {
    this.expressionDisplay.textContent = this.formatExpression(this.expression);
    this.resultDisplay.textContent = this.result;
  }

  formatExpression(expr) {
    return expr
      .replace(/\*/g, '×')
      .replace(/\//g, '÷')
      .replace(/-/g, '−')
      .replace(/sqrt/g, '√')
      .replace(/\^2/g, '²');
  }

  addToHistory(expression, result) {
    if (result === 'Error') return;

    const historyItem = {
      expression: this.formatExpression(expression),
      result: result,
      timestamp: Date.now()
    };

    this.history.unshift(historyItem);
    
    if (this.history.length > 50) {
      this.history = this.history.slice(0, 50);
    }

    this.saveHistory();
    this.renderHistory();
  }

  renderHistory() {
    if (this.history.length === 0) {
      this.historyList.innerHTML = '<div class="history-empty">No calculations yet</div>';
      return;
    }

    this.historyList.innerHTML = this.history.map((item, index) => `
      <div class="history-item" data-index="${index}">
        <div class="history-expression">${item.expression}</div>
        <div class="history-result">= ${item.result}</div>
      </div>
    `).join('');

    document.querySelectorAll('.history-item').forEach(item => {
      item.addEventListener('click', () => {
        const index = parseInt(item.dataset.index);
        const historyItem = this.history[index];
        this.expression = historyItem.expression
          .replace(/×/g, '*')
          .replace(/÷/g, '/')
          .replace(/−/g, '-')
          .replace(/√/g, 'sqrt')
          .replace(/²/g, '^2');
        this.result = historyItem.result;
        this.isNewCalculation = false;
        this.updateDisplay();
      });
    });
  }

  toggleHistory() {
    this.historyPanel.classList.toggle('active');
  }

  clearHistory() {
    this.history = [];
    this.saveHistory();
    this.renderHistory();
  }

  saveHistory() {
    localStorage.setItem('calculatorHistory', JSON.stringify(this.history));
  }

  loadHistory() {
    const saved = localStorage.getItem('calculatorHistory');
    if (saved) {
      this.history = JSON.parse(saved);
      this.renderHistory();
    }
  }

  handleKeyboard(e) {
    if (e.key >= '0' && e.key <= '9' || e.key === '.') {
      e.preventDefault();
      this.handleNumber(e.key);
    } else if (['+', '-', '*', '/'].includes(e.key)) {
      e.preventDefault();
      this.handleAction(e.key);
    } else if (e.key === 'Enter' || e.key === '=') {
      e.preventDefault();
      this.calculate();
    } else if (e.key === 'Backspace') {
      e.preventDefault();
      this.backspace();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      this.clear();
    } else if (e.key === '(' || e.key === ')') {
      e.preventDefault();
      this.handleAction(e.key);
    }
  }
}

const calculator = new ScientificCalculator();