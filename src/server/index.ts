import express from 'express';
import { 
  InitResponse, 
  IncrementResponse, 
  DecrementResponse,
  DrawTalentResponse,
  SubmitIdeaRequest,
  SubmitIdeaResponse,
  GetUserDataResponse,
  Talent,
  UserData,
  IdeaEvaluation
} from '../shared/types/api';
import { redis, reddit, createServer, context, getServerPort } from '@devvit/web/server';
import { createPost } from './core/post';

const app = express();

// Middleware for JSON body parsing
app.use(express.json());
// Middleware for URL-encoded body parsing
app.use(express.urlencoded({ extended: true }));
// Middleware for plain text body parsing
app.use(express.text());

const router = express.Router();

// Mock talents database
// Replace the MOCK_TALENTS array in your server/index.ts with this expanded version:

const MOCK_TALENTS: Talent[] = [
  // F-Level Talents
  {
    id: 'f1',
    name: "Basic Stamina",
    level: 'F',
    rarity: 'F',
    description: "Slightly increased physical endurance for daily activities.",
    weekAssigned: new Date().toISOString()
  },
  {
    id: 'f2',
    name: "Quick Reflexes",
    level: 'F',
    rarity: 'F',
    description: "Marginally faster reaction times in simple situations.",
    weekAssigned: new Date().toISOString()
  },
  
  // E-Level Talents
  {
    id: 'e1',
    name: "Sharp Focus",
    level: 'E',
    rarity: 'E',
    description: "Enhanced concentration for mental tasks.",
    weekAssigned: new Date().toISOString()
  },
  {
    id: 'e2',
    name: "Keen Intuition",
    level: 'E',
    rarity: 'E',
    description: "Better gut feelings about people and situations.",
    weekAssigned: new Date().toISOString()
  },

  // D-Level Talents
  {
    id: 'd1',
    name: "Enhanced Vision",
    level: 'D',
    rarity: 'D',
    description: "See clearly in darkness and perceive minute details from great distances.",
    weekAssigned: new Date().toISOString()
  },
  {
    id: 'd2',
    name: "Perfect Pitch",
    level: 'D',
    rarity: 'D',
    description: "Flawless auditory perception and sound manipulation abilities.",
    weekAssigned: new Date().toISOString()
  },

  // C-Level Talents
  {
    id: 'c1',
    name: "Memory Palace",
    level: 'C',
    rarity: 'C',
    description: "Perfect photographic memory with instant recall capabilities.",
    weekAssigned: new Date().toISOString()
  },
  {
    id: 'c2',
    name: "Pattern Recognition",
    level: 'C',
    rarity: 'C',
    description: "Instantly identify complex patterns in data, behavior, and systems.",
    weekAssigned: new Date().toISOString()
  },

  // B-Level Talents
  {
    id: 'b1',
    name: "Time Dilation",
    level: 'B',
    rarity: 'B',
    description: "Slow down personal time perception for enhanced reaction speeds.",
    weekAssigned: new Date().toISOString()
  },
  {
    id: 'b2',
    name: "Emotional Resonance",
    level: 'B',
    rarity: 'B',
    description: "Feel and influence the emotional states of others nearby.",
    weekAssigned: new Date().toISOString()
  },

  // A-Level Talents
  {
    id: 'a1',
    name: "Probability Sight",
    level: 'A',
    rarity: 'A',
    description: "Visualize probability outcomes of immediate future events.",
    weekAssigned: new Date().toISOString()
  },
  {
    id: 'a2',
    name: "Quantum Entanglement",
    level: 'A',
    rarity: 'A',
    description: "Create instantaneous connections with objects or people across space.",
    weekAssigned: new Date().toISOString()
  },

  // S-Level Talents
  {
    id: 's1',
    name: "Reality Anchor",
    level: 'S',
    rarity: 'S',
    description: "Stabilize local reality against supernatural distortions.",
    weekAssigned: new Date().toISOString()
  },
  {
    id: 's2',
    name: "Dimensional Phase",
    level: 'S',
    rarity: 'S',
    description: "Briefly shift between parallel dimension layers.",
    weekAssigned: new Date().toISOString()
  },

  // SS-Level Talents
  {
    id: 'ss1',
    name: "Matter Transmutation",
    level: 'SS',
    rarity: 'SS',
    description: "Convert any material into another at the atomic level.",
    weekAssigned: new Date().toISOString()
  },
  {
    id: 'ss2',
    name: "Causal Manipulation",
    level: 'SS',
    rarity: 'SS',
    description: "Alter cause-and-effect relationships in localized areas.",
    weekAssigned: new Date().toISOString()
  },

  // SSS-Level Talents
  {
    id: 'sss1',
    name: "Universe Codex",
    level: 'SSS',
    rarity: 'SSS',
    description: "Access and modify the fundamental laws governing reality itself.",
    weekAssigned: new Date().toISOString()
  },
  {
    id: 'sss2',
    name: "Existence Authority",
    level: 'SSS',
    rarity: 'SSS',
    description: "Command over what can and cannot exist within the local universe.",
    weekAssigned: new Date().toISOString()
  }
];

// Utility functions
// Replace the getRandomTalent function in your server/index.ts with this fixed version:

const getRandomTalent = (): Talent => {
  const rarityWeights = {
    'F': 30, 'E': 25, 'D': 20, 'C': 15, 'B': 6, 'A': 3, 'S': 0.8, 'SS': 0.15, 'SSS': 0.05
  };
  
  const random = Math.random() * 100;
  let cumulative = 0;
  
  for (const [rarity, weight] of Object.entries(rarityWeights)) {
    cumulative += weight;
    if (random <= cumulative) {
      const talentsOfRarity = MOCK_TALENTS.filter(t => t.rarity === rarity);
      if (talentsOfRarity.length > 0) {
        return talentsOfRarity[Math.floor(Math.random() * talentsOfRarity.length)];
      }
    }
  }
  
  // Fallback to first talent if no match found
  return MOCK_TALENTS[0];
};

const evaluateIdea = (ideaText: string, talent: Talent): IdeaEvaluation => {
  // Simple heuristic evaluation (replace with AI API later)
  const wordCount = ideaText.split(' ').length;
  const uniqueWords = new Set(ideaText.toLowerCase().split(' ')).size;
  const hasQuestions = ideaText.includes('?');
  const hasConcepts = /\b(amplify|enhance|combine|optimize|evolve|synthesize)\b/i.test(ideaText);
  
  // Base scores
  let creativity = Math.min(100, 40 + (uniqueWords * 2) + (hasQuestions ? 10 : 0) + (hasConcepts ? 15 : 0));
  let feasibility = Math.min(100, 60 + Math.min(30, wordCount) + (wordCount > 50 ? -10 : 0));
  let potential = Math.min(100, 50 + (talent.rarity.length * 10) + (hasConcepts ? 20 : 0));
  
  // Add some randomness
  creativity += Math.floor(Math.random() * 20) - 10;
  feasibility += Math.floor(Math.random() * 15) - 7;
  potential += Math.floor(Math.random() * 25) - 12;
  
  // Clamp values
  creativity = Math.max(30, Math.min(100, creativity));
  feasibility = Math.max(40, Math.min(100, feasibility));
  potential = Math.max(35, Math.min(100, potential));
  
  const overall = Math.floor((creativity + feasibility + potential) / 3);
  const creditsEarned = Math.floor(overall / 10) + Math.floor(Math.random() * 5);
  
  const feedback = `Your idea shows ${creativity > 80 ? 'exceptional' : creativity > 70 ? 'good' : 'decent'} creativity (${creativity}/100). ` +
                  `${feasibility > 85 ? 'Highly feasible implementation.' : feasibility > 70 ? 'Feasible with some constraints.' : 'Consider practical limitations.'} (${feasibility}/100) ` +
                  `${potential > 80 ? 'Tremendous growth potential!' : potential > 70 ? 'Good development potential.' : 'Moderate potential for expansion.'} (${potential}/100)`;
  
  return {
    creativity,
    feasibility,
    potential,
    overall,
    creditsEarned,
    feedback
  };
};

// Original counter routes (keep for compatibility)
router.get<{ postId: string }, InitResponse | { status: string; message: string }>(
  '/api/init',
  async (_req, res): Promise<void> => {
    const { postId } = context;

    if (!postId) {
      console.error('API Init Error: postId not found in devvit context');
      res.status(400).json({
        status: 'error',
        message: 'postId is required but missing from context',
      });
      return;
    }

    try {
      const [count, username] = await Promise.all([
        redis.get('count'),
        reddit.getCurrentUsername(),
      ]);

      res.json({
        type: 'init',
        postId: postId,
        count: count ? parseInt(count) : 0,
        username: username ?? 'anonymous',
      });
    } catch (error) {
      console.error(`API Init Error for post ${postId}:`, error);
      let errorMessage = 'Unknown error during initialization';
      if (error instanceof Error) {
        errorMessage = `Initialization failed: ${error.message}`;
      }
      res.status(400).json({ status: 'error', message: errorMessage });
    }
  }
);

router.post<{ postId: string }, IncrementResponse | { status: string; message: string }, unknown>(
  '/api/increment',
  async (_req, res): Promise<void> => {
    const { postId } = context;
    if (!postId) {
      res.status(400).json({
        status: 'error',
        message: 'postId is required',
      });
      return;
    }

    res.json({
      count: await redis.incrBy('count', 1),
      postId,
      type: 'increment',
    });
  }
);

router.post<{ postId: string }, DecrementResponse | { status: string; message: string }, unknown>(
  '/api/decrement',
  async (_req, res): Promise<void> => {
    const { postId } = context;
    if (!postId) {
      res.status(400).json({
        status: 'error',
        message: 'postId is required',
      });
      return;
    }

    res.json({
      count: await redis.incrBy('count', -1),
      postId,
      type: 'decrement',
    });
  }
);

// New Talent Grid routes
router.get('/api/user-data', async (_req, res): Promise<void> => {
  const { postId } = context;
  
  if (!postId) {
    res.status(400).json({ status: 'error', message: 'postId is required' });
    return;
  }

  try {
    const username = await reddit.getCurrentUsername();
    const userKey = `user:${username}:${postId}`;
    
    const userData = await redis.get(userKey);
    let parsedData: UserData;
    
    if (userData) {
      parsedData = JSON.parse(userData);
    } else {
      // Initialize new user
      parsedData = {
        username: username ?? 'anonymous',
        currentTalent: null,
        credits: 100,
        lastDraw: '',
        totalIdeasSubmitted: 0,
        bestScore: 0
      };
    }

    const response: GetUserDataResponse = {
      type: 'user-data',
      postId,
      userData: parsedData
    };

    res.json(response);
  } catch (error) {
    console.error('Error getting user data:', error);
    res.status(500).json({ status: 'error', message: 'Failed to get user data' });
  }
});

router.post('/api/draw-talent', async (_req, res): Promise<void> => {
  const { postId } = context;
  
  if (!postId) {
    res.status(400).json({ status: 'error', message: 'postId is required' });
    return;
  }

  try {
    const username = await reddit.getCurrentUsername();
    const userKey = `user:${username}:${postId}`;
    
    // Get current user data
    let userData: UserData;
    const existingData = await redis.get(userKey);
    
    if (existingData) {
      userData = JSON.parse(existingData);
    } else {
      userData = {
        username: username ?? 'anonymous',
        currentTalent: null,
        credits: 100,
        lastDraw: '',
        totalIdeasSubmitted: 0,
        bestScore: 0
      };
    }

    // Check if user can draw this week
    const today = new Date();
    const weekStart = new Date(today.setDate(today.getDate() - today.getDay()));
    const lastDrawDate = userData.lastDraw ? new Date(userData.lastDraw) : null;
    
    if (lastDrawDate && lastDrawDate >= weekStart) {
      res.status(400).json({ status: 'error', message: 'Already drawn this week' });
      return;
    }

    // Draw new talent
    const newTalent = getRandomTalent();
    userData.currentTalent = newTalent;
    userData.lastDraw = new Date().toISOString();

    // Save updated user data
    await redis.set(userKey, JSON.stringify(userData));

    const response: DrawTalentResponse = {
      type: 'draw-talent',
      postId,
      talent: newTalent,
      userData
    };

    res.json(response);
  } catch (error) {
    console.error('Error drawing talent:', error);
    res.status(500).json({ status: 'error', message: 'Failed to draw talent' });
  }
});

router.post('/api/submit-idea', async (req, res): Promise<void> => {
  const { postId } = context;
  
  if (!postId) {
    res.status(400).json({ status: 'error', message: 'postId is required' });
    return;
  }

  try {
    const { ideaText, talentId }: SubmitIdeaRequest = req.body;
    
    if (!ideaText || !talentId) {
      res.status(400).json({ status: 'error', message: 'ideaText and talentId are required' });
      return;
    }

    const username = await reddit.getCurrentUsername();
    const userKey = `user:${username}:${postId}`;
    
    // Get current user data
    const existingData = await redis.get(userKey);
    if (!existingData) {
      res.status(400).json({ status: 'error', message: 'User data not found' });
      return;
    }

    const userData: UserData = JSON.parse(existingData);
    
    if (!userData.currentTalent || userData.currentTalent.id !== talentId) {
      res.status(400).json({ status: 'error', message: 'Invalid talent' });
      return;
    }

    // Evaluate the idea
    const evaluation = evaluateIdea(ideaText, userData.currentTalent);
    
    // Update user data
    userData.credits += evaluation.creditsEarned;
    userData.totalIdeasSubmitted += 1;
    userData.bestScore = Math.max(userData.bestScore, evaluation.overall);

    // Save updated user data
    await redis.set(userKey, JSON.stringify(userData));

    // Store the idea for potential community post creation
    const ideaKey = `idea:${username}:${Date.now()}`;
    await redis.set(ideaKey, JSON.stringify({
      username,
      ideaText,
      talent: userData.currentTalent,
      evaluation,
      timestamp: new Date().toISOString()
    }));

    const response: SubmitIdeaResponse = {
      type: 'submit-idea',
      postId,
      evaluation,
      userData
    };

    res.json(response);
  } catch (error) {
    console.error('Error submitting idea:', error);
    res.status(500).json({ status: 'error', message: 'Failed to submit idea' });
  }
});

// Original routes for app installation
router.post('/internal/on-app-install', async (_req, res): Promise<void> => {
  try {
    const post = await createPost();

    res.json({
      status: 'success',
      message: `Post created in subreddit ${context.subredditName} with id ${post.id}`,
    });
  } catch (error) {
    console.error(`Error creating post: ${error}`);
    res.status(400).json({
      status: 'error',
      message: 'Failed to create post',
    });
  }
});

router.post('/internal/menu/post-create', async (_req, res): Promise<void> => {
  try {
    const post = await createPost();

    res.json({
      navigateTo: `https://reddit.com/r/${context.subredditName}/comments/${post.id}`,
    });
  } catch (error) {
    console.error(`Error creating post: ${error}`);
    res.status(400).json({
      status: 'error',
      message: 'Failed to create post',
    });
  }
});

// Use router middleware
app.use(router);

// Get port from environment variable with fallback
const port = getServerPort();

const server = createServer(app);
server.on('error', (err) => console.error(`server error; ${err.stack}`));
server.listen(port);
