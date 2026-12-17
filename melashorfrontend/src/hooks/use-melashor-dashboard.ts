import { useMemo, useDeferredValue, use, useState, useActionState, startTransition, useEffect, useEffectEvent } from "react";
import { getResourceOfDashboard, invalidateDashboardResource } from "../lib/dashboardResource";
import { type TimeLinePageResponse, type DashboardData, type followResponse, type UserProfile, type FeedItem } from "../types";
import { feedApi } from "../lib/api";

export function useMelaShorDashboard(activeUserId: string) {

    const dashboardPromise = useMemo(() => getResourceOfDashboard(activeUserId), [activeUserId]);

    const initialData = use<DashboardData>(dashboardPromise);

    const [searchQuery, setSearchQuery] = useState('');

    const [followingIds, setFollowingIds] =
        useState<string[]>(initialData.following.targetUserIds);

    const [selectedTimelineUserId, setSelectedTimelineUserId] =
        useState<string>(initialData.following.targetUserIds[0] ?? '');

    const [composerUserId, setcomposerUserId] = useState(activeUserId);

    const [homeFeed, setHomeFeed] = useState<TimeLinePageResponse>(initialData.homefeed);

    const [selectedUserFeed, setSelectedUserFeed] = useState<TimeLinePageResponse>(initialData.profileFeed);

    const activeUser = useMemo(
        () => initialData.users.find((user) => user.userId === activeUserId)
            ?? initialData.users[0],
        [activeUserId, initialData.users])

    const deferredSearchQuery = useDeferredValue(searchQuery);

    const filteredUser = useMemo(() => {
        const query = deferredSearchQuery.trim().toLowerCase();
        if (!query) {
            return initialData.users;
        }
        return initialData.users.filter(
            (user) => {
                let filterby = `${user.name}${user.handle}${user.profileBio}`;
                return filterby.toLowerCase().includes(query);
            })

    }, [deferredSearchQuery, initialData])


    function selectTimelineUser(user: UserProfile) {
        setSelectedTimelineUserId(user.userId);
    }
    const composerUser = useMemo(() =>
        initialData.users.find(user => user.userId === composerUserId) ?? activeUser, [activeUser, composerUserId, initialData.users]);


    const selectedTimeLineUser = useMemo(
        () => initialData.users.find((user) => user.userId === selectedTimelineUserId) ?? activeUser,
        [activeUser, initialData.users, selectedTimelineUserId]
    )
    useEffect(() => {


        return () => {
            setHomeFeed(initialData.homefeed);
            setSelectedUserFeed(initialData.profileFeed);
            setcomposerUserId(activeUserId);
            setSearchQuery('');
            setSelectedTimelineUserId(activeUserId);
            setFollowingIds(initialData.following.targetUserIds);
        }
    }, [activeUserId, initialData]);

    const refreshAll = useEffectEvent(async () => {
        invalidateDashboardResource(activeUserId)

        const nextData = await getResourceOfDashboard(activeUserId);

        startTransition(() => {
            setHomeFeed(nextData.homefeed);
            setFollowingIds(nextData.following.targetUserIds);


            if (selectedTimelineUserId === activeUserId) {
                setSelectedUserFeed(nextData.profileFeed);
            }
        })
    })


    async function handleFollowToggle(
        targetUserId: string
    ): Promise<followResponse> {
        const currentlyFollowing = followingIds.includes(targetUserId);
        const response = currentlyFollowing ?
            await feedApi.unFollowUser(activeUserId, targetUserId) :
            await feedApi.followUser(activeUserId, targetUserId);

        setFollowingIds((previous) => currentlyFollowing ? previous.filter((id) =>
            id !== targetUserId) : [...previous, targetUserId]);

        await refreshAll();


        return response;
    }

    async function loadHomeMore() {
        if (!homeFeed.nextCursor) {
            return;
        }
        const nextPage = await feedApi.getHomeFeed(activeUserId, homeFeed.nextCursor);

        startTransition(() => {
            setHomeFeed({
                ...nextPage,
                feedItems: [...homeFeed.feedItems, ...nextPage.feedItems]
            })
        })
    }

    async function loadMoreSelectedUser() {
        if (!selectedUserFeed.nextCursor) {
            return;
        }
        const nextPage = await feedApi.getUserFeed(selectedTimelineUserId, selectedUserFeed.nextCursor);

        startTransition(() => {
            setSelectedUserFeed({
                ...nextPage,
                feedItems: [...selectedUserFeed.feedItems, ...nextPage.feedItems]
            })
        })
    }

    useEffect(() => {
        let cancelled = false;
        feedApi.getUserFeed(selectedTimelineUserId).then((nextFeed) => {
            if (cancelled) {
                return;
            }
            void startTransition(() => {
                setSelectedUserFeed(nextFeed)
            })
        })
        return () => {
            cancelled = true;
        }
    }, [selectedTimelineUserId])

    type postActionState = {
        error: string | null;
        submitted: boolean;
    }

    const [postState, submitPost, isPosting] = useActionState<postActionState, FormData>(
        async (_previousState, formData) => {
            const content = String(formData.get('content') ?? '').trim();
            if (!content) {
                return {
                    error: 'Write Something worth posting',
                    submitted: false
                }
            }
            if (content.length > 200) {
                return {
                    error: 'Post is capped at 200 characters',
                    submitted: false
                }
            }

            const authorId = String(formData.get('authorId') ?? composerUserId);
            const created = await feedApi.createPost(authorId, content);

            const optimisticItem = mapPosttoFeedItem(created);

            startTransition(() =>
                setHomeFeed((previous) => ({
                    ...previous,
                    totalItems: previous.totalItems + 1,
                    feedItems: [optimisticItem, ...previous.feedItems],
                })))
            if (authorId === selectedTimelineUserId) {
                setSelectedUserFeed((previous) => ({
                    ...previous,
                    totalItems: previous.totalItems + 1,
                    feedItems: [optimisticItem, ...previous.feedItems],
                }))
            }
            return { error: null, submitted: false }
        },
        { error: null, submitted: false }
    )

    function mapPosttoFeedItem(post: Awaited<ReturnType<typeof feedApi.createPost>>): FeedItem {
        return {
            postId: post.postId,
            authorId: post.authorId,
            authorHandle: post.authorHandle,
            authorName: post.authorName,
            content: post.content,
            createdAt: post.createdAt,
            rankingScore: 0.99,
            deliveryStrategy: 'Fanout' + 'Chache refresh',
            rankingReason: 'Fresh Post boosted for immediate Visibility'
        }
    }

    return {
        users: initialData.users,
        activeUser,
        searchQuery,
        setSearchQuery,
        filteredUser,
        followingIds,
        selectedTimeLineUser,
        selectTimelineUser,
        handleFollowToggle,
        composerUser,
        setcomposerUserId,
        postState,
        submitPost,
        isPosting,
        selectedUserFeed,
        composerUserId,
        homeFeed,
        loadHomeMore,
        loadMoreSelectedUser
    }
}