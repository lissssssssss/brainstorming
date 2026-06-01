/**
 * Rating - Calculates rating based on average error
 */

const Rating = {
  /**
   * Get rating based on average error in seconds
   * @param {number} avgError - average error in seconds
   * @returns {object} { icon, title, desc }
   */
  getRate(avgError) {
    if (avgError < 0.1) {
      return {
        icon: '⚛️',
        title: '原子钟',
        desc: '不可思议!你的内心时钟精确得如同原子钟一样。你的时间感知能力已经达到了人类极限,这是极其罕见的天赋!'
      };
    } else if (avgError < 0.3) {
      return {
        icon: '🎵',
        title: '节拍器',
        desc: '你拥有出色的节奏感!你的内心时钟稳定且精确,就像一个精密的节拍器。音乐家和舞者通常具备这样的时间感知能力。'
      };
    } else if (avgError < 0.5) {
      return {
        icon: '🧑',
        title: '正常人',
        desc: '你的时间感知处于正常范围。大多数人的估时误差在0.3-0.5秒之间。通过练习,你可以进一步提升精确度!'
      };
    } else if (avgError < 1.0) {
      return {
        icon: '😵',
        title: '时间迷糊',
        desc: '你的内心时钟似乎有些不太准确。别担心,这可能是因为注意力分散或缺乏练习。多做些节奏训练会有帮助!'
      };
    } else {
      return {
        icon: '🌀',
        title: '时空扭曲',
        desc: '你的时间感知似乎经历了爱因斯坦的相对论效应!时间在你的世界里流动得与众不同。也许你更适合做一个梦想家!'
      };
    }
  },

  /**
   * Get error class for styling
   * @param {number} error - error in seconds
   * @returns {string} css class name
   */
  getErrorClass(error) {
    if (error < 0.3) return 'good';
    if (error < 0.5) return 'ok';
    return 'bad';
  },

  /**
   * Get all rating tiers
   * @returns {array} rating tier definitions
   */
  getAllRatings() {
    return [
      { threshold: 0.1, icon: '⚛️', title: '原子钟' },
      { threshold: 0.3, icon: '🎵', title: '节拍器' },
      { threshold: 0.5, icon: '🧑', title: '正常人' },
      { threshold: 1.0, icon: '😵', title: '时间迷糊' },
      { threshold: Infinity, icon: '🌀', title: '时空扭曲' }
    ];
  }
};

module.exports = Rating;
