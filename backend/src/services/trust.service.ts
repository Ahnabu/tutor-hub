import mongoose from 'mongoose';
import { MarketplacePost } from '../models/MarketplacePost.js';
import { Tuition } from '../models/Tuition.js';
import { MarketplacePostStatus, TuitionStatus } from '../enums/index.js';

export type GuardianTurnoverLevel = 'NEW' | 'LOW' | 'MODERATE' | 'HIGH';

export interface GuardianTrustSummary {
  totalPosts: number;
  hiredCount: number;
  activeTutorsCount: number;
  pausedTutorsCount: number;
  endedTuitionsCount: number;
  shortTenureEndedCount: number;
  turnoverLevel: GuardianTurnoverLevel;
  turnoverLabel: string;
}

const THIRTY_DAYS_MS = 30 * 24 * 60 * 60 * 1000;

/**
 * Batch-computes anti-scam trust & tutor-turnover signals for a set of guardian user IDs.
 */
export async function getGuardianTrustMap(
  guardianIds: mongoose.Types.ObjectId[]
): Promise<Map<string, GuardianTrustSummary>> {
  const uniqueIds = Array.from(new Set(guardianIds.map((id) => id.toString()))).map(
    (id) => new mongoose.Types.ObjectId(id)
  );

  const resultMap = new Map<string, GuardianTrustSummary>();
  if (uniqueIds.length === 0) return resultMap;

  const [postStats, tuitionDocs] = await Promise.all([
    MarketplacePost.aggregate([
      {
        $match: {
          authorId: { $in: uniqueIds },
          deletedAt: { $exists: false },
        },
      },
      {
        $group: {
          _id: '$authorId',
          totalPosts: { $sum: 1 },
          hiredCount: {
            $sum: {
              $cond: [{ $eq: ['$status', MarketplacePostStatus.HIRED] }, 1, 0],
            },
          },
        },
      },
    ]),
    Tuition.find({
      'guardianAccess.guardianUserId': { $in: uniqueIds },
      deletedAt: { $exists: false },
    })
      .select('guardianAccess.guardianUserId status createdAt updatedAt')
      .lean(),
  ]);

  const postMap = new Map<string, { totalPosts: number; hiredCount: number }>();
  for (const row of postStats) {
    postMap.set(row._id.toString(), {
      totalPosts: row.totalPosts || 0,
      hiredCount: row.hiredCount || 0,
    });
  }

  const tuitionAgg = new Map<
    string,
    { active: number; paused: number; ended: number; shortEnded: number }
  >();

  for (const t of tuitionDocs) {
    const gId = t.guardianAccess?.guardianUserId?.toString();
    if (!gId) continue;

    const entry = tuitionAgg.get(gId) || { active: 0, paused: 0, ended: 0, shortEnded: 0 };
    if (t.status === TuitionStatus.ACTIVE) {
      entry.active += 1;
    } else if (t.status === TuitionStatus.PAUSED) {
      entry.paused += 1;
    } else if (t.status === TuitionStatus.ARCHIVED) {
      entry.ended += 1;
      const tenureMs = new Date(t.updatedAt).getTime() - new Date(t.createdAt).getTime();
      if (tenureMs < THIRTY_DAYS_MS) {
        entry.shortEnded += 1;
      }
    }
    tuitionAgg.set(gId, entry);
  }

  for (const id of uniqueIds) {
    const key = id.toString();
    const posts = postMap.get(key) || { totalPosts: 0, hiredCount: 0 };
    const t = tuitionAgg.get(key) || { active: 0, paused: 0, ended: 0, shortEnded: 0 };

    let turnoverLevel: GuardianTurnoverLevel = 'LOW';
    let turnoverLabel = 'Consistent History';

    if (t.shortEnded >= 2 || t.ended >= 3) {
      turnoverLevel = 'HIGH';
      turnoverLabel = 'Frequent Tutor Changes';
    } else if (t.shortEnded === 1 || t.ended === 2) {
      turnoverLevel = 'MODERATE';
      turnoverLabel = 'Moderate Turnover';
    } else if (posts.totalPosts <= 1 && t.active === 0 && t.ended === 0) {
      turnoverLevel = 'NEW';
      turnoverLabel = 'New Guardian';
    }

    resultMap.set(key, {
      totalPosts: posts.totalPosts,
      hiredCount: posts.hiredCount,
      activeTutorsCount: t.active,
      pausedTutorsCount: t.paused,
      endedTuitionsCount: t.ended,
      shortTenureEndedCount: t.shortEnded,
      turnoverLevel,
      turnoverLabel,
    });
  }

  return resultMap;
}
