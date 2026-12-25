# JavaScript, TypeScript and React Interview Prep

A React and Vite interview-practice application with searchable interview questions and answers from these sources:

- [JavaScript Interview Questions](https://github.com/sudheerj/javascript-interview-questions)
- [ReactJS Interview Questions](https://github.com/sudheerj/reactjs-interview-questions)
- [TypeScript Interview Questions](https://github.com/Devinterview-io/typescript-interview-questions)
- [System Design Interview Questions](https://github.com/AkshayAshokCode/System-Design-Interview-Questions-and-Answers)
- [Java Complete Roadmap](https://github.com/ajayduraisamy/java-complete-roadmap)
- [Java DSA Solutions](https://vishal023.github.io/Data-Structure-and-Algorithms/)
- [Realtime Interview Notes](https://github.com/sunilsoni/interviewnotes)
- [JPMC Full Stack preparation](https://devinterview.io/questions/web-and-mobile-development/)
- JPMC coding round practice problems
- JPMC Spring Boot design use cases and SQL interview Q&A
- Top 16 DSA interview topics with Java patterns
- Top 16 system design interview topics with architecture walkthroughs

The app also tracks confirmed practice progress in browser local storage and displays it on the dashboard.

## Features

- Interview questions grouped by React, JavaScript, TypeScript, and System Design
- Search and pagination for long interview catalogs
- GitHub answer sections, code examples, lists, and images
- Practice confirmation button for each question
- Dashboard progress for every interview source
- Responsive interview-practice interface

## Requirements

- Windows, macOS, or Linux
- Node.js 20 or newer
- npm

## Setup

Clone the repository:

```bash
git clone https://github.com/buildwithtat/javascript-typescript-react-intrvw-prep.git
cd javascript-typescript-react-intrvw-prep
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Open the address shown by Vite. It is usually:

- Dashboard: `http://localhost:5173/`
- Practice page: `http://localhost:5173/practice.html`

## Build

Create a production build:

```bash
npm run build
```

Preview the production build locally:

```bash
npm run preview
```

## Practice Guide

1. Open the practice page.
2. Select React, JavaScript, or TypeScript.
3. Search for a question or use pagination.
4. Answer the question aloud or in a local editor first.
5. Reveal and review the source answer.
6. Select **I practiced this question** after completing it.
7. Return to the dashboard to review progress.

Practice confirmation is stored locally in the browser. Clearing site data also clears the tracker.

## Java Roadmap Tutor

The Java Complete Roadmap includes a chat tutor in the bottom-right corner. It uses the currently open module or topic as source context and can generate:

- Beginner-friendly explanations
- Java interview answers
- Mermaid flowcharts and architecture diagrams
- Interview exercises and implementation guidance

Copy `.env.example` to `.env` for optional provider configuration:

```text
GITHUB_TOKEN=optional-higher-github-rate-limit
AI_API_KEY=your-openai-compatible-api-key
AI_API_URL=https://api.openai.com/v1/chat/completions
AI_MODEL=gpt-4o-mini
API_PORT=8787
```

If no AI key is configured, the tutor remains available in source-mode and builds answers and diagrams from the roadmap content.

## Project Structure

```text
src/
  App.jsx                         # Main dashboard
  index.css                       # Main dashboard styles
  practice/
    App.jsx                       # Practice page parent navigation
    main.jsx                      # Practice page entry
    practice.css                  # Practice page styles
    concepts/
      GitHubInterviewCatalog.jsx  # Shared catalog and practice tracker
```

## Add Your Own Practice Scripts

Add or modify standalone practice components inside `src/practice/concepts/`.

Example component location:

```text
src/practice/concepts/UseStatePractice.jsx
```

Import and register a component in `src/practice/App.jsx` only when you want it to appear as a custom concept. GitHub catalog entries are configured directly in `src/practice/App.jsx`.
