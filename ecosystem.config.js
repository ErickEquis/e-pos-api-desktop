/**
 * PM2 Ecosystem Configuration
 * e-POS API - Production Process Manager Configuration
 * 
 * Usage:
 *   pm2 start ecosystem.config.js              # Start with development env
 *   pm2 start ecosystem.config.js --env production  # Start with production env
 *   pm2 reload ecosystem.config.js           # Zero-downtime reload
 *   pm2 stop ecosystem.config.js              # Stop all instances
 *   pm2 delete ecosystem.config.js            # Delete from PM2
 */

module.exports = {
  apps: [
    {
      // Application name
      name: 'e-pos-api',
      
      // Script to start
      script: './app.js',
      
      // Application mode: 'fork' (single instance) or 'cluster' (multiple instances)
      // Using 'fork' because the app uses node-cron which should run in single instance
      // If you want to use cluster mode, move cron jobs to a separate process
      exec_mode: 'fork',
      instances: 1,
      
      // Auto restart configuration
      autorestart: true,
      watch: false, // Set to true only in development
      max_memory_restart: '500M', // Restart if memory exceeds 500MB
      
      // Error handling
      error_file: './logs/pm2-error.log',
      out_file: './logs/pm2-out.log',
      log_file: './logs/pm2-combined.log',
      time: true, // Prepend logs with timestamp
      log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
      merge_logs: true,
      
      // Environment variables - Development
      env: {
        NODE_ENV: 'development',
        PORT: 8880,
      },
      
      // Environment variables - Production
      env_production: {
        NODE_ENV: 'production',
        PORT: 8880,
      },
      
      // Environment variables - Staging (optional)
      env_staging: {
        NODE_ENV: 'staging',
        PORT: 8880,
      },
      
      // Advanced options
      min_uptime: '10s', // Minimum uptime to consider app as stable
      max_restarts: 10, // Maximum number of restarts in min_uptime
      restart_delay: 4000, // Delay between restarts (ms)
      
      // Kill timeout (time to wait before force kill)
      kill_timeout: 5000,
      
      // Wait for graceful shutdown
      listen_timeout: 10000,
      shutdown_with_message: true,
      
      // Ignore watch patterns (if watch is enabled)
      ignore_watch: [
        'node_modules',
        'logs',
        '*.log',
        '.git',
        'server/migrations',
        'server/seeders',
      ],
    }
  ],

  // Deployment configuration (optional)
  // Uncomment and configure if using PM2 deploy
  /*
  deploy: {
    production: {
      user: 'deploy',
      host: 'your-server.com',
      ref: 'origin/main',
      repo: 'git@github.com:user/repo.git',
      path: '/var/www/e-pos-api',
      'post-deploy': 'npm install && pm2 reload ecosystem.config.js --env production',
      'pre-setup': 'apt-get install git -y'
    }
  }
  */
};

