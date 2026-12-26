export const isLogin = (value: string) => /^[a-z\d](?:[a-z\d]|-(?=[a-z\d])){0,38}$/i.test(value);

/** Every page at the top of the site. A test keeps this in step with the app folder. */
export const PAGES = ["about", "blog", "demo", "vs"];

/** Where someone's story lives. A name that is also a page of this site, or a file such as robots.txt, gets an @ in front. */
export const storyPath = (login: string) => (isLogin(login) && !PAGES.includes(login.toLowerCase()) ? `/${login}` : `/@${login}`);

/** The name in a story's address, with or without the @. */
export const loginFrom = (segment: string) => segment.replace(/^(?:@|%40)/i, "");
