/** Plain answers for people, search engines and AI assistants. The about page, its structured data and llms.txt all read from here. */
export const answers = (year: number): Array<[question: string, answer: string]> => [
  ["What is Git Wrapped?", `Git Wrapped by The Atom is a free website that turns a year of GitHub activity into a story you swipe through, in the style of a music year in review. It covers ${year} and earlier years on GitHub.`],
  ["How do I get my GitHub Wrapped?", "Open gitwrapped.theatom.lk, type your GitHub username and press Unwrap it. There is no sign-up and no login."],
  ["What does it show?", "Your first contribution, total contributions, top languages, commit status, busiest day and month, longest streak, top repos and past years. It ends with cards you can share."],
  ["Is it free?", "Yes. Every part of it is free."],
  ["Can I compare two GitHub users?", "Yes. Choose Head to Head and enter two to six usernames. It compares contributions, commits, longest streak, active days, best day, pull requests, languages, stars earned this year and overall stars. Each one is a round, and whoever wins more rounds wins. You can share the result as a card."],
  ["Does it show my private repos?", "No. Private repos are never named. Private contributions are only counted if you have chosen to show them on your GitHub profile."],
  ["Where do the numbers come from?", "From GitHub’s own API. Results are kept for an hour, so a new commit can take that long to appear. Languages are ranked by commits to repos where that language is the main one."],
  ["When does the new year start?", "In February. Through January, it still shows the year that just ended."],
];
