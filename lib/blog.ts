import type { Palette } from "./gl/palette";
import type { Scene } from "./gl/thermal";

export type BlogCategory = "Story" | "Design" | "Engineering" | "Culture";

export type BlogSection = {
  heading: string;
  paragraphs: string[];
  callout?: string;
};

export type BlogPost = {
  slug: string;
  title: string;
  subtitle: string;
  category: BlogCategory;
  publishedAt: string;
  readTime: string;
  palette: Palette;
  scene: Scene;
  sections: BlogSection[];
};

export const BLOG_CATEGORIES: Array<"All" | BlogCategory> = [
  "All",
  "Story",
  "Design",
  "Engineering",
  "Culture",
];

export const BLOG_POSTS: BlogPost[] = [
  {
    slug: "why-a-contribution-graph-isnt-a-story",
    title: "Why a Contribution Graph Isn’t a Story",
    subtitle: "Green squares prove you were busy. They never tell you what kind of year it actually was.",
    category: "Story",
    publishedAt: "2026-12-01",
    readTime: "4 min read",
    palette: "violet",
    scene: "ripple",
    sections: [
      {
        heading: "A grid of squares has no sense of pacing",
        paragraphs: [
          "Open any GitHub profile in December and you are greeted by fifty-two columns of green squares. It is iconic, compact, and useful at a glance—but it flattens an entire year of late-night breakthroughs, abandoned experiments, and quiet maintenance into a single heatmap.",
          "A heatmap cannot tell you about the Tuesday in April when everything finally compiled, or the three-week stretch in October where you refused to let a streak break. It shows density, not narrative.",
        ],
      },
      {
        heading: "From dashboard metrics to chapters",
        paragraphs: [
          "Git Wrapped was built around a simple premise: your year in code deserves the pacing of an event, not the layout of an analytics dashboard. Instead of dumping twenty charts onto a single scrolling page, we sequence your data into distinct chapters.",
          "Each chapter isolates one moment—where the year began, how your totals stack up, which languages carried you, and the single loudest day on your calendar—and gives it its own color, motion, and breathing room.",
        ],
        callout: "You wrote the code. Git Wrapped just plays it back one beat at a time.",
      },
      {
        heading: "Earned chapters, never filler",
        paragraphs: [
          "Not every year looks the same. If you did not have a multi-day streak or prior-year history to compare against, we leave those slides out rather than padding the deck with empty zeroes. A story only works when every page has something honest to say.",
        ],
      },
    ],
  },
  {
    slug: "inside-the-13-chapters-of-git-wrapped",
    title: "Inside the 13 Chapters of Git Wrapped",
    subtitle: "How the story deck orders your year from the very first commit to the final Head to Head.",
    category: "Story",
    publishedAt: "2026-12-02",
    readTime: "5 min read",
    palette: "coral",
    scene: "arcs",
    sections: [
      {
        heading: "Opening the curtain",
        paragraphs: [
          "Every story starts with a calm violet ripple on the Welcome slide, setting the year and your handle before anything else appears. Immediately after, the palette shifts to coral arcs for Your First Contribution—anchoring the entire replay to the exact date your year kicked off.",
          "From there, the deck builds momentum: Your Contributions tallies commits, pull requests, reviews, and issues into one rhythmic count-up.",
        ],
      },
      {
        heading: "The middle act: habits and peaks",
        paragraphs: [
          "Once the baseline is set, the story gets personal. If we have last year’s numbers, the Guess chapter pauses the progress bar and asks you to predict how this year compared. Then come your top languages, your Commit Status verdict, your loudest single day, and your longest unbroken streak.",
          "Each transition shifts the underlying WebGL scene—moving from flowing ribbons to a glowing portal—so you feel the change in chapter even before you read the headline.",
        ],
      },
      {
        heading: "Closing with collectibles and a challenge",
        paragraphs: [
          "The final stretch turns your repositories into an interactive foil pack you rip open, zooms out through your Time Machine of past years, and hands you ready-to-post Share Cards alongside a direct link to challenge a friend Head to Head.",
        ],
      },
    ],
  },
  {
    slug: "the-art-of-commit-status",
    title: "Committed, Weekend Fling, or Complicated: How Commit Status Works",
    subtitle: "Behind the five relationship verdicts that summarize how you actually spent your year.",
    category: "Story",
    publishedAt: "2026-12-03",
    readTime: "4 min read",
    palette: "violet",
    scene: "glow",
    sections: [
      {
        heading: "Reading the signals in your calendar",
        paragraphs: [
          "Numbers alone can feel clinical. Calling someone a '64% active contributor' is accurate, but calling them 'Committed'—with a wink—captures the reality much faster. Git Wrapped evaluates a small set of signals from your public activity and assigns the first verdict that fits.",
        ],
      },
      {
        heading: "The five statuses",
        paragraphs: [
          "Show up on at least 60% of the days in the year and you earn 'Committed'—rings and everything. If 40% or more of your contributions landed on Saturdays and Sundays, you get 'Weekend fling'.",
          "Put at least 70% of your public commits into a single repository (with twenty or more commits) and you are 'Going steady'. Spread your energy across twelve or more repos and you are 'Seeing other repos'. Everyone else lands on 'It’s complicated'—around one week, gone the next.",
        ],
        callout: "First match wins: consistency, weekend energy, devotion, variety, or mystery.",
      },
      {
        heading: "Playful by design, honest by math",
        paragraphs: [
          "Every verdict is computed deterministically from your active day ratio, weekend share, repository concentration, and repo count. No black-box AI guesses—just clear thresholds paired with a human line.",
        ],
      },
    ],
  },
  {
    slug: "head-to-head-comparing-two-years-of-code",
    title: "Head to Head: Comparing Two Years of Code Without the Ego",
    subtitle: "How the landing form morphs into a two-player duel and puts two handles side by side.",
    category: "Story",
    publishedAt: "2026-12-04",
    readTime: "4 min read",
    palette: "lime",
    scene: "ripple",
    sections: [
      {
        heading: "One form, two modes",
        paragraphs: [
          "On the landing page, clicking 'Head to Head' does not redirect you to another screen or swap out the form. Instead, the single handle field smoothly widens on desktop—or expands downward on mobile—to reveal a second handle input right beside yours.",
          "Because Liquid Glass edges are rendered for a fixed width, the container animates its clip-path and layout without stretching the glass bezel itself.",
        ],
      },
      {
        heading: "What gets compared",
        paragraphs: [
          "Visiting `/vs/left/right` fetches both profiles concurrently on the server and lines them up in a clean lime-tinted comparison table: total contributions, commits, pull requests, reviews, active days, and longest streak.",
          "The higher number in each row lights up in bold lime, turning a friendly rivalry between teammates or friends into an instant conversation starter.",
        ],
      },
      {
        heading: "Friendly context over vanity metrics",
        paragraphs: [
          "A comparison is only fun when it is effortless. No logins, no leaderboards, and no global rankings—just two handles you chose, compared in real time.",
        ],
      },
    ],
  },
  {
    slug: "the-guessing-game-before-the-reveal",
    title: "Why We Make You Guess Before We Show Your Year",
    subtitle: "Pausing the story to ask a question makes the actual number land twice as hard.",
    category: "Story",
    publishedAt: "2026-12-05",
    readTime: "3 min read",
    palette: "violet",
    scene: "ripple",
    sections: [
      {
        heading: "Passive slides fade fast",
        paragraphs: [
          "When you tap through a recap too quickly, big numbers blur together. If you shipped 1,420 contributions this year compared to 1,100 last year, seeing both figures immediately feels like reading a receipt.",
        ],
      },
      {
        heading: "Holding the progress bar",
        paragraphs: [
          "Whenever Git Wrapped detects prior-year data, the Guess chapter pauses the auto-advance timer. It asks you to tap whether you think this year was busier, quieter, or about the same as last year before revealing the delta.",
          "That two-second pause forces your intuition to make a bet. Whether you underestimated your own pace or realized you had a quieter, deeper year, the reveal immediately means something.",
        ],
      },
    ],
  },
  {
    slug: "heat-grain-and-liquid-glass",
    title: "Heat, Grain, and Liquid Glass: Designing Git Wrapped",
    subtitle: "Trading flat SaaS cards for film grain, variable-width typography, and refracting glass.",
    category: "Design",
    publishedAt: "2026-12-06",
    readTime: "5 min read",
    palette: "coral",
    scene: "banner",
    sections: [
      {
        heading: "One dark canvas, three electric inks",
        paragraphs: [
          "Git Wrapped lives on a single deep charcoal surface (`#1c1c1d`). Rather than introducing dozens of UI grays and borders, the entire interface is carried by three high-contrast inks: Violet (`#9d97f7`), Coral (`#fb8b7c`), and Lime (`#cbf26a`).",
          "Every headline, stat, and chapter takes on the active ink, while a subtle SVG film grain is composited directly inside the display text via `background-clip: text` so the type feels printed into the same world as the background.",
        ],
      },
      {
        heading: "One font family, three voices",
        paragraphs: [
          "We use `Mona Sans` across the entire app, leaning on its variable width axis. Headlines stretch to 125% width for editorial presence, body notes sit at normal width for readability, and condensed 75% widths give year marks and repo cards a poster-like punch.",
        ],
      },
      {
        heading: "Refracting controls with Liquid Glass",
        paragraphs: [
          "Buttons, segmented theme pickers, and handle inputs come from `@zakisheriff/liquid-glass`. Instead of opaque boxes, they bend and refract the moving WebGL waves underneath—anchoring interactive controls in the scene without hiding it.",
        ],
      },
    ],
  },
  {
    slug: "one-webgl-shader-seven-scenes",
    title: "One WebGL Shader, Seven Scenes",
    subtitle: "How a single Thermal shader powers every wave, portal, arc, and tunnel across the app.",
    category: "Design",
    publishedAt: "2026-12-07",
    readTime: "5 min read",
    palette: "lime",
    scene: "portal",
    sections: [
      {
        heading: "Avoiding heavy video loops",
        paragraphs: [
          "Shipping seven full-screen looping videos would bloat bundle sizes and stutter between chapter transitions. Instead, Git Wrapped renders every background live on a single HTML5 canvas using a custom WebGL shader called `Thermal`.",
        ],
      },
      {
        heading: "Seven moods from one engine",
        paragraphs: [
          "By switching a `scene` uniform between `ripple`, `arcs`, `flow`, `glow`, `portal`, `tunnel`, and `banner`, the same shader morphs from calm concentric waves to high-speed perspective tunnels—all colored by the active palette.",
        ],
      },
      {
        heading: "Cooling down between themes",
        paragraphs: [
          "When you switch themes on the landing page or advance to a new chapter, the shader does not snap abruptly. It smoothly cools the current wave level down toward zero, swaps the palette and scene, and warms the new waves back up.",
        ],
      },
    ],
  },
  {
    slug: "melted-lettering-inking-type-into-waves",
    title: "Melted Lettering: Inking the Wordmark Into the Waves",
    subtitle: "How the landing title disappears into the shader canvas while staying accessible to screen readers.",
    category: "Design",
    publishedAt: "2026-12-08",
    readTime: "4 min read",
    palette: "violet",
    scene: "ripple",
    sections: [
      {
        heading: "Bridging DOM layout and WebGL",
        paragraphs: [
          "The 'Git Wrapped' wordmark on the home screen is not a static PNG or SVG. It is an `<h1>` element whose bounding box is measured on resize and passed to an offscreen 2D canvas.",
          "`drawWordmark` renders the lockup and the current year at the exact coordinates of that `<h1>`, then uploads the rasterized lettering as a texture to `thermal.setMark`.",
        ],
      },
      {
        heading: "Visible fallback, seamless handoff",
        paragraphs: [
          "Once the shader paints the melted lettering into the waves, the DOM `<h1>` receives `data-drawn='true'`, hiding its own fill while keeping the semantic heading intact for accessibility and search engines.",
          "If WebGL is unavailable or fonts are still loading, the real `<h1>` text remains cleanly visible—zero broken hero states.",
        ],
      },
    ],
  },
  {
    slug: "ripping-open-the-foil-pack-of-top-repos",
    title: "Ripping Open the Foil Pack of Your Top Repos",
    subtitle: "Why your most-committed repositories deserve to be unwrapped like trading cards.",
    category: "Design",
    publishedAt: "2026-12-09",
    readTime: "4 min read",
    palette: "coral",
    scene: "glow",
    sections: [
      {
        heading: "Lists are forgettable",
        paragraphs: [
          "Most year-in-review tools show your top three repositories as a bulleted list with star counts. By the time you finish reading it, you have already forgotten which one was number two.",
        ],
      },
      {
        heading: "Tactile unwrapping",
        paragraphs: [
          "In Git Wrapped, your top repositories arrive sealed inside a metallic foil pack. You drag or tap to tear the pack open, revealing collectible cards that you can flip and inspect one by one.",
          "Each card highlights the repo name, your commit count, primary language, and stars—turning a year of maintenance or side-project obsession into something tactile.",
        ],
      },
    ],
  },
  {
    slug: "making-a-soundtrack-out-of-thin-air",
    title: "Making a Soundtrack Out of Thin Air with Web Audio",
    subtitle: "Why Git Wrapped generates its own ambient audio in the browser—and stays silent until you ask.",
    category: "Design",
    publishedAt: "2026-12-10",
    readTime: "4 min read",
    palette: "lime",
    scene: "flow",
    sections: [
      {
        heading: "Zero audio files, zero buffering",
        paragraphs: [
          "Audio gives a story replay momentum, but shipping multi-megabyte MP3s slows down mobile loads and introduces licensing headaches. Instead, `lib/sound.ts` synthesizes a gentle, responsive soundtrack directly through the Web Audio API.",
        ],
      },
      {
        heading: "Opt-in by default",
        paragraphs: [
          "Nothing is more jarring than a website blasting music the moment a tab opens. Git Wrapped starts muted and keeps the soundtrack off until you explicitly toggle sound on.",
          "When enabled, soft harmonic tones respond as you move through chapters—adding atmosphere without ever competing with your own music.",
        ],
      },
    ],
  },
  {
    slug: "share-cards-built-for-outside-github",
    title: "Share Cards Built for Outside GitHub",
    subtitle: "Drawing crisp, story-sized PNG cards on HTML5 Canvas so your year looks great anywhere.",
    category: "Design",
    publishedAt: "2026-12-11",
    readTime: "4 min read",
    palette: "coral",
    scene: "glow",
    sections: [
      {
        heading: "Screenshots are never enough",
        paragraphs: [
          "Taking a screenshot of a phone screen leaves behind browser chrome, battery icons, and awkward cropping. Git Wrapped includes a dedicated Share Cards chapter that renders high-resolution images tailored for stories and social feeds.",
        ],
      },
      {
        heading: "Client-side Canvas rendering",
        paragraphs: [
          "Using `lib/share-image.ts`, each card—whether it is your total contributions, top languages, commit status, peak day, streak, or top repos—is drawn directly onto an offscreen Canvas with the exact grain, typography, and palette of the story.",
          "Download or share natively in one tap, with zero server-side Puppeteer overhead.",
        ],
      },
    ],
  },
  {
    slug: "motion-with-a-brake-pedal",
    title: "Motion With a Brake Pedal: Respecting Reduced Motion",
    subtitle: "How Git Wrapped keeps its visual identity intact when `prefers-reduced-motion` is enabled.",
    category: "Design",
    publishedAt: "2026-12-12",
    readTime: "3 min read",
    palette: "violet",
    scene: "tunnel",
    sections: [
      {
        heading: "Stillness without stripping the craft",
        paragraphs: [
          "Motion is central to Git Wrapped, but not everyone wants spinning gradients or flowing shaders. When your operating system requests `prefers-reduced-motion: reduce`, our `Backdrop` component detects it immediately.",
        ],
      },
      {
        heading: "A frozen frame of the same wave",
        paragraphs: [
          "Instead of replacing the WebGL canvas with a flat gray box, the shader renders a single calm frame at full intensity (`level = 1`) and stops requesting animation frames. The spectrum button stops cycling, CSS transitions snap cleanly, and the page stays crisp and battery-friendly.",
        ],
      },
    ],
  },
  {
    slug: "no-accounts-no-database-no-tracking",
    title: "No Accounts, No Database, No Tracking",
    subtitle: "Why Git Wrapped runs completely statelessly and forgets your data the moment you close the tab.",
    category: "Engineering",
    publishedAt: "2026-12-13",
    readTime: "4 min read",
    palette: "lime",
    scene: "ripple",
    sections: [
      {
        heading: "No sign-up wall",
        paragraphs: [
          "Most developer recaps ask you to OAuth in, grant broad permissions, and wait for a background worker to email you a link. Git Wrapped skips all of it: type any public GitHub handle and your story opens right away.",
        ],
      },
      {
        heading: "Stateless by architecture",
        paragraphs: [
          "There is no database in this repository, no user table, and no analytics tracker following you between slides. Theme preference is the only thing saved—and it lives solely in your browser’s `localStorage`.",
          "Your GitHub token, whether provided via `.env.local` or your local `gh auth` CLI during development, never leaves the server.",
        ],
      },
    ],
  },
  {
    slug: "keeping-private-repos-private",
    title: "Keeping Private Repos Private, Even When the Token Can See Them",
    subtitle: "How we sanitize GraphQL responses so private repository names never leak into the story.",
    category: "Engineering",
    publishedAt: "2026-12-14",
    readTime: "4 min read",
    palette: "violet",
    scene: "glow",
    sections: [
      {
        heading: "The subtle risk of local tokens",
        paragraphs: [
          "When developers run Git Wrapped locally using `gh auth login` or a personal access token, that token often has read access to private repositories. If an app naively lists every repo returned by the API, a private client project or stealth startup repo could end up on a share card.",
        ],
      },
      {
        heading: "Public-only filtering on the server",
        paragraphs: [
          "Git Wrapped explicitly guards against this in `lib/github-parse.ts`. While aggregate contribution counts can reflect your full year, repository cards, names, descriptions, and language breakdowns are strictly filtered to public repositories.",
          "Private repos stay private—even from your own share cards.",
        ],
      },
    ],
  },
  {
    slug: "taming-githubs-graphql-contribution-calendar",
    title: "Taming GitHub’s GraphQL Contribution Calendar",
    subtitle: "Fetching a full year of commits, PRs, reviews, issues, and historical totals in clean queries.",
    category: "Engineering",
    publishedAt: "2026-12-15",
    readTime: "5 min read",
    palette: "coral",
    scene: "arcs",
    sections: [
      {
        heading: "Why GraphQL beats REST for year-in-review",
        paragraphs: [
          "Reconstructing a full year of activity with GitHub’s REST API would require dozens of paginated event requests—and REST events only go back ninety days. GitHub’s GraphQL `contributionsCollection` gives us the exact 365-day calendar, totals by type, and top repository contributions in one structured query.",
        ],
      },
      {
        heading: "Parsing into a clean story model",
        paragraphs: [
          "`lib/github.ts` fetches the raw GraphQL payload on the server, and `lib/github-parse.ts` plus `lib/stats.ts` transform it into a typed `Wrapped` object. Separating network fetching from pure calculation makes the core math fast and easy to unit-test with Vitest.",
        ],
      },
    ],
  },
  {
    slug: "how-we-calculate-your-loudest-day-and-longest-streak",
    title: "How We Calculate Your Loudest Day and Longest Streak",
    subtitle: "Walking the 365-day contribution calendar to find peak output and unbroken runs.",
    category: "Engineering",
    publishedAt: "2026-12-16",
    readTime: "4 min read",
    palette: "lime",
    scene: "flow",
    sections: [
      {
        heading: "Finding the loudest day",
        paragraphs: [
          "GitHub’s contribution calendar returns weeks of day objects, each with a date and a `contributionCount`. Scanning for the maximum count gives us your loudest day—the exact date you shipped the most in a 24-hour window.",
        ],
      },
      {
        heading: "Tracking streaks without off-by-one bugs",
        paragraphs: [
          "A streak is the longest contiguous sequence of days where `contributionCount > 0`. In `lib/stats.ts`, we walk the sorted days linearly, tracking both the current run and the best run seen so far, recording start and end dates for the winner.",
          "If your longest streak is only a single day, the deck gracefully omits the Streak chapter so the story stays meaningful.",
        ],
      },
    ],
  },
  {
    slug: "demo-mode-without-a-token",
    title: "Building /demo So Anyone Can Try It Without a Token",
    subtitle: "Why deterministic sample data makes onboarding, testing, and sharing effortless.",
    category: "Engineering",
    publishedAt: "2026-12-17",
    readTime: "3 min read",
    palette: "violet",
    scene: "ripple",
    sections: [
      {
        heading: "Zero-friction first run",
        paragraphs: [
          "Asking someone to configure a GitHub token before they even know if they like an app is a recipe for bounce. That is why `/demo` ships out of the box with a complete, realistic `Wrapped` dataset in `lib/demo.ts`.",
        ],
      },
      {
        heading: "Great for contributors, too",
        paragraphs: [
          "Whenever you tweak a shader scene, adjust a slide transition, or test a new Share Card layout, `/demo` lets you jump straight into every single chapter without hitting GitHub’s rate limits or needing network access.",
        ],
      },
    ],
  },
  {
    slug: "what-weekend-commits-actually-say-about-a-year",
    title: "What Weekend Commits Actually Say About a Year",
    subtitle: "Side projects, Sunday bug fixes, and the quiet magic of building outside the 9-to-5.",
    category: "Culture",
    publishedAt: "2026-12-18",
    readTime: "4 min read",
    palette: "coral",
    scene: "flow",
    sections: [
      {
        heading: "Saturday morning energy",
        paragraphs: [
          "Weekday commits often belong to sprints, tickets, and code reviews. Weekend commits tell a different story: they are usually curiosity-driven—a new framework you wanted to try, a CLI tool to scratch your own itch, or a late-night fix you could not stop thinking about.",
        ],
      },
      {
        heading: "Celebrating the Weekend Fling",
        paragraphs: [
          "When 40% or more of your contributions fall on Saturdays and Sundays, Git Wrapped gives you the 'Weekend fling' status. It is a nod to the builders who treat code not just as a job, but as a creative outlet.",
        ],
      },
    ],
  },
  {
    slug: "time-machine-looking-back-at-five-years-of-commits",
    title: "Time Machine: Looking Back at Your Past Years on GitHub",
    subtitle: "Why a quieter commit year often marks your biggest leap in engineering growth.",
    category: "Culture",
    publishedAt: "2026-12-19",
    readTime: "4 min read",
    palette: "violet",
    scene: "tunnel",
    sections: [
      {
        heading: "Output is never linear",
        paragraphs: [
          "Looking at a single year in isolation can feel misleading. Maybe you shipped 2,000 commits two years ago when you were scaffolding a greenfield app, and 700 this year while leading architecture reviews and mentoring teammates.",
        ],
      },
      {
        heading: "Zooming out in the Time Machine",
        paragraphs: [
          "The Time Machine chapter lines up your contribution totals across your previous years on GitHub. Seeing the arc over three, five, or eight years reminds you that every season of a career has a different rhythm—and none of them are wasted.",
        ],
      },
    ],
  },
  {
    slug: "a-year-in-review-for-builders",
    title: "A Year in Review for Builders, Not Just Commit Counters",
    subtitle: "Why pull requests, code reviews, and issues matter just as much as the commit total.",
    category: "Culture",
    publishedAt: "2026-12-20",
    readTime: "4 min read",
    palette: "lime",
    scene: "banner",
    sections: [
      {
        heading: "Shipping is a team sport",
        paragraphs: [
          "Counting commits alone rewards small, noisy pushes and ignores the work that keeps a codebase healthy: reviewing a teammate’s pull request, opening a clear bug report, or unblocking a release.",
        ],
      },
      {
        heading: "Giving every contribution its seat",
        paragraphs: [
          "Git Wrapped breaks your year down across commits, pull requests, reviews, and issues—and celebrates the repositories you kept coming back to. Because a great year on GitHub is measured by what you built and who you helped ship, not just how dark your green squares got.",
        ],
      },
    ],
  },
];

export function getBlogPost(slug: string): BlogPost | undefined {
  return BLOG_POSTS.find((post) => post.slug === slug);
}

export function getAdjacentPosts(slug: string): {
  prev: BlogPost | undefined;
  next: BlogPost | undefined;
} {
  const index = BLOG_POSTS.findIndex((post) => post.slug === slug);
  if (index === -1) return { prev: undefined, next: undefined };
  return {
    prev: index > 0 ? BLOG_POSTS[index - 1] : undefined,
    next: index < BLOG_POSTS.length - 1 ? BLOG_POSTS[index + 1] : undefined,
  };
}
