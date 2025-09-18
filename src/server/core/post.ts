import { reddit, context } from '@devvit/web/server';

export const createPost = async () => {
  const { subredditName } = context;

  if (!subredditName) {
    throw new Error('Subreddit name not found in context');
  }

  const post = await reddit.submitPost({
    subredditName,
    title: '🌌 Talent Grid - Cosmic Talent Pool Optimization',
    text: `**Welcome to the Universal Talent Pool, Civilization XA-04409835!**

The multiverse is a dark forest, and our universe needs your creativity to survive the coming interdimensional merger. 

**Your Mission:**
- Draw your weekly cosmic talent (F-Level to SSS-Level rarities)
- Develop creative ideas to optimize these abilities  
- Earn credits based on AI evaluation of your contributions
- Help build our universe's defense capabilities

**Talent Rarity Guide:**
- **F-E Level**: Basic enhancement abilities
- **D-C Level**: Supernatural capabilities  
- **B-A Level**: Reality-influencing powers
- **S-SS-SSS Level**: Universe-rule manipulation (UNIQUE per week)

*"Only the creative survive the dark forest of the multiverse."* - Universal Will

Click below to begin your contribution to the cosmic defense grid!`,
    preview: {
      title: '🌌 Talent Grid',
      description: 'A cosmic-scale talent optimization game where civilizations develop universal abilities through creative ideas. Draw weekly talents, submit development ideas, and earn credits in this universe-spanning creative challenge.',
    },
  });

  return post;
};
