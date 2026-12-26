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
- Node.js 20.19+ or Node.js 22 LTS
- npm 10 or newer

## Windows native dependency fix

If a Windows machine reports a Rolldown, esbuild, or optional native-binding error, remove the stale installation and reinstall from the lockfile:

```powershell
Remove-Item -Recurse -Force node_modules -ErrorAction SilentlyContinue
Remove-Item -Force package-lock.json -ErrorAction SilentlyContinue
npm install
npm run build
```

This project pins Vite to `6.4.1`, avoiding Vite 8/Rolldown optional native bindings that can trigger ARM64 or Application Control conflicts.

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
