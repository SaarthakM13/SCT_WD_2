document.addEventListener('DOMContentLoaded', () => {

  /* ==========================================================================
     1. DOM Elements
     ========================================================================== */
  const valHours = document.getElementById('val-hours');
  const valMinutes = document.getElementById('val-minutes');
  const valSeconds = document.getElementById('val-seconds');
  const valMs = document.getElementById('val-ms');
  const statusText = document.getElementById('chrono-status-text');
  
  const btnStart = document.getElementById('btn-start');
  const btnLap = document.getElementById('btn-lap');
  const btnReset = document.getElementById('btn-reset');
  
  const progressCircle = document.getElementById('progress-indicator-circle');
  
  const statsDashboard = document.getElementById('stats-dashboard');
  const statFastest = document.getElementById('stat-fastest');
  const statAverage = document.getElementById('stat-average');
  const statSlowest = document.getElementById('stat-slowest');
  
  const lapsPanel = document.getElementById('laps-panel');
  const lapsListContainer = document.getElementById('laps-list-container');
  
  const audioToggle = document.getElementById('audio-toggle');
  const audioOnIcon = audioToggle.querySelector('.audio-on-icon');
  const audioOffIcon = audioToggle.querySelector('.audio-off-icon');

  /* ==========================================================================
     2. Stopwatch State Variables
     ========================================================================== */
  let isRunning = false;
  let startTime = 0;
  let elapsedTime = 0;
  let animationFrameId = null;
  
  let laps = [];
  let lastLapTime = 0;
  
  // Audio state
  let isAudioEnabled = false;
  let audioCtx = null;
  
  // Progress Ring Circumference
  const ringCircumference = 2 * Math.PI * 90; // 565.48
  progressCircle.style.strokeDasharray = ringCircumference;
  progressCircle.style.strokeDashoffset = ringCircumference;

  /* ==========================================================================
     3. Web Audio Synth Utility
     ========================================================================== */
  const initAudio = () => {
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
  };

  const playClick = (freq, duration = 0.04) => {
    if (!isAudioEnabled) return;
    try {
      initAudio();
      if (audioCtx.state === 'suspended') {
        audioCtx.resume();
      }
      
      const osc = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();
      
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
      
      gainNode.gain.setValueAtTime(0.08, audioCtx.currentTime); // keep volume subtle
      gainNode.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + duration);
      
      osc.connect(gainNode);
      gainNode.connect(audioCtx.destination);
      
      osc.start();
      osc.stop(audioCtx.currentTime + duration);
    } catch (e) {
      // Audio fallback silent
    }
  };

  // Sound triggers
  audioToggle.addEventListener('click', () => {
    isAudioEnabled = !isAudioEnabled;
    if (isAudioEnabled) {
      audioOnIcon.style.display = 'block';
      audioOffIcon.style.display = 'none';
      initAudio();
      playClick(1000, 0.05);
    } else {
      audioOnIcon.style.display = 'none';
      audioOffIcon.style.display = 'block';
    }
  });

  /* ==========================================================================
     4. Formatting Functions
     ========================================================================== */
  const pad = (num, size = 2) => {
    let s = num.toString();
    while (s.length < size) s = "0" + s;
    return s;
  };

  const formatTimeObject = (totalMs) => {
    const hours = Math.floor(totalMs / 3600000);
    const minutes = Math.floor((totalMs % 3600000) / 60000);
    const seconds = Math.floor((totalMs % 60000) / 1000);
    const centiSeconds = Math.floor((totalMs % 1000) / 10);
    
    return {
      h: pad(hours),
      m: pad(minutes),
      s: pad(seconds),
      cs: pad(centiSeconds)
    };
  };

  const formatTimeText = (totalMs) => {
    const timeObj = formatTimeObject(totalMs);
    // Return MM:SS.CS or HH:MM:SS.CS depending on magnitude
    if (parseInt(timeObj.h) > 0) {
      return `${timeObj.h}:${timeObj.m}:${timeObj.s}.${timeObj.cs}`;
    }
    return `${timeObj.m}:${timeObj.s}.${timeObj.cs}`;
  };

  /* ==========================================================================
     5. Render Tick Loop
     ========================================================================== */
  const updateDisplay = () => {
    const timeObj = formatTimeObject(elapsedTime);
    
    // Update numeric elements
    valHours.innerText = timeObj.h;
    valMinutes.innerText = timeObj.m;
    valSeconds.innerText = timeObj.s;
    valMs.innerText = timeObj.cs;
    
    // Rotate progress circle: completes one circle every 60 seconds
    const secondsFraction = (elapsedTime % 60000) / 60000;
    const offset = ringCircumference - (secondsFraction * ringCircumference);
    progressCircle.style.strokeDashoffset = offset;
  };

  const tick = () => {
    elapsedTime = Date.now() - startTime;
    updateDisplay();
    if (isRunning) {
      animationFrameId = requestAnimationFrame(tick);
    }
  };

  /* ==========================================================================
     6. Controls Action Handlers
     ========================================================================== */
  const startTimer = () => {
    isRunning = true;
    startTime = Date.now() - elapsedTime;
    
    // UI adjustment
    btnStart.innerText = "Pause";
    btnStart.style.boxShadow = '0 8px 25px -5px var(--theme-primary-glow)';
    
    statusText.innerText = "Running";
    statusText.className = "status-indicator running";
    
    btnLap.disabled = false;
    btnReset.disabled = true; // disable reset while running
    
    playClick(1200);
    
    // Start timing loop
    animationFrameId = requestAnimationFrame(tick);
  };

  const pauseTimer = () => {
    isRunning = false;
    cancelAnimationFrame(animationFrameId);
    
    // UI adjustment
    btnStart.innerText = "Start";
    
    statusText.innerText = "Paused";
    statusText.className = "status-indicator paused";
    
    btnLap.disabled = true;
    btnReset.disabled = false; // enable reset while paused
    
    playClick(800);
  };

  btnStart.addEventListener('click', () => {
    if (isRunning) {
      pauseTimer();
    } else {
      startTimer();
    }
  });

  btnReset.addEventListener('click', () => {
    // Stop loop just in case
    isRunning = false;
    cancelAnimationFrame(animationFrameId);
    
    // Reset values
    elapsedTime = 0;
    lastLapTime = 0;
    laps = [];
    
    // Re-render display
    updateDisplay();
    progressCircle.style.strokeDashoffset = ringCircumference;
    
    // UI resets
    btnStart.innerText = "Start";
    statusText.innerText = "Ready";
    statusText.className = "status-indicator";
    
    btnLap.disabled = true;
    btnReset.disabled = true;
    
    // Clean laps DOM
    lapsListContainer.innerHTML = '';
    statsDashboard.style.display = 'none';
    lapsPanel.style.display = 'none';
    
    playClick(600, 0.08);
  });

  /* ==========================================================================
     7. Laps & Analytics Logic
     ========================================================================== */
  const updateAnalytics = () => {
    if (laps.length === 0) return;
    
    let minSplit = Infinity;
    let maxSplit = -Infinity;
    let sumSplit = 0;
    
    let minIdx = -1;
    let maxIdx = -1;
    
    laps.forEach((lap, i) => {
      sumSplit += lap.split;
      if (lap.split < minSplit) {
        minSplit = lap.split;
        minIdx = i;
      }
      if (lap.split > maxSplit) {
        maxSplit = lap.split;
        maxIdx = i;
      }
    });
    
    const avgSplit = sumSplit / laps.length;
    
    // Update displays
    statFastest.innerText = formatTimeText(minSplit);
    statAverage.innerText = formatTimeText(avgSplit);
    statSlowest.innerText = formatTimeText(maxSplit);
    
    // Highlight items in table
    const lapRows = lapsListContainer.querySelectorAll('.lap-row');
    lapRows.forEach((row, i) => {
      row.classList.remove('fastest', 'slowest');
      // Highlight only if we have at least 2 laps to compare
      if (laps.length >= 2) {
        if (i === (laps.length - 1 - minIdx)) {
          row.classList.add('fastest');
        } else if (i === (laps.length - 1 - maxIdx)) {
          row.classList.add('slowest');
        }
      }
    });
  };

  btnLap.addEventListener('click', () => {
    if (!isRunning) return;
    
    const splitTime = elapsedTime - lastLapTime;
    const newLap = {
      index: laps.length + 1,
      split: splitTime,
      total: elapsedTime
    };
    
    laps.push(newLap);
    lastLapTime = elapsedTime;
    
    // Render lap item in list
    const lapRow = document.createElement('div');
    lapRow.className = 'lap-row';
    lapRow.innerHTML = `
      <span class="lap-index">Lap ${newLap.index}</span>
      <span class="lap-split">${formatTimeText(newLap.split)}</span>
      <span class="lap-total">${formatTimeText(newLap.total)}</span>
    `;
    
    // Insert new lap row at top of list
    lapsListContainer.insertBefore(lapRow, lapsListContainer.firstChild);
    
    // Show panels
    if (statsDashboard.style.display === 'none') {
      statsDashboard.style.display = 'block';
    }
    if (lapsPanel.style.display === 'none') {
      lapsPanel.style.display = 'block';
    }
    
    // Recalculate splits
    updateAnalytics();
    
    playClick(1000);
  });

  /* ==========================================================================
     8. Theme Switcher Interaction
     ========================================================================== */
  const themeDots = document.querySelectorAll('.theme-dot');
  
  // Load saved theme if any
  const savedTheme = localStorage.getItem('chronos-theme') || 'purple';
  document.body.className = `theme-${savedTheme}`;
  themeDots.forEach(dot => {
    if (dot.getAttribute('data-theme') === savedTheme) {
      dot.classList.add('active');
    } else {
      dot.classList.remove('active');
    }
  });

  themeDots.forEach(dot => {
    dot.addEventListener('click', (e) => {
      const selectedTheme = e.target.getAttribute('data-theme');
      
      // Update body classes
      document.body.className = `theme-${selectedTheme}`;
      
      // Update dots active class
      themeDots.forEach(d => d.classList.remove('active'));
      e.target.classList.add('active');
      
      // Save
      localStorage.setItem('chronos-theme', selectedTheme);
      
      playClick(900, 0.05);
    });
  });

});
