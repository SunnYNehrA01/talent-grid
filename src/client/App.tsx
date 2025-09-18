import { navigateTo } from '@devvit/web/client';
import { useState } from 'react';
import { useTalentGrid } from './hooks/useTalentGrid';

// Utility functions
const getRarityColor = (rarity: string): string => {
  const colors: Record<string, string> = {
    'F': '#8B4513', // Brown
    'E': '#808080', // Gray
    'D': '#90EE90', // Light Green
    'C': '#87CEEB', // Sky Blue
    'B': '#9370DB', // Medium Purple
    'A': '#FFD700', // Gold
    'S': '#FF6347', // Red-Orange
    'SS': '#FF1493', // Deep Pink
    'SSS': '#FF0000' // Red
  };
  return colors[rarity] || '#808080';
};

export const App = () => {
  const { 
    userData, 
    loading, 
    error, 
    drawTalent, 
    submitIdea, 
    canDrawTalent,
    currentTalent,
    credits,
    username,
    clearError
  } = useTalentGrid();
  
  const [ideaText, setIdeaText] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showTalentDetails, setShowTalentDetails] = useState(false);
  const [feedback, setFeedback] = useState<string>('');

  // Handle talent draw
  const handleTalentDraw = async () => {
    if (!canDrawTalent()) return;
    
    const talent = await drawTalent();
    if (talent) {
      setShowTalentDetails(true);
    }
  };

  // Handle idea submission
  const handleIdeaSubmit = async () => {
    if (!ideaText.trim() || !currentTalent) return;
    
    setIsSubmitting(true);
    
    try {
      const evaluation = await submitIdea(ideaText, currentTalent.id);
      if (evaluation) {
        setFeedback(`Idea evaluated! Score: ${evaluation.overall}/100. Earned ${evaluation.creditsEarned} credits. ${evaluation.feedback}`);
        setIdeaText('');
      }
    } catch (error) {
      setFeedback('Error submitting idea. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-800 text-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-white mx-auto mb-4"></div>
          <p className="text-xl">Initializing Cosmic Grid...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-800 text-white flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-400 text-xl mb-4">Error: {error}</p>
          <button 
            onClick={clearError}
            className="bg-red-600 hover:bg-red-700 px-4 py-2 rounded-lg"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-800 text-white">
      {/* Header */}
      <div className="text-center py-6 border-b border-purple-700/50">
        <h1 className="text-4xl font-bold bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text text-transparent">
          🌌 Talent Grid
        </h1>
        <p className="text-purple-300 mt-2">
          Civilization XA-04409835 • Universal Talent Pool Optimization
        </p>
      </div>

      <div className="max-w-4xl mx-auto p-6 space-y-6">
        {/* User Info */}
        <div className="bg-gradient-to-r from-purple-800/50 to-indigo-800/50 p-4 rounded-lg border border-purple-600/30">
          <div className="flex justify-between items-center">
            <div>
              <p className="text-lg font-bold">
                Agent: {username}
              </p>
              <p className="text-green-400 font-semibold">Credits: {credits}</p>
            </div>
            <div className="text-right">
              <p className="text-yellow-400 text-sm">
                ⭐ Week {Math.floor(Date.now() / (1000 * 60 * 60 * 24 * 7)) % 52 + 1}
              </p>
            </div>
          </div>
        </div>

        {/* Talent Draw Section */}
        {!currentTalent ? (
          <div className="bg-gradient-to-r from-indigo-800/50 to-purple-800/50 p-6 rounded-lg border border-indigo-600/30 text-center">
            <h2 className="text-2xl font-bold mb-4">Weekly Talent Assignment</h2>
            <p className="text-gray-300 mb-6">
              Draw your cosmic talent for this week. Higher rarities have universe-changing potential.
            </p>
            <button 
              onClick={handleTalentDraw}
              disabled={!canDrawTalent()}
              className="bg-gradient-to-r from-cyan-500 to-purple-600 hover:from-cyan-600 hover:to-purple-700 disabled:from-gray-500 disabled:to-gray-600 px-8 py-3 rounded-lg font-bold text-lg transition-all transform hover:scale-105 disabled:scale-100 disabled:cursor-not-allowed"
            >
              {!canDrawTalent() ? "Already Drawn This Week" : "🎲 Draw Talent"}
            </button>
          </div>
        ) : (
          /* Current Talent Display */
          <div className="bg-gradient-to-r from-purple-800/50 to-pink-800/50 p-6 rounded-lg border border-purple-600/30">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-2xl font-bold">Your Current Talent</h2>
              <span 
                className="px-4 py-2 rounded-lg font-bold text-lg border-2"
                style={{ 
                  borderColor: getRarityColor(currentTalent.rarity),
                  color: getRarityColor(currentTalent.rarity),
                  backgroundColor: `${getRarityColor(currentTalent.rarity)}20`
                }}
              >
                [{currentTalent.rarity}-Level]
              </span>
            </div>
            
            <h3 className="text-3xl font-bold text-yellow-400 mb-3">
              {currentTalent.name}
            </h3>
            
            <p className="text-gray-300 mb-4">{currentTalent.description}</p>
            
            <button 
              onClick={() => setShowTalentDetails(!showTalentDetails)}
              className="bg-purple-700 hover:bg-purple-600 px-4 py-2 rounded-lg transition-colors"
            >
              {showTalentDetails ? "Hide Details" : "Show Lore"}
            </button>
            
            {showTalentDetails && (
              <div className="mt-4 bg-black/30 p-4 rounded-lg border border-purple-500/30">
                <p className="text-purple-400 font-bold text-sm mb-2">COSMIC CLASSIFICATION</p>
                <p className="text-gray-300 text-sm mb-2">
                  Rarity: {currentTalent.rarity}-Level talents represent {
                    ['F', 'E', 'D'].includes(currentTalent.rarity) ? 'fundamental enhancement abilities' :
                    ['C', 'B', 'A'].includes(currentTalent.rarity) ? 'reality-influencing capabilities' :
                    'universe-rule manipulation powers'
                  }
                </p>
                {['S', 'SS', 'SSS'].includes(currentTalent.rarity) && (
                  <p className="text-red-400 text-sm">
                    ⚠️ UNIQUE: Only one being in the universe can wield this power per cycle
                  </p>
                )}
              </div>
            )}
          </div>
        )}

        {/* Idea Submission Section */}
        {currentTalent && (
          <div className="bg-gradient-to-r from-indigo-800/50 to-cyan-800/50 p-6 rounded-lg border border-indigo-600/30">
            <h2 className="text-2xl font-bold mb-4">💡 Contribute Development Ideas</h2>
            <p className="text-gray-300 mb-6">
              How would you develop and optimize this talent? Your creativity shapes the universe's defense.
            </p>
            
            <div className="space-y-4">
              <textarea
                value={ideaText}
                onChange={(e) => setIdeaText(e.target.value)}
                placeholder="Enter your talent development idea... (e.g., 'What if we could amplify the amplification itself?')"
                disabled={isSubmitting}
                className="w-full h-32 bg-black/30 border border-purple-500/30 rounded-lg p-4 text-white placeholder-gray-400 focus:border-purple-400 focus:outline-none resize-none"
              />
              
              <button 
                onClick={handleIdeaSubmit}
                disabled={!ideaText.trim() || isSubmitting}
                className="bg-gradient-to-r from-green-500 to-blue-600 hover:from-green-600 hover:to-blue-700 disabled:from-gray-500 disabled:to-gray-600 px-6 py-3 rounded-lg font-bold transition-all transform hover:scale-105 disabled:scale-100 disabled:cursor-not-allowed"
              >
                {isSubmitting ? "🔄 Analyzing..." : "🚀 Submit Idea"}
              </button>
            </div>
            
            {feedback && (
              <div className="mt-4 bg-green-900/30 border border-green-500/30 p-4 rounded-lg">
                <p className="text-green-400 text-sm">{feedback}</p>
              </div>
            )}
          </div>
        )}

        {/* Footer */}
        <div className="text-center space-y-2">
          <p className="text-gray-400 italic">
            "The multiverse is a dark forest. Only the creative survive." - Universal Will
          </p>
          <div className="flex justify-center gap-4 text-sm text-gray-500">
            <button
              className="hover:text-purple-400 transition-colors"
              onClick={() => navigateTo('https://developers.reddit.com/docs')}
            >
              Docs
            </button>
            <span>|</span>
            <button
              className="hover:text-purple-400 transition-colors"
              onClick={() => navigateTo('https://www.reddit.com/r/Devvit')}
            >
              r/Devvit
            </button>
            <span>|</span>
            <button
              className="hover:text-purple-400 transition-colors"
              onClick={() => navigateTo('https://discord.com/invite/R7yu2wh9Qz')}
            >
              Discord
            </button>
          </div>
          <p className="text-xs text-gray-600">v0.1.0 • Powered by Universal Talent Pool API</p>
        </div>
      </div>
    </div>
  );
};
