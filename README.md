# UML Draw

UML Draw is a small independent web demo for generating UML-style diagrams from natural language. Users choose a diagram type, describe the system in Chinese, and the app calls DeepSeek to generate Mermaid code that is rendered locally in the browser.

## Features

- Natural-language UML diagram generation with DeepSeek
- Local Mermaid rendering, no draw.io iframe dependency
- Diagram type selection:
  - Class diagram
  - Object diagram
  - Package diagram
  - Composite structure diagram
  - Use case diagram
  - Activity diagram
  - Flowchart
  - State machine diagram
  - Technical architecture diagram
  - Functional structure diagram
- Export as PNG, SVG, or Mermaid source
- Advanced export panel with filename, format, scale, width, height, DPI, transparent background, and grid background options
- Chinese UI and Chinese prompt examples

## Tech Stack

- Next.js
- React
- TypeScript
- DeepSeek API
- Mermaid
- html-to-image

## Getting Started

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

Copy `.env.example` to `.env.local`:

```bash
cp .env.example .env.local
```

Then edit `.env.local`:

```env
DEEPSEEK_API_KEY=your_deepseek_api_key_here
DEEPSEEK_MODEL=deepseek-chat
```

Do not commit `.env.local` to GitHub.

### 3. Start the development server

```bash
npm run dev
```

Open:

```text
http://localhost:3000
```

If npm is not correctly associated on Windows, you can also run:

```bat
start-dev.bat
```

## Scripts

```bash
npm run dev
npm run build
npm run start
```

## Security Notes

The DeepSeek API key is read only on the server side through environment variables. Keep your real key in `.env.local`; this repository only includes `.env.example`.

## License

MIT
