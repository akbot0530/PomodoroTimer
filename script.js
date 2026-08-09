// --- 1. Configuration Constants ---
const WORK_TIME = 25 * 60; // 25 minutes (Change to 1 * 60 for testing)
const BREAK_TIME = 5 * 60;  // 5 minutes (Change to 1 * 60 for testing)

// --- 2. State Management ---
let currentMode = 'WORK'; // 'WORK' | 'BREAK'
let isRunning = false;
let totalSeconds = WORK_TIME;
let remainingSeconds = WORK_TIME;

let startTime = 0;
let timerId = null;

// --- 3. DOM Elements ---
const timerDisplay = document.getElementById('timer-display');
const modeDisplay = document.getElementById('mode-display');
const statusDisplay = document.getElementById('status-display');
const startBtn = document.getElementById('start-btn');
const pauseBtn = document.getElementById('pause-btn');
const resetBtn = document.getElementById('reset-btn');
const circle = document.getElementById('progress-circle');
const track = document.getElementById('progress-track');
const dot = document.getElementById('progress-dot');
const led = document.getElementById('led-indicator');

// --- 4. SVG Progress Ring Calculations ---
const radius = circle.r.baseVal.value;
const circumference = 2 * Math.PI * radius;

circle.style.strokeDasharray = `${circumference} ${circumference}`;
circle.style.strokeDashoffset = 0;

track.style.strokeDasharray = `${circumference} ${circumference}`;
track.style.strokeDashoffset = 0;

function updateProgressVisuals(percent) {
  // 1. Update Progress Ring (Counter-clockwise reduction)
  const offset = (1 - percent) * circumference;
  circle.style.strokeDashoffset = offset;

  // 2. Track Ring stays full underneath
  track.style.strokeDashoffset = 0;

  // 3. Update Dot Position (Counter-clockwise rotation)
  const angle = 90 - ((1 - percent) * 360); 
  dot.style.transform = `rotate(${angle}deg)`;
}

// --- 5. Logic & UI Updates ---
function updateDisplay() {
  const minutes = Math.floor(remainingSeconds / 60);
  const seconds = remainingSeconds % 60;
  const formattedTime = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  
  timerDisplay.textContent = formattedTime;
  document.title = `(${formattedTime}) ${currentMode === 'WORK' ? 'WORK' : 'BREAK'} - PO-25`;

  const progressPercent = remainingSeconds / totalSeconds;
  updateProgressVisuals(progressPercent);
}

function updateUI() {
  startBtn.disabled = isRunning;
  pauseBtn.disabled = !isRunning;
  statusDisplay.textContent = isRunning ? 'RUNNING' : 'PAUSED';
  modeDisplay.textContent = currentMode === 'WORK' ? 'WORK SESSION' : 'BREAK SESSION';

  if (currentMode === 'BREAK') {
    document.body.classList.add('mode-break');
    led.className = 'led-indicator active-break';
  } else {
    document.body.classList.remove('mode-break');
    led.className = 'led-indicator active-work';
  }
}

function tick() {
  const now = Date.now();
  const elapsedSeconds = Math.floor((now - startTime) / 1000);
  
  remainingSeconds = totalSeconds - elapsedSeconds;

  if (remainingSeconds <= 0) {
    remainingSeconds = 0;
    
    if (timerId) {
      clearInterval(timerId);
      timerId = null;
    }
    isRunning = false;
    
    updateDisplay();
    updateUI();

    setTimeout(() => {
      completeTimer();
    }, 150);
    
    return;
  }

  updateDisplay();
}

function startTimer() {
  if (isRunning) return;

  isRunning = true;
  startTime = Date.now() - ((totalSeconds - remainingSeconds) * 1000);
  
  if (timerId) clearInterval(timerId);
  timerId = setInterval(tick, 100);
  
  updateUI();
}

function pauseTimer() {
  if (!isRunning) return;

  isRunning = false;
  clearInterval(timerId);
  timerId = null;
  updateUI();
}

function resetTimer() {
  pauseTimer();
  totalSeconds = currentMode === 'WORK' ? WORK_TIME : BREAK_TIME;
  remainingSeconds = totalSeconds;
  updateDisplay();
  updateUI();
}

function completeTimer() {
  if (currentMode === 'WORK') {
    alert('WORK SESSION COMPLETE. START BREAK.');
    currentMode = 'BREAK';
    totalSeconds = BREAK_TIME;
  } else {
    alert('BREAK COMPLETE. BACK TO WORK.');
    currentMode = 'WORK';
    totalSeconds = WORK_TIME;
  }

  remainingSeconds = totalSeconds;

  updateDisplay();
  updateUI();
}

// --- 6. Event Listeners ---
startBtn.addEventListener('click', startTimer);
pauseBtn.addEventListener('click', pauseTimer);
resetBtn.addEventListener('click', resetTimer);

// Initial setup
updateDisplay();
updateUI();