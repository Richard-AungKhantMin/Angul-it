# Angul-It 🤖

An interactive multi-stage CAPTCHA challenge application built with Angular 21. This project demonstrates a modern, standalone component-based Angular application with reactive forms, state management, and route guards.

## ✨ Features

- **Multi-Stage Challenges**: Navigate through 3 different challenge types
  - 🖼️ **Image Selection**: Identify and select images matching specific criteria
  - 🔢 **Math Problems**: Solve mathematical equations
  - ✍️ **Text Input**: Answer text-based questions

- **Session Management**: 
  - Persistent session state using localStorage
  - Resume incomplete sessions
  - Track progress across multiple stages
  - Store challenge results and scoring

- **Reactive UI**:
  - Real-time form validation
  - Dynamic challenge rendering
  - Progress tracking with visual indicators
  - Responsive design with SCSS styling

- **Route Protection**: Guard-protected routes ensuring proper navigation flow

## 🏗️ Architecture

### Project Structure

```
src/app/
├── components/
│   ├── home/          # Landing page with start/continue options
│   ├── captcha/       # Main challenge interface
│   └── result/        # Results summary and scoring
├── services/
│   ├── captcha-data.service.ts   # Challenge generation logic
│   ├── captcha-state.service.ts  # State management with RxJS
│   └── storage.service.ts        # localStorage wrapper
├── guards/
│   └── captcha.guard.ts          # Route protection logic
└── models/
    ├── challenge.interface.ts
    ├── challenge-result.interface.ts
    └── user-progress.interface.ts
```

### Key Components

- **HomeComponent**: Entry point with session initialization
- **CaptchaComponent**: Core challenge UI with multi-stage flow
- **ResultComponent**: Score display and session summary

### Services

- **CaptchaStateService**: Centralized state management using RxJS BehaviorSubject
- **CaptchaDataService**: Challenge generation and validation
- **StorageService**: Generic localStorage abstraction

## 🚀 Getting Started

### Prerequisites

- Node.js (v18 or higher recommended)
- npm 10.9.2 or higher
- Angular CLI 21.1.2

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd Angul-it
```

2. Install dependencies:
```bash
npm install
```

### Development Server

To start a local development server:

```bash
ng start
```

Navigate to `http://localhost:4200/`. The application will automatically reload when you modify source files.
