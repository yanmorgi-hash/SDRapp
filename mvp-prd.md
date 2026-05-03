# MVP PRD: AI-Driven ICP, Account Targeting & Stakeholder Mapping Platform

## Overview
A React + Node.js web application that helps sales leaders define Ideal Customer Profiles (ICPs), generate buyer personas, build target account lists, and map stakeholders — all powered by AI. Outreach functionality is explicitly out of scope for this MVP.

---

## Tech Stack
- **Frontend:** React (Vite or Create React App)
- **Backend:** Node.js + Express
- **AI:** Anthropic Claude API (claude-sonnet-4-20250514)
- **Storage:** Local JSON files or SQLite for MVP (no external DB required)
- **No external data enrichment APIs** — all account and stakeholder data is entered manually by the user

---

## Core MVP Modules

### 1. Product Input & ICP Generation

**Goal:** Ingest product information and generate ICP hypotheses using AI, or allow manual definition.

**Features:**
- **Document Upload:** User can upload a product doc (PDF or plain text) or paste free-text describing their product (value props, use cases, target problems).
- **AI-Generated ICPs:** On submission, call the Claude API to analyze the input and return 2–4 ICP suggestions. Each ICP includes:
  - Industry / vertical
  - Company size (e.g. SMB, Mid-Market, Enterprise)
  - Geography (optional)
  - Key pain points the product addresses
  - Why this ICP is a good fit (1–2 sentence rationale)
- **Manual ICP Entry:** User can also create an ICP manually via a form with the same fields above.
- **ICP Library:** All ICPs are saved and listed. User can edit or delete them.

---

### 2. Buyer Persona Generation

**Goal:** For each ICP, generate 2–5 buyer personas representing the people inside those companies.

**Features:**
- **AI-Generated Personas:** For a selected ICP, call the Claude API to generate personas. Each persona includes:
  - Job title / role
  - Seniority level
  - Key responsibilities
  - Goals and motivations
  - Pain points
  - Preferred communication channels (email, LinkedIn, phone)
- **Manual Persona Entry:** User can create a persona manually via a form with the same fields.
- **Persona Editor:** All generated personas are editable in the UI.
- **Persona Library:** Personas are organized under their parent ICP. User can view all personas per ICP.
- **Export:** Export personas as a CSV file.

---

### 3. Target Account List

**Goal:** Build and manage a list of target companies that match the defined ICPs.

**Features:**
- **Manual Account Entry:** User inputs accounts manually. Required fields:
  - Company name
  - Industry
  - Company size
  - Geography (optional)
  - Notes (optional)
- **ICP Assignment:** Each account is tagged to one or more ICPs.
- **AI Fit Scoring:** When an account is saved, call the Claude API to evaluate how well the account matches its assigned ICP(s) and return a fit score (High / Medium / Low) with a one-line rationale.
- **Account List View:** Sortable table of all accounts showing name, ICP tag, and fit score.
- **Add / Edit / Delete accounts.**
- **Export:** Export account list as CSV.

---

### 4. Stakeholder Mapping

**Goal:** For each target account, map the key people involved in a buying decision.

**Features:**
- **Manual Stakeholder Entry:** For a selected account, user adds stakeholders. Required fields:
  - Full name
  - Job title
  - Role type (Decision Maker, Influencer, Champion, Blocker)
- **AI Role Suggestion:** After entering name and title, optionally call the Claude API to suggest the likely role type and relevant pain points based on the persona library.
- **Stakeholder List View:** Per-account list of stakeholders with their role classification.
- **Visual Org Chart:** Simple visual representation of stakeholders grouped by role type (Decision Maker, Influencer, Champion, Blocker). Does not need to be a hierarchical tree — a grouped card layout is sufficient for MVP.
- **Edit / Delete stakeholders.**
- **Export:** Export stakeholder list per account as CSV.

---

## UI Structure

```
App
├── Sidebar Navigation
│   ├── ICPs & Personas
│   ├── Target Accounts
│   └── Stakeholder Maps
│
├── ICPs & Personas Page
│   ├── ICP list (cards)
│   ├── Create ICP (AI or Manual)
│   └── ICP detail → Persona list + Create Persona
│
├── Target Accounts Page
│   ├── Account table (sortable by fit score, ICP)
│   ├── Add Account form
│   └── Account detail → Stakeholder map link
│
└── Stakeholder Map Page (per account)
    ├── Stakeholder entry form
    ├── Stakeholder list table
    └── Visual grouped org chart
```

---

## AI Integration (Claude API)

All AI calls use `claude-sonnet-4-20250514` via the Anthropic API on the Node.js backend.

| Feature | Trigger | Prompt Input | Expected Output |
|---|---|---|---|
| ICP Generation | User submits product doc/text | Product description | 2–4 ICP objects (JSON) |
| Persona Generation | User clicks "Generate Personas" for an ICP | ICP definition | 2–5 persona objects (JSON) |
| Account Fit Scoring | Account saved with ICP tag | Account details + ICP definition | Fit score + rationale (JSON) |
| Stakeholder Role Suggestion | User enters name + title | Title + persona library | Suggested role type + pain points (JSON) |

All AI responses should be requested as structured JSON. The backend should parse and validate before returning to the frontend.

---

## Data Model (simplified)

```
ICP {
  id, name, industry, companySize, geography, painPoints, rationale, createdAt
}

Persona {
  id, icpId, title, seniority, responsibilities, goals, painPoints, channels, createdAt
}

Account {
  id, companyName, industry, companySize, geography, notes, icpIds[], fitScore, fitRationale, createdAt
}

Stakeholder {
  id, accountId, fullName, jobTitle, roleType, aiSuggestedPainPoints, createdAt
}
```

---

## Out of Scope (MVP)
- Outreach automation (email, LinkedIn, calls, sequences)
- CRM integrations (Salesforce, HubSpot, etc.)
- External data enrichment APIs (ZoomInfo, Apollo, etc.)
- Contact details (email, phone number, LinkedIn URL)
- Analytics dashboard
- User authentication / multi-user support
- GDPR / compliance tooling

---

## Success Criteria for MVP
- User can go from uploading a product doc → AI-generated ICPs → AI-generated personas in under 5 minutes.
- User can manually build a target account list and assign ICP tags.
- User can map stakeholders per account and view a grouped visual org chart.
- All data persists across page refreshes.
- CSV export works for personas, accounts, and stakeholders.
