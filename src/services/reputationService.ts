import type { ReputationReview, SubmitReviewInput } from '../types/reputation';

const REVIEWS_KEY = 'meio_termo_demo_reputation_reviews';

const INITIAL_REVIEWS: ReputationReview[] = [
  {
    id: 'rev-demo-1',
    dealId: 'deal-hist-1',
    dealTitle: 'Q4 Security Audit Retainer',
    reviewerRole: 'buyer',
    reviewerName: 'Alex Rivera',
    targetRole: 'seller',
    targetName: 'Aegis Advisory',
    categories: [
      { label: 'Quality', score: 5 },
      { label: 'Timeliness', score: 5 },
      { label: 'Communication', score: 4 },
    ],
    averageScore: 4.7,
    comment:
      'Thorough audit report delivered ahead of the milestone deadline with clear remediation steps.',
    createdAt: '2026-11-22T15:30:00.000Z',
    isSimulated: true,
  },
  {
    id: 'rev-demo-2',
    dealId: 'deal-hist-2',
    dealTitle: 'API Migration & Hardening',
    reviewerRole: 'seller',
    reviewerName: 'Solstice Cloud Partners',
    targetRole: 'buyer',
    targetName: 'Vanguard FinOps',
    categories: [
      { label: 'Payment Reliability', score: 5 },
      { label: 'Communication', score: 5 },
      { label: 'Cooperation', score: 5 },
    ],
    averageScore: 5.0,
    comment:
      'Prompt milestone inspection and clear technical requirements throughout.',
    createdAt: '2026-11-18T11:10:00.000Z',
    isSimulated: true,
  },
];

const delay = (ms = 200) => new Promise((resolve) => setTimeout(resolve, ms));

function readReviews(): ReputationReview[] {
  try {
    const raw = localStorage.getItem(REVIEWS_KEY);
    return raw ? (JSON.parse(raw) as ReputationReview[]) : INITIAL_REVIEWS;
  } catch {
    return INITIAL_REVIEWS;
  }
}

function writeReviews(reviews: ReputationReview[]): void {
  localStorage.setItem(REVIEWS_KEY, JSON.stringify(reviews));
}

export const reputationService = {
  async getReviews(): Promise<ReputationReview[]> {
    await delay();
    return readReviews();
  },

  async submitReview(input: SubmitReviewInput): Promise<ReputationReview> {
    await delay(250);
    if (input.reviewerRole === input.targetRole) {
      throw new Error('You cannot review your own role.');
    }

    const reviews = readReviews();
    const alreadyReviewed = reviews.some(
      (r) =>
        r.dealId === input.dealId && r.reviewerRole === input.reviewerRole
    );
    if (alreadyReviewed) {
      throw new Error('You have already submitted a review for this deal.');
    }

    const sum = input.categories.reduce((acc, c) => acc + c.score, 0);
    const averageScore = Number((sum / input.categories.length).toFixed(1));

    const created: ReputationReview = {
      id: `rev-${Date.now()}`,
      ...input,
      comment: input.comment.trim(),
      averageScore,
      createdAt: new Date().toISOString(),
      isSimulated: true,
    };

    writeReviews([created, ...reviews]);
    return created;
  },
};
