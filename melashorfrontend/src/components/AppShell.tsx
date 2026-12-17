import { useNavigate, useSearchParams } from "react-router-dom";
import { useMelaShorDashboard } from "../hooks/use-melashor-dashboard";
import { useState } from "react";
import { FiSearch } from "react-icons/fi";
import { UserCard } from "./UserCard";
import { FeedCard } from "./FeedCard";
import { getDeliverySourceLabel } from "../lib/displayof-feed";

type AppShellProps = {
  activeUserId: string;
};

export function AppShell({ activeUserId }: AppShellProps) {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const {
    users,
    activeUser,
    searchQuery,
    setSearchQuery,
    filteredUser,
    followingIds,
    selectedTimeLineUser,
    selectTimelineUser,
    handleFollowToggle,
    setcomposerUserId,
    postState,
    isPosting,
    selectedUserFeed,
    homeFeed,
    submitPost,
    composerUser,
    loadHomeMore,
    loadMoreSelectedUser,
  } = useMelaShorDashboard(activeUserId);

  const [isSearchOpen, setIsSearchOpen] = useState(false);

  const [followBusyId, setFollowBusyId] = useState<string | null>(null);

  const followedUsers = filteredUser.filter(
    (user) =>
      user.userId !== activeUserId && followingIds.includes(user.userId),
  );

  const suggestedUsers = filteredUser.filter(
    (user) =>
      user.userId !== activeUserId && !followingIds.includes(user.userId),
  );

  const selectedTimeLineSourceLabel =
    selectedUserFeed.feedItems.length > 0
      ? getDeliverySourceLabel(selectedUserFeed.feedItems[0])
      : null;

  function renderUserCards(userIdGroup: "followed" | "suggested") {
    const source = userIdGroup === "followed" ? followedUsers : suggestedUsers;
    return source.map((user) => (
      <UserCard
        key={user.userId}
        user={user}
        isSelectedTimeLineUser={user.userId === selectedTimeLineUser.userId}
        isFollowing={followingIds.includes(user.userId)}
        isBusy={followBusyId === user.userId}
        onSelectedTimelineUser={selectTimelineUser}
        onToggleFollow={async (userId) => {
          try {
            setFollowBusyId(userId);
            await handleFollowToggle(userId);
          } finally {
            setFollowBusyId(null);
          }
        }}
      />
    ));
  }

  return (
    <div className="page-shell">
      <header className="topbar">
        <div className="brand">
          <h1>MelaShor</h1>
          <p>Social Feed</p>
        </div>

        <div className="topbar-actions">
          <label className="toolbar-select-label">
            Viewer
            <select
              className="toolbar-select"
              value={activeUserId}
              onChange={(event) => {
                const param = new URLSearchParams(searchParams);
                param.set("user", event.target.value);
                navigate({ search: param.toString() });
              }}
            >
              {users.map((user) => (
                <option key={user.userId} value={user.userId}>
                  {user.name}
                </option>
              ))}
            </select>
          </label>
        </div>
      </header>
      <main className="workspace three-column">
        <section className="column-stack">
          <section className="panel roster-panel">
            <div className="panel-header panel-header-search">
              <div className="panel-title-with-search">
                <p className="head">Following</p>
                <div className="panel-title-row">
                  <h2>{activeUser.name}</h2>
                  <button
                    aria-expanded={isSearchOpen}
                    aria-label={isSearchOpen ? "Hide Search" : "Show search"}
                    className="icon-button"
                    type="button"
                    onClick={() => setIsSearchOpen((previous) => !previous)}
                  >
                    <FiSearch />
                  </button>
                </div>
                {!isSearchOpen ? (
                  <input
                    aria-label="search people"
                    className="search-input"
                    placeholder="Search"
                    value={searchQuery}
                    onChange={(event) => setSearchQuery(event.target.value)}
                  />
                ) : null}
              </div>
            </div>
            <div className="user-list">
              {followedUsers.length > 0 ? (
                renderUserCards("followed")
              ) : (
                <p className="empty-text">No Followed Users Yet</p>
              )}
            </div>
          </section>
          <section className="panel roster-panel">
            <div className="panel-header">
              <div>
                <p className="eyebrows">Suggested</p>
                <h2>Discover People</h2>
              </div>
            </div>
            <div className="user-list">
              {suggestedUsers.length > 0 ? (
                renderUserCards("suggested")
              ) : (
                <p className="empty-text">No Suggestions right no w</p>
              )}
            </div>
          </section>
          <section className="panel composer-panel">
            <div className="panel-header">
              <p className="eyebrow">Create post</p>
              <h2>whats happening</h2>
            </div>

            <form action={submitPost} className="composer-form">
              <label className="composer-select-label">
                Post as
                <select
                  className="composer-select"
                  name="authorId"
                  value={composerUser.userId}
                  onChange={(event) => setcomposerUserId(event.target.value)}
                >
                  {users.map((user) => {
                    return (
                      <option key={user.userId} value={user.userId}>
                        {user.name} @{user.handle}
                      </option>
                    );
                  })}
                </select>
              </label>
              <textarea
                name="content"
                maxLength={200}
                placeholder={`whats on your mind, ${composerUser.name.split(" ")[0]}?`}
                rows={4}
              />
              <div className="composer-footer">
                <p>{postState.error ?? "Share an Update"}</p>
                <button
                  className="primary-buttoon"
                  type="submit"
                  disabled={isPosting}
                >
                  {isPosting ? "Posting...." : "Post"}
                </button>
              </div>
            </form>
          </section>
          <section className="panel feed-panel">
            <div className="panel-header">
              <div>
                <p className="eyebrows">Home timeline</p>
                <h2>{activeUser.name} 's feed'</h2>
              </div>
            </div>
            <div className="feed-list">
              {homeFeed.feedItems.map((item) => (
                <FeedCard item={item} key={item.postId}></FeedCard>
              ))}
            </div>
            <div className="feed-footer">
              <p>{homeFeed.totalItems} posts</p>
              <button
                className="secondary-button"
                type="button"
                onClick={() => void loadHomeMore()}
                disabled={!homeFeed.nextCursor}
              >
                {homeFeed.nextCursor ? "Load more posts" : "No More posts"}
              </button>
            </div>
          </section>
        </section>
        <section className="column-stack">
          <section className="panel feed-panel">
            <div className="panel-header stacked">
              <div className="panel-title-with-meta">
                <div className="panel-meta-row">
                  <p className="eyebrows">User timeline</p>
                  {selectedTimeLineSourceLabel ? (
                    <span className="source-pill">
                      {selectedTimeLineSourceLabel}
                    </span>
                  ) : null}
                </div>
                <h2>{selectedTimeLineUser.name}'s Posts</h2>
              </div>
              <label className="toolbar-select-label full-width">
                <select
                  className="toolbar-select"
                  value={selectedTimeLineUser.userId}
                  onChange={(event) => {
                    const nextUser = users.find(
                      (user) => user.userId === event.target.value,
                    );
                    if (nextUser) {
                      selectTimelineUser(nextUser);
                    }
                  }}
                >
                  {users.map((user) => (
                    <option key={user.userId} value={user.userId}>
                      {user.name}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <div className="feed-list">
              {selectedUserFeed.feedItems.map((item) => (
                <FeedCard
                  item={item}
                  key={item.postId}
                  showSourcePill={false}
                />
              ))}
            </div>
            <div className="feed-footer">
              <p>{selectedUserFeed.totalItems}</p>
              <button
                className="secondary-button"
                type="button"
                onClick={() => void loadMoreSelectedUser()}
                disabled={!selectedUserFeed.nextCursor}
              >
                {selectedUserFeed.nextCursor
                  ? "Load more posts"
                  : "No more posts"}
              </button>
            </div>
          </section>
        </section>
      </main>
    </div>
  );
}
