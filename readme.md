# 🕸️ Spidey Hub - Interactive Chrome Startpage

A high-performance, Spider-Man themed browser startpage designed for power users. This project features dynamic themes, an interactive web-shooting system, and a suite of productivity tools, all wrapped in a sleek Marvel-inspired UI.

## 🔥 Key Features

- **Dynamic Theme Engine**: Seamlessly switch between **Classic Spidey**, **Symbiote (Venom)**, and **Miles Morales** styles. The UI, icons, and character assets adapt instantly.
- **Interactive Web Shooter**: A custom HTML5 Canvas system that allows users to "shoot webs" on click with realistic physics and impact effects.
- **Web Fluid Management**: Integrated HUD showing "Web Fluid" levels. Includes functional sound effects for shooting, empty chambers, and reloading (Press 'R' to reload).
- **Productivity Suite**:
  - **Spidey Missions**: A persistent To-Do list (saved via LocalStorage) for tracking daily tasks.
  - **Smart Search**: Quick-access Google Search bar integrated into the central hub.
  - **Real-time Weather**: Live weather updates and temperature tracking via the Open-Meteo API.
- **Audio Hub**: Integrated YouTube Music widget with playback controls and a custom visualizer.
- **Hidden Easter Eggs**: Keyboard-triggered secrets including:
  - `DANCE`: Triggers the "Bully Maguire" dance mode.
  - `VENOM`: Activates a high-intensity screen shake and symbiote overlay.
  - `PIZZA`: Audio tribute to the classic "Pizza Time" meme.

## 🛠️ Built With

- **Frontend**: HTML5, CSS3 (Custom Variables & Keyframe Animations)
- **Logic**: Vanilla JavaScript (ES6+)
- **Graphics**: HTML5 Canvas API for web physics
- **APIs**: YouTube IFrame API (Audio), Open-Meteo (Weather)
- **Icons**: FontAwesome 6.0

## 🚀 How to Use

1. **Clone the Repo**: `git clone https://github.com/your-username/spidey-startpage.git`
2. **Local Preview**: Open `index.html` in any modern browser.
3. **Chrome Extension Mode**:
   - Go to `chrome://extensions/`.
   - Enable **Developer Mode**.
   - Click **Load Unpacked** and select this project folder.
   - (Optional) Use a "Custom New Tab" extension to set `index.html` as your default dashboard.

## ⌨️ Controls
- **Click**: Shoot Web (Consumes fluid).
- **'R' Key**: Reload Web Fluid.
- **Spacebar**: Toggle Menu (Open/Close hub).
- **Esc**: Close active modals/menus.

---
Developed by Siddhant 🕷️