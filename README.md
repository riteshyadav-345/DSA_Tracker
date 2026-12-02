<div align="center">

# DSA Practice Tracker

### Master DSA, one problem at a time.

A full-stack learning workspace for data structures, algorithms and interview preparation — not just a checklist of solved problems.

**579 curated problems · 20 topics · 17 interactive concepts · Smart revision · Personal analytics**

[**Explore the live website**](https://ritx-dsa-practice.pointytruffle16.chatgpt.site/) · [Concept Lab](#-interactive-concept-lab) · [Features](#-what-you-can-do) · [Screenshots](#-website-screenshots) · [Run locally](#-run-locally)

</div>

[![DSA Practice Tracker — live public problem library](docs/images/problem-library.jpg)](https://ritx-dsa-practice.pointytruffle16.chatgpt.site/)

## 🎯 About the project

DSA preparation is more than solving a large number of questions. It is about recognizing patterns, understanding complexity, remembering approaches and avoiding the same errors in future attempts.

**DSA Practice Tracker** brings those activities into one responsive workspace. Students and developers can discover relevant problems, open them on LeetCode or GeeksforGeeks, organize their progress, make personal notes, record mistakes and revisit questions at spaced intervals. The goal is to build consistent problem-solving skills for coding interviews and placements.

The problem catalog is curated with inspiration from Striver's A2Z DSA Sheet, LeetCode study plans and NeetCode, and includes original topic and pattern categorization.

## 🌐 Live website

Visit **[DSA Practice Tracker](https://ritx-dsa-practice.pointytruffle16.chatgpt.site/)**.

- **Browse as a guest:** No sign-in is required to explore the full problem catalog, filter questions, study interactive concepts or follow the learning roadmap.
- **Create your personal workspace:** Sign in with your ChatGPT account to save progress, notes, bookmarks, revision schedules and mistake history.
- **Practice on your preferred platform:** Open exercise links directly in LeetCode or GeeksforGeeks. The tracker does not submit solutions or automatically import external submission results.

## ✨ What you can do

| Feature | How it helps |
| --- | --- |
| 📚 Problem library | Discover 579 curated easy, medium and hard problems across 20 DSA topics. |
| 🔍 Smart filters | Search problems by title; filter topics, difficulty, algorithm patterns and practice platform. Signed-in users can also filter progress, confidence and bookmarks. |
| 📈 Personal dashboard | Set daily goals, track completed questions, weekly activity, streaks and topic progress. |
| 🎬 Interactive Concept Lab | Explore 17 foundational and advanced DSA concepts through step-by-step animations, quick quizzes and related practice. |
| 🗺️ Learning roadmap | Follow a suggested path from foundations to advanced DSA topics, with completion tracking after sign-in. |
| 🔁 Smart revisions | Revisit solved or difficult questions at confidence-aware intervals of 1, 3, 7, 15 and 30 days. |
| 🧠 Mistake analytics | Record recurring mistakes such as bounds errors, indexing issues, incorrect initialization and flawed logic; identify areas to improve. |
| 📝 Problem notebook | Save your approach, time and space complexity, tricky edge cases, lessons and personal code notes. |
| 🏷️ Pattern-based practice | Recognize techniques such as two pointers, sliding window, prefix sums, binary search on answer, monotonic stacks, DSU and dynamic programming. |
| ⏱️ Timed practice | Pick a problem, start a configurable interview timer and record your attempt. |
| 💡 Guided learning | Reveal progressive, pattern-based hints and use a prepared coaching prompt when you need more help. |
| ⭐ Bookmarks and custom problems | Save questions for later, create personal topics and add questions to your own library. |
| 🌙 Themes and backup | Switch between light and dark mode and export your personal progress as a JSON backup. |

## 🎬 Interactive Concept Lab

**[Open Learn Concepts](https://ritx-dsa-practice.pointytruffle16.chatgpt.site/?view=learn)** — available to every visitor, without signing in.

Instead of memorizing solutions, students can watch how each algorithm changes its state and control the dry run at their own pace. All animations are generated from original, deterministic example traces.

| Area | Interactive lessons |
| --- | --- |
| Sorting and searching | Bubble Sort, Merge Sort, Binary Search |
| Arrays and strings | Sliding Window, Two Pointers, Prefix Sums, KMP String Matching |
| Data structures | Monotonic Stack, Linked List Reversal, Min Heap & Priority Queue |
| Graphs | Dijkstra vs A*, BFS vs DFS, Disjoint Set Union, Topological Sort |
| Other essential patterns | Dynamic Programming, Backtracking, XOR |

- Play, pause, replay, step forward or backward, change speed, or scrub to any step.
- See the active elements, processed nodes, frontier, pointers, intermediate values and final answer.
- Compare Dijkstra against A* on the same weighted graph; both find cost 4, while A* expands fewer vertices in this specific example.
- Review key intuition, time/space complexity and common mistakes. Test understanding with a short multiple-choice question.
- Jump directly to the relevant filtered questions in the existing problem library.
- Lesson exploration and quiz state are local to the current visit; the Lab does not store personal progress.

## 📸 Website screenshots

These are screenshots of the live public website, captured in guest mode. They show the real interface without exposing anyone's personal practice history.

### 1. Problem library

Browse the curated catalog and use direct practice links, tags, search and topic filters. Signing in unlocks progress tracking.

_The full problem library is shown in the overview image above._

### 2. DSA learning roadmap

A guided sequence from array and string fundamentals to trees, graphs, recursion and dynamic programming.

![Interactive DSA learning roadmap with topic cards](docs/images/learning-roadmap.jpg)

### 3. Dark mode and algorithm-pattern filters

Switch to dark mode and practice a specific technique. The example below filters questions tagged with the shortest-path pattern.

![Dark mode problem library filtered to shortest-path questions](docs/images/pattern-filters-dark.jpg)

## 📊 Problem catalog

| Difficulty | Problems |
| --- | ---: |
| 🟢 Easy | 162 |
| 🟡 Medium | 351 |
| 🔴 Hard | 66 |
| **Total** | **579** |

The catalog contains **540 direct LeetCode links** and **192 direct GFG links**, with overlap between the platforms. Some GFG links point to analogous exercises with different constraints; where a direct equivalent is unavailable, the GFG practice bank is available instead.

### Topic-wise roadmap

| Learning stage | Included topics | Problems |
| --- | --- | ---: |
| Foundations | Arrays, Strings, Hashing, Math & Number Theory | 109 |
| Search and array patterns | Two Pointers, Prefix Sums, Sliding Window, Binary Search, Sorting & Intervals, Matrix, Bit Manipulation | 161 |
| Core data structures | Linked Lists, Stack & Queue, Trees, Heap & Priority Queue, Tries | 147 |
| Advanced problem solving | Recursion & Backtracking, Greedy, Graphs, Dynamic Programming | 162 |

Counts describe the default curated catalog. Each signed-in user can also add their own problems and topics.

## 🔄 Recommended daily workflow

1. **Choose** a topic, difficulty or algorithm pattern.
2. **Solve** the selected question on LeetCode or GFG.
3. **Reflect** on your approach, complexity and edge cases in the notebook.
4. **Record mistakes** and rate your confidence honestly.
5. **Review** the problem when it appears in your revision queue.

```mermaid
flowchart LR
  A[Discover problem] --> B[Solve externally]
  B --> C[Record progress]
  C --> D[Notes and mistakes]
  D --> E[Spaced revision]
  E --> F[Review and improve]
  F --> A
```

## 👥 Guest vs. signed-in experience

| Capability | Public guest | Signed-in user |
| --- | :---: | :---: |
| Problem library, search and direct links | ✅ | ✅ |
| Roadmap and algorithm-pattern filters | ✅ | ✅ |
| Interactive Concept Lab and quizzes | ✅ | ✅ |
| Light and dark mode | ✅ | ✅ |
| Progress dashboard and activity history | — | ✅ |
| Notes, bookmarks and custom problems | — | ✅ |
| Revision scheduling and mistakes | — | ✅ |
| Timed sessions and data export | — | ✅ |

## 🛠️ Tech stack

| Layer | Technology |
| --- | --- |
| Languages | TypeScript, CSS |
| Frontend | React, Vinext, Vite |
| Backend | Cloudflare Workers, tracker API |
| Database | Cloudflare D1 (SQLite) |
| Data access | Drizzle ORM |
| Validation | Zod |
| Authentication | Host-provided, server-verified account identity |
| Testing | Node.js test runner and TypeScript type checks |

## 🏗️ Architecture

```mermaid
flowchart TD
  A[React user interface] --> B[Tracker API / GET]
  A --> C[Tracker API / PUT]
  B --> D{Verified account?}
  D -->|No| E[Public seed catalog]
  D -->|Yes| F[Read user's record]
  C --> G{Verified account?}
  G -->|No| H[401 response]
  G -->|Yes| I[Validate data + revision]
  I --> J[Write user's record]
  F --> K[(Cloudflare D1)]
  J --> K
```

The server uses the authenticated account's stable identifier to select and update that user's records. Anonymous requests receive a fresh public catalog, and anonymous writes are rejected. Save operations validate the tracker data and check record revisions to help prevent stale updates from overwriting more recent work.

The source repository does **not** contain credentials, live database records or users' personal practice history.

## 📁 Project structure

```text
DSA_Tracker/
├── app/
│   ├── api/tracker/        # Tracker API routes
│   ├── chatgpt-auth.ts    # Hosted identity integration
│   ├── page.tsx           # Main practice workspace
│   ├── globals.css        # Responsive UI and themes
│   └── concepts.css       # Interactive lesson styling
├── components/            # Dashboard, Concept Lab and UI components
├── lib/
│   ├── catalog.ts          # Original problem catalog
│   ├── catalog-expansion.ts # Additional curated problems
│   ├── tracker.ts          # Tracker schemas and migration
│   ├── practice.ts         # Learning and revision logic
│   ├── concepts.ts         # Deterministic algorithm traces and quizzes
│   └── tracker-access.ts   # Per-account read/write isolation
├── db/                    # D1 database schema
├── drizzle/               # Database migrations
├── docs/                  # Runtime documentation and images
├── public/                # Static assets
├── tests/                 # Catalog, learning, algorithm and access-control tests
└── worker/                # Production Worker entry point
```

## 🚀 Run locally

### Prerequisites

- Node.js 22.13 or later
- npm
- Git

### Clone and install

```bash
git clone https://github.com/riteshyadav-345/DSA_Tracker.git
cd DSA_Tracker
npm run install:ci
```

### Build and initialize a fresh local database

```bash
npm run build
node --import ./scripts/sites-env.mjs ./node_modules/wrangler/bin/wrangler.js d1 execute DB --local --config dist/server/wrangler.json --persist-to .wrangler/state --file drizzle/0000_dry_toad.sql
```

Run the database migration only for a fresh local database.

### Start the development server

```bash
npm run dev
```

Open the local address printed by the dev server. Local loopback development supports the starter's simulated sign-in so you can test personal tracker features.

### Run checks

```bash
node --import tsx --test tests/*.test.ts
npx tsc --noEmit
```

The current test suite covers catalog uniqueness, non-destructive catalog upgrades, revision timing, streak calculations, notes and preferences, correctness of the 17 interactive lesson traces, matching practice problems, anonymous access and account isolation.

## ☁️ Deployment

The working website is deployed as a full-stack application using Cloudflare Workers and D1 with the original host's authenticated request context.

GitHub stores the project source; a static GitHub Pages deployment alone cannot run the backend or synchronize account-specific records. A separate deployment must configure its own database binding and trusted authentication layer. Never trust identity headers supplied directly by visitors.

For details, see the [runtime documentation](docs/runtime.md).

## 🧩 Practice references

- [Striver's A2Z DSA Sheet](https://takeuforward.org/prep-hub/strivers-a2z-dsa-sheet?open=none)
- [LeetCode 75](https://leetcode.com/studyplan/leetcode-75/)
- [Top Interview 150](https://leetcode.com/studyplan/top-interview-150/)
- [NeetCode roadmap](https://neetcode.io/roadmap)
- [GeeksforGeeks practice](https://www.geeksforgeeks.org/practice-problems)

These are learning resources and original exercise destinations; the project is independently curated and is not affiliated with those platforms.

## 👨‍💻 Author

**Ritesh Yadav (Ritx)** — project creator.

Built to help students practice consistently, understand the logic behind algorithms, and build confidence for technical interviews.

[GitHub profile](https://github.com/riteshyadav-345) · [Live DSA Practice Tracker](https://ritx-dsa-practice.pointytruffle16.chatgpt.site/)

<div align="center">

**Practice. Learn. Revise. Improve.**

</div>
