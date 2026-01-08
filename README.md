# 🏗️ Extreme Crane

A physics-based stacking game where you control a magnetic crane to grab, swing, and stack blocks as high as possible.

![React Native](https://img.shields.io/badge/React_Native-20232A?style=flat&logo=react&logoColor=61DAFB)
![Expo](https://img.shields.io/badge/Expo-000020?style=flat&logo=expo&logoColor=white)
![Matter.js](https://img.shields.io/badge/Matter.js-4B5562?style=flat&logo=javascript&logoColor=F7DF1E)

## 🎮 Gameplay

- **D-Pad Controls**: Move the crane left/right, extend/retract the cable
- **Magnet Toggle**: Engage/disengage the electromagnetic grabber
- **Realistic Physics**: Cable swings like a pendulum, blocks stack and can topple
- **Score by Altitude**: The higher you stack, the more points you earn

## 🚀 Features

- 🔗 **Rope Physics** — Low-stiffness constraint simulates realistic cable sway
- 🧲 **Magnetic Grabbing** — Toggle-based magnet with constraint attachment
- 📦 **Dynamic Blocks** — Random sizes and colors for stacking variety
- 💥 **Stack Collapse Detection** — Game over if your tower falls!
- 🎯 **Drop Zone Targeting** — Precision matters for successful placement

## ⚠️ Lose Conditions

1. **Block misses drop zone** — Placed outside the target area
2. **Block falls off screen** — Dropped below the visible area
3. **Stack collapse** — Previously placed blocks fall off

## 🛠️ Tech Stack

| Layer | Technology |
|:------|:-----------|
| Framework | [Expo](https://expo.dev) (SDK 54) |
| Game Loop | [React Native Game Engine](https://github.com/bberak/react-native-game-engine) |
| Physics | [Matter.js](https://brm.io/matter-js/) |
| Graphics | React Native Views + SVG |

## 📦 Installation

```bash
# Clone the repo
git clone https://github.com/yourusername/extreme-crane.git
cd extreme-crane

# Install dependencies
npm install

# Start development server
npx expo start --clear
```

## 📁 Project Structure

```
├── app/
│   └── index.tsx          # Main game screen with controls
├── components/Game/
│   ├── Entities.ts        # Physics body factory (restart)
│   ├── Physics.ts         # Movement, magnet logic
│   ├── GameLogic.ts       # Scoring, spawn, lose conditions
│   └── Renderers/         # Visual components (Cable, Magnet, Block, Floor)
├── doc/                   # Physics documentation
```

## 📖 Documentation

See the [`doc/`](./doc) folder for detailed physics documentation:
- [Physics Overview](./doc/physics-overview.md)
- [Physics Entities](./doc/physics-entities.md)
- [Physics Mechanics](./doc/physics-mechanics.md)

## 📝 License

MIT
