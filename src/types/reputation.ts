export interface ReputationReview {
  id: string;
  dealId: string;
  dealTitle: string;
  reviewerRole: 'buyer' | 'seller';
  reviewerName: string;
  targetRole: 'buyer' | 'seller';
  targetName: string;
  categories: {
    label: string;
    score: number; // 1..5
  }[];
  averageScore: number;
  comment: string;
  createdAt: string;
  isSimulated: true;
}

export interface SubmitReviewInput {
  dealId: string;
  dealTitle: string;
  reviewerRole: 'buyer' | 'seller';
  reviewerName: string;
  targetRole: 'buyer' | 'seller';
  targetName: string;
  categories: {
    label: string;
    score: number;
  }[];
  comment: string;
}
