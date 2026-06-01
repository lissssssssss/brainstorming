// Deduplication utility - avoid repeating recent questions
var HISTORY_KEY = 'question_history';
var MAX_HISTORY = 20;

function getHistory() {
  try {
    var history = tt.getStorageSync(HISTORY_KEY);
    return history || [];
  } catch (e) {
    return [];
  }
}

function addToHistory(question) {
  var history = getHistory();
  history.push(question);
  if (history.length > MAX_HISTORY) {
    history = history.slice(history.length - MAX_HISTORY);
  }
  try {
    tt.setStorageSync(HISTORY_KEY, history);
  } catch (e) {
    console.error('Failed to save history', e);
  }
}

function isInHistory(question) {
  var history = getHistory();
  return history.indexOf(question) !== -1;
}

function getUniqueQuestion(pool) {
  // Filter out recently used questions
  var available = pool.filter(function(q) {
    return !isInHistory(q);
  });

  // If all questions used, reset and use full pool
  if (available.length === 0) {
    clearHistory();
    available = pool;
  }

  // Pick random question
  var index = Math.floor(Math.random() * available.length);
  var question = available[index];
  addToHistory(question);
  return question;
}

function clearHistory() {
  try {
    tt.setStorageSync(HISTORY_KEY, []);
  } catch (e) {
    console.error('Failed to clear history', e);
  }
}

module.exports = {
  getHistory: getHistory,
  addToHistory: addToHistory,
  isInHistory: isInHistory,
  getUniqueQuestion: getUniqueQuestion,
  clearHistory: clearHistory
};
