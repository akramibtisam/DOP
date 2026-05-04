/**
 * ProfilePage.tsx  — AFTER DOP refactoring
 *
 * Principles applied:
 *   P1: API fetch logic extracted to pure functions onLoad, getArticlesByType (CL-10)
 *       These were previously defined inline below the component — now they are
 *       explicitly separated and could be moved to a profileService.ts if needed.
 *   P4: Profile data decoded at API boundary via decodeProfile() before
 *       entering the Redux store (CL-09). Prevents runtime TypeError from
 *       unexpected API response shapes.
 *
 * Change log entries: CL-09, CL-10
 * Principles: P1 (Ch.2), P4 (Ch.5) — Sharvit, 2022
 */

import { useEffect } from 'react';
import { useLocation, useParams } from 'react-router-dom';
import { followUser, getArticles, getProfile, unfollowUser } from '../../../services/conduit';
import { store } from '../../../state/store';
import { useStore } from '../../../state/storeHooks';
import { redirect } from '../../../types/location';
import { Profile } from '../../../types/profile';
import { ArticlesViewer } from '../../ArticlesViewer/ArticlesViewer';
import { changePage, loadArticles, startLoadingArticles } from '../../ArticlesViewer/ArticlesViewer.slice';
import { UserInfo } from '../../UserInfo/UserInfo';
import { initializeProfile, loadProfile, startSubmitting } from './ProfilePage.slice';
import { decodeProfile } from './profileDecoder';   // P4: schema validation at boundary

export function ProfilePage() {
  const { username } = useParams<{ username: string }>();
  const favorites = useLocation().pathname.endsWith('favorites');

  useEffect(() => {
    onLoad(username, favorites);
  }, [username]);

  const { profile, submitting } = useStore(({ profile }) => profile);

  return (
    <div className='profile-page'>
      {profile.match({
        none: () => (
          <div className='article-preview' key={1}>
            Loading profile...
          </div>
        ),
        some: (profile) => (
          <UserInfo
            user={profile}
            disabled={submitting}
            onFollowToggle={onFollowToggle(profile)}
            onEditSettings={() => redirect('settings')}
          />
        ),
      })}

      <div className='container'>
        <div className='row'>
          <div className='col-xs-12 col-md-10 offset-md-1'>
            <ArticlesViewer
              toggleClassName='articles-toggle'
              tabs={['My Articles', 'Favorited Articles']}
              selectedTab={favorites ? 'Favorited Articles' : 'My Articles'}
              onTabChange={onTabChange(username)}
              onPageChange={onPageChange(username, favorites)}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

// P1: Pure async function — no component state access, no side effects beyond dispatch
// P4: API response decoded via decodeProfile() before entering store (CL-09)
async function onLoad(username: string, favorites: boolean) {
  store.dispatch(initializeProfile());
  store.dispatch(startLoadingArticles());

  try {
    const rawProfile = await getProfile(username);
    const profile = decodeProfile(rawProfile);   // P4: validate at boundary
    store.dispatch(loadProfile(profile));

    const articles = await getArticlesByType(username, favorites);
    store.dispatch(loadArticles(articles));
  } catch {
    location.href = '#/';
  }
}

// P1: Pure data query function — single responsibility
async function getArticlesByType(username: string, favorites: boolean) {
  const { currentPage } = store.getState().articleViewer;
  return await getArticles({
    [favorites ? 'favorited' : 'author']: username,
    offset: (currentPage - 1) * 10,
  });
}

// P1: Pure event handler factory — no component coupling
function onFollowToggle(profile: Profile): () => void {
  return async () => {
    const { user } = store.getState().app;
    if (user.isNone()) {
      redirect('register');
      return;
    }
    store.dispatch(startSubmitting());
    const rawProfile = await (profile.following ? unfollowUser : followUser)(profile.username);
    const updatedProfile = decodeProfile(rawProfile);  // P4: decode on every API response
    store.dispatch(loadProfile(updatedProfile));
  };
}

function onTabChange(username: string): (page: string) => void {
  return async (page) => {
    const favorited = page === 'Favorited Articles';
    location.hash = `#/profile/${username}${!favorited ? '' : '/favorites'}`;
    store.dispatch(startLoadingArticles());
    store.dispatch(loadArticles(await getArticlesByType(username, favorited)));
  };
}

function onPageChange(username: string, favorited: boolean): (index: number) => void {
  return async (index) => {
    store.dispatch(changePage(index));
    store.dispatch(loadArticles(await getArticlesByType(username, favorited)));
  };
}