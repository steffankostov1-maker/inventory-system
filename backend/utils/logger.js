const DEBUG = false;

function writeToConsole(method, args) {
  console[method](...args);
}

const logger = {
  info: (...args) => {
    writeToConsole('log', args);
  },

  debug: (...args) => {
    if (DEBUG) {
      writeToConsole('log', ['[DEBUG]', ...args]);
    }
  },

  warn: (...args) => {
    writeToConsole('warn', args);
  },

  error: (...args) => {
    writeToConsole('error', args);
  },

  success: (...args) => {
    writeToConsole('log', args);
  },
};

module.exports = logger;
