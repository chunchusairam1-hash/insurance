const React = require('react');

module.exports = new Proxy(
  {},
  {
    get: (_target, prop: string) => () =>
      React.createElement('div', { 'data-testid': `${prop}-icon` }),
  }
);