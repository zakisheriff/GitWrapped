# <div align="center">Git Wrapped by The Atom</div>

<div align="center">
<img src="docs/cover.jpg" alt="2026 Wrapped, with the GitHub mark, over flowing heat colours" width="100%" />
</div>

<br />

<div align="center">

![Next.js](https://img.shields.io/badge/Next.js-16-000000?style=for-the-badge&logo=next.js&logoColor=white)
![React](https://img.shields.io/badge/React-19-61dafb?style=for-the-badge&logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-7-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-green?style=for-the-badge)

<br />

<a href="https://gitwrapped.theatom.lk">
<img src="https://img.shields.io/badge/View%20Live%20Site-Click%20Here-9d97f7?style=for-the-badge&logo=safari&logoColor=white" height="50" />
</a>

<br />
<br />

**[Visit Live Site: https://gitwrapped.theatom.lk](https://gitwrapped.theatom.lk)**

</div>

<br />

> **"You wrote the code. Here is the replay."**
>
> Git Wrapped turns a year of commits into a story you swipe through.  
> Type a GitHub handle, and it plays back the streaks, the loudest day and the repos you kept coming back to.

---

## 🌟 Vision

Git Wrapped's mission is to be:

- **A year in review for developers** that feels like an event, not a dashboard
- **Open to any public profile**, with no sign-up and no login
- **Worth sharing**, with cards that look good outside GitHub

---

## ✨ Why Git Wrapped?

A contribution graph shows that you were busy. It doesn't tell you what kind of year it was.  
Git Wrapped picks out **the moments that mattered** and tells them one at a time.

---

## 🎨 Heat, Grain and Liquid Glass

- **Living Backgrounds**  
  Every wave is drawn live by a single WebGL shader, in violet, coral and lime.

- **Melted Lettering**  
  The landing title is inked straight into the waves, with a soft printed grain.

- **Liquid Glass Controls**  
  Buttons, fields and tabs come from [@zakisheriff/liquid-glass](https://github.com/zakisheriff/Liquid-Glass).

- **Four Themes**  
  Violet, Coral, Lime and Heat. Your choice is remembered.

---

## 🎬 The Story

- **Your First Contribution**  
  Where the year began.

- **Your Contributions**  
  Commits, pull requests, reviews and issues, counted up.

- **A Guessing Game**  
  Guess a number from your year before it is revealed.

- **Languages and Commit Status**  
  What you wrote most, and what your habits say about you.

- **Loudest Day and Longest Streak**  
  The peak of the year, and the run you didn't break.

- **Top Repos**  
  A foil pack you rip open, with cards that flip.

- **Time Machine and Share Cards**  
  Your past years, then images ready to post.

---

## 🔐 Privacy

- **No Accounts**  
  Nothing to sign up for, and no database.

- **Private Repos Stay Private**  
  They are never named, even when the token could see them.

- **Token Stays on the Server**  
  It is never sent to the browser.

- **Visits Are Counted**  
  Vercel Web Analytics counts page visits, without cookies.

---

## 📁 Project Structure

```
GitWrapped/
├── app/                          # Next.js App Router
│   ├── page.tsx                  # Landing page
│   ├── [login]/                  # One person's story
│   ├── vs/[...names]/            # Head to Head
│   ├── about/                    # Questions and answers
│   ├── blog/                     # Blog
│   ├── llms.txt/                 # Guide for AI assistants
│   ├── sitemap.ts, robots.ts     # Search engines
│   ├── manifest.ts               # Install details
│   ├── globals.css               # Type, colour and grain
│   ├── pages.css                 # Landing and notices
│   └── story.css                 # Story chapters
├── components/
│   ├── landing.tsx               # Hero and theme picker
│   ├── hero-forms.tsx            # Handle and Head to Head form
│   ├── backdrop.tsx              # Waves outside the story
│   ├── story.tsx                 # Story player
│   ├── deck.tsx                  # Chapter order
│   └── slides/                   # One file per chapter
├── lib/
│   ├── site.ts                   # Site name, domain and page metadata
│   ├── answers.ts                # Text for /about, FAQ data and llms.txt
│   ├── github.ts                 # GitHub GraphQL requests
│   ├── token.ts                  # Finds the GitHub token
│   ├── stats.ts                  # Raw data to story numbers
│   ├── status.ts                 # Commit status
│   ├── share-image.ts            # Share cards
│   ├── sound.ts                  # Plays the songs
│   └── gl/                       # Shaders and lettering
└── tests/                        # Vitest
```

---

## 🚀 Quick Start

### Prerequisites

- **Node.js** (v20.9+)
- **GitHub CLI**, signed in, or a **GitHub token**

### 1. Clone the Repository

```bash
git clone https://github.com/zakisheriff/GitWrapped.git
cd GitWrapped
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Connect GitHub

If you use the GitHub CLI, sign in once. `npm run dev` picks it up:

```bash
gh auth login
```

Otherwise, create `.env.local` with a token. It needs no scopes:

```env
GITHUB_TOKEN=your-github-token
```

### 4. Run the Application

```bash
npm run dev
```

Visit **http://localhost:3000** 🎉

No token yet? **http://localhost:3000/demo** still plays, using made-up data.

---

## 🎯 Key Features

✅ **Any Public Profile** — Type a handle and press Unwrap it  
✅ **Head to Head** — Put up to six developers side by side  
✅ **Share Cards** — Images sized for stories  
✅ **Time Machine** — Compare this year with earlier ones  
✅ **Four Original Songs** — Off until you turn it on  
✅ **Swipe, Tap or Keys** — Works on phones and desktops  
✅ **Reduced Motion** — Holds the waves still if you ask your system to  

---

## 🔧 Tech Stack

- **Next.js** + **React** — App Router and server rendering
- **TypeScript** — Typed end to end
- **WebGL** — Backgrounds and chrome shapes
- **NumPy** — Composes the songs in `scripts/make-music.py`
- **Canvas** — Share cards
- **GitHub GraphQL API** — Contribution data
- **Liquid Glass** — Interface controls
- **Vitest** — Tests

---

## 📜 Routes

- `GET /` — Landing page
- `GET /demo` — A real story, @zakisheriff's year
- `GET /about` — Questions and answers
- `GET /blog` — Posts about how it works
- `GET /:username` — Someone's year
- `GET /vs/:a/:b` — Two to six people compared, one name after another
- `GET /sitemap.xml`, `/robots.txt`, `/manifest.webmanifest`, `/llms.txt` — For search engines and AI assistants

---

## 📊 Where the Numbers Come From

Everything comes from GitHub's GraphQL API and is cached for an hour.  
Languages are ranked by commits to repos where that language is the main one.

---

## 🔎 Search and AI Assistants

- **Social Cards** — Every page has a title, description, canonical link and preview image
- **Structured Data** — Website, app, organization and FAQ
- **AI Assistants** — Plain answers in `/llms.txt`, and AI crawlers are welcome in `robots.txt`
- **People's Pages** — Kept out of search results with `noindex`, but still shareable

---

## 🧪 Checks

```bash
npm test
npm run typecheck
npm run build
```

---

## 🌐 Deployment

1. Import the repository into Vercel or any Node.js host
2. Set `GITHUB_TOKEN` to a token with no scopes
3. Point `gitwrapped.theatom.lk` at the project
4. Deploy

The GitHub CLI shortcut only works in development, so a deployed site always needs `GITHUB_TOKEN`.

---

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

---

## 📄 License

MIT License — 100% Free and Open Source

---

## ☕️ Support the Project

If Git Wrapped made you smile at your own commit history:

- Consider buying me a coffee
- It keeps development alive and motivates future updates

<div align="center">
<a href="https://buymeacoffee.com/theoneatom">
<img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" height="60" width="217">
</a>
</div>

---

<p align="center">
Made by <strong>Zaki Sheriff</strong>
</p>

<p align="center">
<em>Because every commit has a story.</em>
</p>
