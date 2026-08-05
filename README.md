# SignalLayer — AI-Powered LinkedIn Growth & Automation Platform

SignalLayer is a state-of-the-art, full-stack marketing growth engine that automates organic LinkedIn presence for founders, businesses, and content creators. Built with high performance, edge compatibility, and security in mind, the platform derives explainable strategies from your brand assets, schedules and publishes posts automatically, and uses closed-loop learning to continuously optimize future content.

## 🚀 Key Features

*   **Website Brand Scanner:** Crawls and analyzes a business website to extract brand voice, visual identity (colors, fonts), and target personas automatically.
*   **Explainable Strategy Engine:** Generates custom 90-day content pillars and layouts, showing a detailed "Why" card for every single strategic decision.
*   **Two-Stage Approval Queue:** Prevents generic AI draft generation and keeps costs low by organizing content into "Idea Cards" first. Once approved, the full post (caption, image template, hashtags) is built.
*   **Official LinkedIn API Integration:** Seamlessly posts content to personal profiles (`memberUrn`) or company pages (`organizationUrn`) via the LinkedIn REST (Restli) API.
*   **Edge-Ready Token Security:** Encrypts sensitive LinkedIn OAuth access/refresh tokens in a MongoDB database using `AES-GCM` via the edge-compatible **Web Crypto API**.
*   **ReAct Web Scraping Agent:** Runs an autonomous Python scraping worker using `BeautifulSoup` and `aiohttp` to fetch clean web text, bypass bot blockers, and perform keyword analysis.
*   **Interactive Onboarding Assistant:** Guides new users through profile setup, target goals, and scheduled posting layouts via an interactive chatbot widget.

---

## 🛠️ Tech Stack

### Web Platform (`/linkedin-platform`)
*   **Framework:** Next.js 16 (App Router / RSCs) running on **Vinext** (Vite-based Next.js compiler for Cloudflare Pages)
*   **Frontend UI:** React 19, Tailwind CSS, TypeScript
*   **Database:** MongoDB (Node Native Driver), Drizzle ORM
*   **APIs & Security:** LinkedIn REST API (v202606), Web Crypto API (`crypto.subtle` AES-GCM)

### Web Scraping Agent (`/Webscraping`)
*   **Language:** Python 3.11+
*   **Libraries:** `BeautifulSoup4`, `aiohttp`, `requests`, `chz`
*   **LLM Integration:** OpenAI Python SDK (compatible with standard endpoints)
*   **Architecture:** ReAct (Reasoning and Acting) loop with native Function Calling

---

## 📂 Project Structure

```
├── LinkedIn Automation/
│   ├── PRODUCT-BRIEF.md                 # Product objectives & market research
│   ├── MVP-BUILD-PLAN.md                # Scope and specifications for the MVP
│   ├── Webscraping/                     # Autonomous web research agent (Python)
│   │   ├── agent.py                     # Agent ReAct loop & function caller
│   │   ├── browser_tool.py              # Scraper & DuckDuckGo query search tools
│   │   └── main.py                      # Interactive CLI wrapper
│   └── linkedin-platform/               # Next.js / Vinext full-stack web application
│       ├── app/                         # Frontend pages, API routes, components
│       │   ├── api/                     # LinkedIn API and token exchange handlers
│       │   ├── signal-layer-app.tsx     # Central dashboard workspace
│       │   └── landing-page.tsx         # Modern, high-conversion landing page
│       ├── db/                          # Database connection logic
│       │   └── mongo.ts                 # MongoDB configuration using ES modules
│       ├── lib/                         # Encryption and general helpers
│       │   ├── linkedin.ts              # Restli API publishing functions
│       │   └── token-crypto.ts          # AES-GCM Web Crypto helper
```

---

## ⚙️ Setup & Configuration

### 1. Web Platform

First, navigate to the web application directory:
```bash
cd linkedin-platform
```

Create a `.env` file in the root of the `linkedin-platform` directory using the following keys:
```env
MONGODB_URI=mongodb://localhost:27017
MONGODB_DB=linkedin_auto

# LinkedIn OAuth credentials
LINKEDIN_CLIENT_ID=your_linkedin_client_id
LINKEDIN_CLIENT_SECRET=your_linkedin_client_secret
LINKEDIN_REDIRECT_URI=http://localhost:3000/api/integrations/linkedin/callback
LINKEDIN_API_VERSION=202606

# Encryption key for securing OAuth credentials (minimum 24 characters)
TOKEN_ENCRYPTION_KEY=your_super_secret_24_char_key_here

# OpenAI configuration
OPENAI_API_KEY=your_openai_api_key
OPENAI_MODEL=gpt-4o-mini
```

Install dependencies and start the local development server:
```bash
npm install
npm run dev
```

### 2. Python Web Scraping Agent

Navigate to the agent directory:
```bash
cd Webscraping
```

Create a `.env` file inside `Webscraping/` and configure the OpenAI-compatible endpoint key:
```env
LLMAPI_API_KEY=your_actual_llmapi_key
LLMAPI_MODEL=gpt-4o-mini
```

Install dependencies:
```bash
pip install -r requirements.txt
```

Run the agent in interactive mode to test scraping capabilities:
```bash
python main.py -i
```

---

## 🔒 Security & Compliance

*   **OAuth Safety:** All tokens are encrypted using **AES-GCM** before hitting the database. At no point are raw access tokens stored in plaintext.
*   **LinkedIn Compliance:** All platform posts are published via the **official Graph REST API** using official LinkedIn app permissions, respecting platform rate limits and security boundaries.
