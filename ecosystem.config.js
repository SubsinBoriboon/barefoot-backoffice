module.exports = {
  apps: [
    {
      name: 'backoffice-bearfoot',
      script: '.next/standalone/server.js',
      instances: 1,
      exec_mode: 'cluster',
      env: {
        NODE_ENV: 'production',
        PORT: 3001,
        HOSTNAME: '0.0.0.0',
      },
      error_file: './logs/backoffice-bearfoot-error.log',
      out_file: './logs/backoffice-bearfoot-out.log',
      log_file: './logs/backoffice-bearfoot-combined.log',
    },
  ],
};
