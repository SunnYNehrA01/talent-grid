import { useCallback, useEffect, useState } from 'react';
import type { 
  InitResponse,
  DrawTalentResponse,
  SubmitIdeaResponse,
  GetUserDataResponse,
  UserData,
  Talent,
  IdeaEvaluation,
  SubmitIdeaRequest
} from '../../shared/types/api';

interface TalentGridState {
  userData: UserData | null;
  loading: boolean;
  error: string | null;
}

export const useTalentGrid = () => {
  const [state, setState] = useState<TalentGridState>({
    userData: null,
    loading: true,
    error: null,
  });
  const [postId, setPostId] = useState<string | null>(null);

  // Initialize and fetch user data
  useEffect(() => {
    const init = async () => {
      try {
        // First get basic init data for postId and username
        const initRes = await fetch('/api/init');
        if (!initRes.ok) throw new Error(`HTTP ${initRes.status}`);
        const initData: InitResponse = await initRes.json();
        if (initData.type !== 'init') throw new Error('Unexpected response');
        
        setPostId(initData.postId);

        // Then get talent grid specific user data
        const userRes = await fetch('/api/user-data');
        if (!userRes.ok) throw new Error(`HTTP ${userRes.status}`);
        const userData: GetUserDataResponse = await userRes.json();
        if (userData.type !== 'user-data') throw new Error('Unexpected response');

        setState({
          userData: {
            ...userData.userData,
            username: initData.username // Ensure we have the latest username
          },
          loading: false,
          error: null
        });
      } catch (err) {
        console.error('Failed to initialize talent grid', err);
        setState({
          userData: null,
          loading: false,
          error: err instanceof Error ? err.message : 'Failed to load'
        });
      }
    };
    void init();
  }, []);

  const drawTalent = useCallback(async (): Promise<Talent | null> => {
    if (!postId) {
      console.error('No postId — cannot draw talent');
      return null;
    }

    try {
      const res = await fetch('/api/draw-talent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({}),
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.message || `HTTP ${res.status}`);
      }

      const data: DrawTalentResponse = await res.json();
      if (data.type !== 'draw-talent') throw new Error('Unexpected response');

      setState(prev => ({
        ...prev,
        userData: data.userData,
        error: null
      }));

      return data.talent;
    } catch (err) {
      console.error('Failed to draw talent', err);
      setState(prev => ({
        ...prev,
        error: err instanceof Error ? err.message : 'Failed to draw talent'
      }));
      return null;
    }
  }, [postId]);

  const submitIdea = useCallback(async (ideaText: string, talentId: string): Promise<IdeaEvaluation | null> => {
    if (!postId) {
      console.error('No postId — cannot submit idea');
      return null;
    }

    try {
      const requestBody: SubmitIdeaRequest = {
        ideaText,
        talentId
      };

      const res = await fetch('/api/submit-idea', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(requestBody),
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.message || `HTTP ${res.status}`);
      }

      const data: SubmitIdeaResponse = await res.json();
      if (data.type !== 'submit-idea') throw new Error('Unexpected response');

      setState(prev => ({
        ...prev,
        userData: data.userData,
        error: null
      }));

      return data.evaluation;
    } catch (err) {
      console.error('Failed to submit idea', err);
      setState(prev => ({
        ...prev,
        error: err instanceof Error ? err.message : 'Failed to submit idea'
      }));
      return null;
    }
  }, [postId]);

  const canDrawTalent = useCallback((): boolean => {
    if (!state.userData) return false;
    
    const today = new Date();
    const weekStart = new Date(today.setDate(today.getDate() - today.getDay()));
    const lastDrawDate = state.userData.lastDraw ? new Date(state.userData.lastDraw) : null;
    
    return !lastDrawDate || lastDrawDate < weekStart;
  }, [state.userData]);

  const clearError = useCallback(() => {
    setState(prev => ({ ...prev, error: null }));
  }, []);

  return {
    ...state,
    drawTalent,
    submitIdea,
    canDrawTalent,
    clearError,
    // Convenience getters
    currentTalent: state.userData?.currentTalent || null,
    credits: state.userData?.credits || 0,
    username: state.userData?.username || 'Anonymous',
    totalIdeasSubmitted: state.userData?.totalIdeasSubmitted || 0,
    bestScore: state.userData?.bestScore || 0,
  } as const;
};
