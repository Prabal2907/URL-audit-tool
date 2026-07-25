# 🔍 Web Page Auditor

A defensible, fault-tolerant web auditing tool built using Node.js, Express, Cheerio, and React.

---

## ⚡ Setup & Installation

### Backend Setup
```bash
cd backend
npm install
node server.js


A lightweight, fault-tolerant web auditing tool built on the MERN stack. It performs real-time SEO, accessibility, and performance checks on target URLs, returning structural metrics and diagnostic error feedback with zero server crashes.


## 📌 Table of Contents

- [Features](#-features)
- [Architecture & Design Decisions](#-architecture--design-decisions)
- [Tech Stack](#-tech-stack)
- [Getting Started](#-getting-started)
- [API Documentation](#-api-documentation)
- [Deployment Guide](#-deployment-guide)
- [Edge Cases & Scraping Limitations](#-edge-cases--scraping-limitations)
- [License](#-license)

---

## ⚡ Features

- **⏱️ Sub-second Metric Auditing**: Measures server response time (in milliseconds) and captures HTTP status code.
- **🏷️ SEO Structural Analysis**:
  - Extracts `<title>` and `<meta name="description">` tags (with OpenGraph fallback).
  - Counts `<h1>` heading instances (flags missing or duplicate H1 tags).
- **♿ Accessibility Auditing**: Identifies `<img>` elements missing meaningful `alt` attributes.
- **📝 Clean Word Counting**: Scrubs embedded script tags, styles, and markup to derive an accurate text word count.
- **🛡️ Defensive Fault Tolerance**: Robust error handling for invalid protocols, missing domains, network timeouts (10s limit), non-HTML content, and 4xx/5xx HTTP statuses.

---

## 🏗️ Architecture & Design Decisions

### 1. Cheerio vs. Puppeteer
* **Choice**: `Cheerio`
* **Rationale**: Puppeteer spins up a full headless Chromium instance, consuming ~100–300MB RAM per request and taking 3–5 seconds per parse. Cheerio parses static HTML markup strings directly in memory, using minimal RAM and executing in sub-seconds (~100–500ms).

### 2. Custom Axios Fetching Strategy
* **`validateStatus: () => true`**: By default, Axios throws exceptions for non-2xx status codes (e.g., 404 or 500). By disabling automatic status throwing, the backend can safely audit error pages (such as custom 404 pages) and extract their metadata instead of failing.
* **`User-Agent` Spoofing**: Standard HTTP clients sending default headers are frequently blocked by basic web firewalls. The backend injects a modern Chrome browser `User-Agent` header to reduce unneeded `403 Forbidden` responses.
* **Request Timeout**: Configured with a strict `10000ms` (10s) timeout limit to prevent hanging backend worker threads.

### 3. Clean Markup Text Extraction
* Before calculating word counts, non-visible elements (`<script>`, `<style>`, `<noscript>`, `<svg>`, `<iframe>`, `<code>`) are stripped from the DOM to eliminate false positive word counts from inline JavaScript arrays or CSS rulesets.

---

## 🛠️ Tech Stack

### Backend
- **Node.js** & **Express.js**: REST API server.
- **Axios**: HTTP requests with timeout & status validation.
- **Cheerio**: High-performance server-side DOM parsing.
- **CORS**: Cross-Origin Resource Sharing handling.

### Frontend
- **React 18** (via **Vite**): Fast client rendering and reactive state management.
- **CSS-in-JS**: Zero external UI framework dependency for clean portability.

---

### Some Problems i faced
    Cloudflare & Bot Protection:
    Target pages behind strict Web Application Firewalls (WAF) or anti-bot security (e.g., LeetCode, Amazon) will intercept raw HTTP requests and return 403 Forbidden challenge pages ("Just a moment...").

    Single Page Applications (SPAs):
    Because Cheerio parses static raw HTML without running JavaScript engines, client-side rendered frameworks (React/Vue/Angular apps that inject content via JS bundle execution post-load) will only show initial root HTML shell metrics.

## 🚀 Getting Started

### Prerequisites
- **Node.js**: v18.0.0 or higher
- **npm**: v9.0.0 or higher

### Project Structure
```text
.
├── backend/
│   ├── server.js
│   └── package.json
└── frontend/
    ├── src/
    │   ├── App.jsx
    │   └── main.jsx
    └── package.json