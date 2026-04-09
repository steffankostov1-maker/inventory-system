const DEBUG = false;

const logger = {
  info: (...args) => {
    if (DEBUG) console.log(...args);
  },

  debug: (...args) => {
    if (DEBUG) console.log(...args);
  },

  warn: (...args) => {
    console.warn(...args);
  },

  error: (...args) => {
    console.error(...args);
  },

  success: (...args) => {
    console.log(...args); // always show success lightly
  }
};

module.exports = logger;