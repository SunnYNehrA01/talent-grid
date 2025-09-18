// Keep your existing types and add these new ones

export interface InitResponse {
  type: 'init';
  postId: string;
  count: number;
  username: string;
}

export interface IncrementResponse {
  type: 'increment';
  postId: string;
  count: number;
}

export interface DecrementResponse {
  type: 'decrement';
  postId: string;
  count: number;
}

// New Talent Grid API types
export interface Talent {
  id: string;
  name: string;
  level: string;
  rarity: 'F' | 'E' | 'D' | 'C' | 'B' | 'A' | 'S' | 'SS' | 'SSS';
  description: string;
  weekAssigned: string;
}

export interface UserData {
  username: string;
  currentTalent: Talent | null;
  credits: number;
  lastDraw: string;
  totalIdeasSubmitted: number;
  bestScore: number;
}

export interface IdeaEvaluation {
  creativity: number;
  feasibility: number;
  potential: number;
  overall: number;
  creditsEarned: number;
  feedback: string;
}

export interface DrawTalentResponse {
  type: 'draw-talent';
  postId: string;
  talent: Talent;
  userData: UserData;
}

export interface SubmitIdeaRequest {
  ideaText: string;
  talentId: string;
}

export interface SubmitIdeaResponse {
  type: 'submit-idea';
  postId: string;
  evaluation: IdeaEvaluation;
  userData: UserData;
}

export interface GetUserDataResponse {
  type: 'user-data';
  postId: string;
  userData: UserData;
}
