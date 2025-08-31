export type Role = "admin" | "user";
export type Skill = { name: string; confidence: number };


export interface AuthResponse {
  access_token: string;
  token_type?: string;
}

export interface MeResponse {
  id: number;
  username: string;
  role: Role;
}

export interface Task {
  id: number;
  title: string;
  description?: string;
  completed: boolean;
  user_id?: number;
  created_at?: string;
  updated_at?: string;
}

export interface UserLite {
  id: number;
  username: string;
  role: Role;
}


export type Candidate = {
  candidate_id: number;
  name: string;
  email: string;
  years_exp: number;
  github_handle?: string | null;
  skills: Skill[];
};

export type CandidateCreateResponse = Candidate;

export type Job = {
  job_id: number;
  title: string;
  jd_text: string;
  required_skills: string[];
};

export type RankBreakdown = {
  skill_match: number;
  experience: number;
  github: number;
  evidence: number;
};

export type RankRow = {
  candidate_id: number;
  name: string;
  email: string;
  score: number; // 0..1-ish weighted
  breakdown: RankBreakdown;
};

export type ScreeningQuestion = {
  id: string;
  text: string;
  rubric: string[];
};

export type ScreeningStartResponse = {
  session_id: string;
  questions: ScreeningQuestion[];
};

export type ScreeningAnswer = { q: string; a: string; score: number };

export type ScreeningSummary = {
  session_id: string;
  final_score: number;
  transcript: string;
  answers: ScreeningAnswer[];
};

export type JDIssue = { term: string; suggestion: string; pos: number };

export type JDAnalysis = {
  issues: JDIssue[];
  readability_hint: string;
};

export type ScheduleProposal = { slots: string[] };