import { POSTS } from './content';

export const PER_PAGE = 20;
export const TOTAL_PAGES = Math.ceil(POSTS.length / PER_PAGE);
export const blogPath = (page: number) => (page === 1 ? '/blog/' : `/blog/page/${page}/`);
