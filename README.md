# Chronos - High-Precision Stopwatch Web Application

A premium, interactive stopwatch web application featuring circular design indicators, split-lap recording, dynamic statistical analytics, synth sound clicks, and custom theme presets. Built as part of Task 02 of the Web Development track.

## Features

- **Circular Clockface**: Displays hours, minutes, seconds, and centiseconds in high-contrast monospaced typography (JetBrains Mono). Features an outer SVG progress ring that rotates smoothly to track seconds.
- **Precision Millisecond Ticking**: Uses requestAnimationFrame to execute time calculations linked directly to performance.now() and Date timestamps, ensuring zero-drift precision.
- **Dynamic Control Interactivity**: 
  - **Start/Pause Button**: Toggles state dynamically with color indicators.
  - **Lap Button**: Records split lap values. Disabled when idle or paused to prevent invalid submissions.
  - **Reset Button**: Halts timers, resets logs, animates indicators back to start, and hides telemetry boxes. Disabled when active.
- **Analytics Engine**: Calculates statistics dynamically on every new split:
  - **Fastest Lap**: Highlights the absolute fastest lap split with a glowing green visual border.
  - **Average Lap**: Real-time average split calculation.
  - **Slowest Lap**: Highlights the absolute slowest lap split with a glowing red visual border.
- **Theme customizer**: Clean inline selectors to toggle between three dark theme modes:
  - **Cyber Purple**: Dark violet backdrops with purple glows.
  - **Deep Blue**: Midnight blue canvas with sky blue indicators.
  - **Emerald Green**: Dark obsidian base with green laser accents.
- **Web Audio API Synth Click**: Synthesizes custom square-wave audio frequencies upon button interactions for auditory feedback (completely toggleable).
- **Responsive Layout**: Adapts gracefully to desktop monitor scales and mobile widths.

## File Structure

```text
├── index.html   # Main stopwatch layout and components
├── styles.css   # Theme styling, animations, and typography configurations
├── script.js    # Time logic, state-machines, stats calculation, and sound engine
└── README.md    # Project documentation and details
```

## Running Locally

To view the stopwatch locally, open index.html directly in any web browser, or serve the directory using a static server:

### Option 1: Node.js (npx)
```bash
npx serve .
```

### Option 2: Python
```bash
python -m http.server 8000
```
