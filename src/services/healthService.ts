import { SocialAccount, TwoBoxHealth, HealthBoxResult } from '../types';

/**
 * BOX 1 & BOX 2 HEALTH SYSTEM:
 * 
 * - Default Daily Target: 5 posts/content/reels per account.
 * - BOX 2 evaluates today's performance:
 *     1. Number of posts/content/reels published today (target: 5)
 *     2. Today's views generated
 *     3. Increase in followers/subscribers count today
 * - When all daily criteria are met and today's activity is healthy, BOX 2 turns GREEN (TARGET ACHIEVED).
 * - MANDATORY RULE: If BOX 1 is RED, BOX 2 MUST ALWAYS BE RED (blocked by lifetime health).
 */
export function calculateAccountHealth(account: SocialAccount): TwoBoxHealth {
  // --- BOX 1: LIFETIME ACCOUNT HEALTH ---
  let box1: HealthBoxResult;

  const hasLifetimeTargets = Boolean(
    account.targets.minLifetimeViews ||
    account.targets.minSubscribers ||
    account.targets.minLifetimePosts
  );

  const hasLifetimeData = account.lifetimeViews !== null || account.lifetimeSubscribers !== null;

  if (!hasLifetimeTargets) {
    box1 = {
      status: 'GREY',
      label: 'TARGET UNSET',
      reason: 'No lifetime targets set yet. Configure in Admin Panel.',
      actual: account.lifetimeViews ?? account.lifetimeSubscribers ?? null,
      target: null
    };
  } else if (!hasLifetimeData) {
    box1 = {
      status: 'GREY',
      label: 'DATA UNAVAILABLE',
      reason: 'Lifetime channel metrics awaiting API sync.',
      actual: null,
      target: null
    };
  } else {
    const failures: string[] = [];

    if (account.targets.minLifetimeViews !== undefined) {
      const actualViews = account.lifetimeViews ?? 0;
      if (actualViews < account.targets.minLifetimeViews) {
        failures.push(`Views (${actualViews.toLocaleString()} < min ${account.targets.minLifetimeViews.toLocaleString()})`);
      }
    }

    if (account.targets.minSubscribers !== undefined) {
      const actualSubs = account.lifetimeSubscribers ?? 0;
      if (actualSubs < account.targets.minSubscribers) {
        failures.push(`Subscribers (${actualSubs.toLocaleString()} < min ${account.targets.minSubscribers.toLocaleString()})`);
      }
    }

    if (failures.length > 0) {
      box1 = {
        status: 'RED',
        label: 'NEEDS ATTENTION',
        reason: `Lifetime metric below benchmark: ${failures.join(', ')}`,
        actual: account.lifetimeViews,
        target: account.targets.minLifetimeViews,
        metricName: 'Lifetime Views'
      };
    } else {
      box1 = {
        status: 'GREEN',
        label: 'HEALTHY',
        reason: 'All configured lifetime baseline goals achieved.',
        actual: account.lifetimeViews,
        target: account.targets.minLifetimeViews,
        metricName: 'Lifetime Views'
      };
    }
  }

  // --- BOX 2: TODAY'S ACTIVITY (Posts target = 5, plus views and growth evaluation) ---
  let box2: HealthBoxResult;

  // Default target is 5 posts/content/reels per prompt request
  const dailyPostsTarget = account.targets.dailyPostsTarget ?? 5;
  const dailyViewsTarget = account.targets.dailyViewsTarget;
  const dailyFollowerGrowthTarget = account.targets.dailyFollowerGrowthTarget;

  const actualTodayPosts = account.todayPosts ?? 0;
  const actualTodayViews = account.todayViews ?? 0;
  const actualTodayGrowth = account.todayGrowth ?? 0;

  const dailyGaps: string[] = [];

  // 1. Analyze number of posts (target: 5)
  if (actualTodayPosts < dailyPostsTarget) {
    dailyGaps.push(`Posts today (${actualTodayPosts} / target ${dailyPostsTarget})`);
  }

  // 2. Analyze views if target configured
  if (dailyViewsTarget !== undefined && actualTodayViews < dailyViewsTarget) {
    dailyGaps.push(`Views today (${actualTodayViews.toLocaleString()} < target ${dailyViewsTarget.toLocaleString()})`);
  }

  // 3. Analyze growth if target configured
  if (dailyFollowerGrowthTarget !== undefined && actualTodayGrowth < dailyFollowerGrowthTarget) {
    dailyGaps.push(`Followers growth (+${actualTodayGrowth} < target +${dailyFollowerGrowthTarget})`);
  }

  if (dailyGaps.length === 0 && actualTodayPosts >= dailyPostsTarget) {
    box2 = {
      status: 'GREEN',
      label: 'TARGET ACHIEVED',
      reason: `All today's goals completed: ${actualTodayPosts} posts published, ${actualTodayViews.toLocaleString()} views, and +${actualTodayGrowth} new audience.`,
      actual: actualTodayPosts,
      target: dailyPostsTarget,
      metricName: "Today's Posts"
    };
  } else {
    box2 = {
      status: 'RED',
      label: 'BELOW TARGET',
      reason: `Today's gap: ${dailyGaps.join(', ')}`,
      actual: actualTodayPosts,
      target: dailyPostsTarget,
      metricName: "Today's Posts"
    };
  }

  // MANDATORY ENFORCEMENT:
  // If Box 1 is RED, Box 2 is ALWAYS locked to RED
  if (box1.status === 'RED') {
    box2 = {
      status: 'RED',
      label: 'BLOCKED BY LIFETIME HEALTH',
      reason: `Box 2 locked RED because Box 1 (Lifetime Health) failed targets: ${box1.reason}`,
      actual: box2.actual ?? null,
      target: box2.target ?? null,
      metricName: box2.metricName
    };
  }

  return { box1, box2 };
}

export function calculateAggregateHealth(accounts: SocialAccount[]): TwoBoxHealth {
  if (accounts.length === 0) {
    return {
      box1: { status: 'GREY', label: 'NO ACCOUNTS', reason: 'No accounts selected.' },
      box2: { status: 'GREY', label: 'NO ACCOUNTS', reason: 'No accounts selected.' }
    };
  }

  const results = accounts.map(calculateAccountHealth);
  const configuredAccounts = results.filter(r => r.box1.status !== 'GREY');

  let overallBox1: HealthBoxResult;
  if (configuredAccounts.length === 0) {
    overallBox1 = {
      status: 'GREY',
      label: 'TARGETS UNCONFIGURED',
      reason: 'No lifetime account benchmarks configured yet in Admin Panel.',
      actual: null,
      target: null
    };
  } else {
    const box1RedCount = results.filter(r => r.box1.status === 'RED').length;
    const box1GreenCount = results.filter(r => r.box1.status === 'GREEN').length;

    if (box1RedCount > 0) {
      overallBox1 = {
        status: 'RED',
        label: 'NEEDS ATTENTION',
        reason: `${box1RedCount} of ${accounts.length} accounts have failing lifetime health indicators.`,
        actual: box1GreenCount,
        target: accounts.length
      };
    } else {
      overallBox1 = {
        status: 'GREEN',
        label: 'HEALTHY',
        reason: `${box1GreenCount} accounts meet lifetime benchmarks.`,
        actual: box1GreenCount,
        target: accounts.length
      };
    }
  }

  let overallBox2: HealthBoxResult;
  if (overallBox1.status === 'RED') {
    overallBox2 = {
      status: 'RED',
      label: 'SYSTEM LOCKED RED',
      reason: 'Locked RED because Box 1 (Lifetime Company Health) is in critical condition.',
      actual: 0,
      target: accounts.length
    };
  } else {
    const box2RedCount = results.filter(r => r.box2.status === 'RED').length;
    const box2GreenCount = results.filter(r => r.box2.status === 'GREEN').length;

    if (box2GreenCount > 0 && box2RedCount === 0) {
      overallBox2 = {
        status: 'GREEN',
        label: 'TARGET ACHIEVED',
        reason: `All accounts met today's 5-post publishing target, views, and audience growth.`,
        actual: box2GreenCount,
        target: accounts.length
      };
    } else {
      overallBox2 = {
        status: 'RED',
        label: 'BELOW TARGET',
        reason: `${box2RedCount} accounts have not completed today's 5-post or daily views quota.`,
        actual: box2GreenCount,
        target: accounts.length
      };
    }
  }

  return { box1: overallBox1, box2: overallBox2 };
}
