# Life OS: Next-Generation Personal Productivity & Automation Ecosystem

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](https://opensource.org/licenses/MIT)
[![Build Tool: pnpm](https://img.shields.io/badge/maintained%20with-pnpm-ff6c37?logo=pnpm&logoColor=white)](https://pnpm.io/)
[![Framework: Vite + React](https://img.shields.io/badge/frontend-Vite%20%2B%20React-646CFF?logo=vite&logoColor=white)](https://vitejs.dev/)
[![Engine: Node v20/v22](https://img.shields.io/badge/node-%3E%3D20.19.2-339933?logo=node.js&logoColor=white)](https://nodejs.org/)

Life OS is an ultra-modern, high-performance full-stack personal automation platform designed to serve as a decentralized operating framework for human optimization. Developed as a unified monorepo workspace, Life OS combines deep analytical metrics tracking—spanning complex personal financial engineering, health and biometric monitoring, dynamic temporal task scheduling, and structural academic/skill mapping—with an integrated generative Artificial Intelligence core.

The system features an intuitive dashboard, automated workflows, granular state containment, and modern cryptography-backed authentication via Clerk, enabling users to achieve total command over their data footprints and daily productivity targets.

---

## Architecture & Monorepo Ecosystem Matrix

Life OS is engineered around a modular, highly decoupled workspace topology managed using `pnpm` workspaces. This guarantees isolated build targets, strict component scoping, sub-millisecond hot module replacement (HMR), and deterministic dependency resolution.
### Infrastructure Component Mapping
1. **Frontend Core (`artifacts/ai-lifeos`)**: A single-page application built on Vite + React 19, TypeScript, Tailwind CSS, and Shadcn UI.
2. **Backend Services (`artifacts/api-server`)**: A lightweight API framework providing telemetry routes, database interfaces, and AI inference stream handling.
3. **Monorepo Engine**: Orchestrated by `pnpm v9.15.9`, maximizing symlink-based compilation speeds and mitigating global package duplication across decoupled domains.

---

## Core System Modules & Functional Architecture

### 1. Unified Intelligence Command Center (Dashboard)

The central analytics hub structures and presents high-fidelity operational insights to the user at a glance. It acts as an telemetry-driven mission control parsing states across the financial, temporal, and task layers.

#### Layout Interface
![Dashboard Grid Matrix](attached_assets/image_6f7dc7.png)

#### Functional Capabilities
* **Dynamic Metric Aggregators**: Computes aggregate calculations across live tasks, calendar timelines, and cash flows to output real-time productivity scoring.
* **Heuristic AI Engine**: Runs background processing on updated datasets to render targeted situational suggestions without requiring conversational prompts.
* **State Synchronization**: Implements asynchronous polling to catch up data states without shifting operational page layouts.

---

### 2. Generative Cognitive Layer (AI Assistant)

An advanced natural language pipeline that breaks away from typical chatbots, offering contextual operations by interfacing directly with the platform's multi-module data collections.

#### Layout Interface
![Conversational Intelligence Layer](attached_assets/image_6f81c4.png)

#### Functional Capabilities
* **Persistent Context Vectors**: Tracks conversational history tree-structures, allowing multi-turn dialogue while managing system prompt priorities.
* **Contextual Prompt Engineering**: Dynamically injects financial logs, task progress data, or upcoming events into context windows for precise analytical output.
* **Asynchronous Text Streaming**: Uses full chunk-based token streaming pipelines to render smooth, responsive real-time textual interfaces.

---

### 3. High-Fidelity Task Control Matrix (Tasks)

A structural implementation of advanced project management methodologies, enabling full Create, Read, Update, and Delete operations for tracking project life cycles.

#### Layout Interface
![Task Board System](attached_assets/image_6f8506.png)

#### Functional Capabilities
* **Granular Priority & Domain Categorization**: Features deep categorical segmentation tags alongside absolute state tracking boundaries (`pending`, `in-progress`, `completed`).
* **State Reducers**: Dispatches immediate UI changes upon check-actions, computing updated tallies over background storage persistence tasks.
* **Chronological Sorting**: Automatically groups tasks using deadline indicators and priority tiers to minimize contextual friction.

---

### 4. Temporal Grid Processor (Calendar)

A chronological scheduling matrix tracking personal milestones, structured target sessions, and critical notifications.

#### Layout Interface
![Calendar View Matrix](attached_assets/image_6f85e2.png)

#### Functional Capabilities
* **Interactive Grid Geometry**: High-performance layout builder computing exact monthly arrays, dot-indicators for events, and detail panel expansions.
* **Context Isolation**: Allows pinpoint focus configurations on a selected date to isolate schedules from global clutter.
* **Resource Mapping**: Binds timeline entries to external modules, letting users attach direct tasks or learning tracks to event schedules.

---

### 5. Financial Engineering & Ledger Ledger (Finance)

A multi-asset accounting platform tracking income pipelines, expenses, relative balances, and historical categorical breakdowns.

#### Layout Interface
![Financial Analytics Matrix](attached_assets/image_6f895e.png)

#### Functional Capabilities
* **SVG Telemetry Systems**: Renders responsive chart geometries for tracking spending behaviors over specific timelines.
* **Ledger Auditing Operations**: Supports detailed list auditing with granular target actions for removing records, instantly recalculating financial states.
* **Balanced Accounting Modules**: Validates income points against categorical expense targets to protect accuracy and detect margin deficits.

---

### 6. Biometric Telemetry & Habit Matrix (Health)

A comprehensive data logger built to track sleep architecture, daily water intake, caloric burn metrics, and mental emotional trends over time.

#### Layout Interface
![Health Performance Grid](attached_assets/image_6fca3.png)

#### Functional Capabilities
* **14-Day Trajectory Mapping**: Multi-line vector plots mapping sleep intervals alongside training durations to display lifestyle trends.
* **Atomic Habit Updates**: Provides fast interactive logging points for recording basic updates like daily water levels without interface reloads.
* **Biometric Auditing History**: Maintains historical log archives with condition highlighting to monitor health trends over time.

---

### 7. Academic Track & Skill Architecture (Learning)

A progression tracker engineered to structure self-directed technical learning milestones, tracking books, structured courses, and skills development.

#### Layout Interface
![Learning Progress Matrix](attached_assets/image_6f8d08.png)

#### Functional Capabilities
* **Linear Percentage Calculations**: Maps tracking metrics against targets to compute current completion ratios across technical tracks.
* **Categorical Domain Mapping**: Separates long-term technical tracks into actionable phases with strict status controls (`Not-Started`, `In-Progress`).
* **Resource Reference Injection**: Provides interactive cards detailing text sources, deep video modules, and codebase paths.

---

### 8. Cognitive Composition Engine (Email Assistant)

An advanced generative email environment that automates professional text composition, context editing, and formatting styles.

#### Layout Interface
![Email Composition Interface](attached_assets/image_6f902e.png)

#### Functional Capabilities
* **Dynamic Template Parsers**: Houses pre-configured structure layers covering multiple domains like `Professional`, `Follow-up`, and `Apology`.
* **Heuristic Styling Handlers**: Modifies existing text elements to instantly shift document tone, length, or structural layout.
* **Safe Clipboard Handlers**: Built with fast copy actions alongside clean send pipelines to minimize context switches between open applications.

---

## Technical Stack & Underlying Architecture

```crud
+---------------------------------------------------------------------------------------+
|                                  USER INTERFACE MATRIX                                |
|                 React 19 | TypeScript | Tailwind CSS | Lucide Icons                   |
+---------------------------------------------------------------------------------------+
                                            |
                                            v
+---------------------------------------------------------------------------------------+
|                                APPLICATION RUNTIME STATE                              |
|           Zustand / React Context | Clerk Security | Radix Primitives                 |
+---------------------------------------------------------------------------------------+
                                            |
                                            v
+---------------------------------------------------------------------------------------+
|                                BUILD & GRAPH COMPILATION                              |
|                   Vite 7.3.3 | pnpm Workspaces | SWC Compiler                         |
+---------------------------------------------------------------------------------------+
                                            |
                                            v
+---------------------------------------------------------------------------------------+
|                                PERSISTENCE & DATA STORAGE                             |
|                    SQLite Storage Driver | Environment Secret Matrices                |
+---------------------------------------------------------------------------------------+
<img width="512" height="288" alt="image" src="https://github.com/user-attachments/assets/8dfd2ed5-0d00-4e75-ac18-16e3d3c6b0bc" />
<img width="512" height="288" alt="image" src="https://github.com/user-attachments/assets/cd2b89fd-98ec-4d9e-ab91-12851cf79cd1" />
<img width="512" height="288" alt="image" src="https://github.com/user-attachments/assets/962f4dab-8d1d-4ab8-a4d9-10376ec80d42" />
<img width="512" height="288" alt="image" src="https://github.com/user-attachments/assets/f8d7a581-a6ed-402e-8326-5f667be1cf13" />
<img width="512" height="288" alt="image" src="https://github.com/user-attachments/assets/57b32ea9-220e-4ffd-a9e4-0550c7ea99c9" />
<img width="512" height="288" alt="image" src="https://github.com/user-attachments/assets/aa5303be-f613-4e98-b16e-36876f86d555" />
<img width="512" height="288" alt="image" src="https://github.com/user-attachments/assets/9c395734-b922-4c1e-8073-6866950ca373" />
<img width="512" height="288" alt="image" src="https://github.com/user-attachments/assets/2fd99bd2-8d84-41b2-8d4f-3c2ca88cd967" />







