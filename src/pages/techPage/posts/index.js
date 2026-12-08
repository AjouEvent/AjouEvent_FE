import fcmBulkPush from './fcmBulkPush';
import viewCountDirtySet from './viewCountDirtySet';
import subscriptionNotificationSplit from './subscriptionNotificationSplit';
import keywordNotification from './keywordNotification';
import appInitialLoad from './appInitialLoad';
import appDesignTokens from './appDesignTokens';
import appApiLayer from './appApiLayer';

export const TECH_TAGS = ['APP', 'Server'];

// 최신 글이 위로 온다
export const TECH_POSTS = [
  appDesignTokens,
  fcmBulkPush,
  subscriptionNotificationSplit,
  keywordNotification,
  viewCountDirtySet,
  appInitialLoad,
  appApiLayer,
].sort((a, b) => b.date.localeCompare(a.date));

export const findTechPost = (slug) => TECH_POSTS.find((post) => post.slug === slug);

export const formatTechDate = (date) => date.split('-').join('.');
