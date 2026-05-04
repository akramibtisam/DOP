/**
 * ArticlesViewer.tsx  — AFTER DOP refactoring
 *
 * Principles applied:
 *   P1: Business logic moved to articlesUtils.ts (CL-01, CL-02)
 *   P2: Props typed as plain TypeScript interfaces — no class instances (CL-03)
 *
 * The component is now a pure presentation unit. It receives data via props
 * and Redux state, and delegates all decisions to utility functions.
 * Import count reduced from 9 → 6 (CBO improvement).
 */

import { Fragment } from 'react';
import { useStore } from '../../state/storeHooks';
import { classObjectToClassName } from '../../types/style';
import { ArticlePreview } from '../ArticlePreview/ArticlePreview';
import { Pagination } from '../Pagination/Pagination';
import { ArticleViewerState } from './ArticlesViewer.slice';
import { onFavoriteToggle } from './articlesUtils'   // P1: logic imported from util

// P2: plain interface — no class, no methods
export interface ArticlesViewerProps {
  toggleClassName: string;
  tabs: string[];
  selectedTab: string;
  onPageChange?: (index: number) => void;
  onTabChange?: (tab: string) => void;
}

export function ArticlesViewer({
  toggleClassName,
  tabs,
  selectedTab,
  onPageChange,
  onTabChange,
}: ArticlesViewerProps) {
  const { articles, articlesCount, currentPage } = useStore(({ articleViewer }) => articleViewer);
  
  console.log("ibtisam","-------------------")

  return (
    <Fragment>
      <ArticlesTabSet {...{ tabs, selectedTab, toggleClassName, onTabChange }} />
      <ArticleList articles={articles} />
      <Pagination
        currentPage={currentPage}
        count={articlesCount}
        itemsPerPage={10}
        onPageChange={onPageChange}
      />
    </Fragment>
  );
}

// Sub-components remain presentational — no business logic
function ArticlesTabSet({
  tabs,
  toggleClassName,
  selectedTab,
  onTabChange,
}: {
  tabs: string[];
  toggleClassName: string;
  selectedTab: string;
  onTabChange?: (tab: string) => void;
}) {
  return (
    <div className={toggleClassName}>
      <ul className='nav nav-pills outline-active'>
        {tabs.map((tab) => (
          <Tab
            key={tab}
            tab={tab}
            active={tab === selectedTab}
            onClick={() => onTabChange && onTabChange(tab)}
          />
        ))}
      </ul>
    </div>
  );
}

function Tab({ tab, active, onClick }: { tab: string; active: boolean; onClick: () => void }) {
  return (
    <li className='nav-item'>
      <a
        className={classObjectToClassName({ 'nav-link': true, active })}
        href='#'
        onClick={(ev) => {
          ev.preventDefault();
          onClick();
        }}
      >
        {tab}
      </a>
    </li>
  );
}

function ArticleList({ articles }: { articles: ArticleViewerState['articles'] }) {
  return articles.match({
    none: () => (
      <div className='article-preview' key={1}>
        Loading articles...
      </div>
    ),
    some: (articles) => (
      <Fragment>
        {articles.length === 0 && (
          <div className='article-preview' key={1}>
            No articles are here... yet.
          </div>
        )}
        {articles.map(({ article, isSubmitting }, index) => (
          <ArticlePreview
            key={article.slug}
            article={article}
            isSubmitting={isSubmitting}
            onFavoriteToggle={isSubmitting ? undefined : onFavoriteToggle(index, article)}
          />
        ))}
      </Fragment>
    ),
  });
}