const Rank = require('../models/Rank');
const Notification = require('../models/Notification');

/**
 * Checks if user qualifies for a better rank and updates if needed.
 * Returns the new rank if a rank-up occurred, null otherwise.
 */
const checkAndUpdateRank = async (user) => {
  try {
    // Ranks sorted from highest points to lowest — first match wins
    const ranks = await Rank.find().sort({ pointsRequired: -1 });
    if (!ranks.length) return null;

    for (const rank of ranks) {
      if (user.points >= rank.pointsRequired) {
        const previousRankId = user.rank ? user.rank.toString() : null;
        const newRankId = rank._id.toString();

        if (previousRankId !== newRankId) {
          user.rank = rank._id;

          // Create admin notification for rank-up
          await Notification.create({
            type: 'rank_up',
            message: `${user.displayName || user.username} subió al rango ${rank.name}`,
            user: user._id,
            extraData: { rankName: rank.name, rankColor: rank.color, rankOrder: rank.order }
          });

          return rank; // rank-up happened
        }
        break;
      }
    }
    return null;
  } catch (error) {
    console.error('Error updating user rank:', error);
    return null;
  }
};

module.exports = checkAndUpdateRank;
