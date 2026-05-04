/**
 * articlesUtils.ts
 * DOP Principle 1: Separate Code from Data
 *
 * All business logic extracted from ArticlesViewer.tsx into pure utility
 * functions. These functions are stateless, side-effect-free, and independently
 * testable without mounting a React component.
 *
 * Change log entry: CL-01
 * Principle applied: P1 — Separate Code from Data (Sharvit, 2022, Chapter 2)
 */

import { Article } from '../../types/article';
import { store } from '../../state/store';
import { favoriteArticle, unfavoriteArticle } from '../../services/conduit';
import { endSubmittingFavorite, startSubmittingFavorite } from './ArticlesViewer.slice';

/**
 * Pure function: determines which API endpoint to call based on tab selection.
 * Previously inlined inside the ArticlesViewer component body.
 */
export function buildFeedEndpoint(tab: string): string {
  return tab === 'feed' ? 'feed' : 'articles';
}

/**
 * Pure function: constructs the visible page range for pagination.
 * No side effects, no component state access.
 */
export function getVisiblePages(totalCount: number, currentPage: number, itemsPerPage = 10): number[] {
  const total = Math.ceil(totalCount / itemsPerPage);
  return Array.from({ length: total }, (_, i) => i + 1).filter(
    (p) => Math.abs(p - currentPage) <= 2
  );
}

/**
 * Extracted handler: manages the favorite/unfavorite toggle action.
 * Previously a closure created inline inside JSX map — now a named,
 * independently testable function.
 *
 * Change log entry: CL-02
 */
export function onFavoriteToggle(index: number, { slug, favorited }: Article) {
  return async () => {
    if (store.getState().app.user.isNone()) {
      location.hash = '#/login';
      return;
    }
    store.dispatch(startSubmittingFavorite(index));
    const article = await (favorited ? unfavoriteArticle(slug) : favoriteArticle(slug));
    store.dispatch(endSubmittingFavorite({ index, article }));
  };
}