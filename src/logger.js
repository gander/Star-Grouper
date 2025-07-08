const winston = require('winston');
const path = require('path');

// Create logs directory if it doesn't exist
const fs = require('fs');
const logsDir = path.join(__dirname, 'logs');
if (!fs.existsSync(logsDir)) {
    fs.mkdirSync(logsDir, { recursive: true });
}

// Custom format for console output
const consoleFormat = winston.format.combine(
    winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
    winston.format.colorize(),
    winston.format.printf(({ timestamp, level, message, ...meta }) => {
        const metaStr = Object.keys(meta).length > 0 ? ` ${JSON.stringify(meta)}` : '';
        return `${timestamp} [${level}] ${message}${metaStr}`;
    })
);

// Custom format for file output
const fileFormat = winston.format.combine(
    winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
    winston.format.errors({ stack: true }),
    winston.format.json()
);

// Create logger instance
const logger = winston.createLogger({
    level: process.env.LOG_LEVEL || 'info',
    defaultMeta: {
        service: 'github-star-organizer',
        version: '1.0.0'
    },
    transports: [
        // File transport for all logs
        new winston.transports.File({
            filename: path.join(logsDir, 'app.log'),
            format: fileFormat,
            maxsize: 10485760, // 10MB
            maxFiles: 5,
            tailable: true
        }),
        
        // File transport for errors only
        new winston.transports.File({
            filename: path.join(logsDir, 'error.log'),
            level: 'error',
            format: fileFormat,
            maxsize: 10485760, // 10MB
            maxFiles: 5,
            tailable: true
        }),
        
        // Console transport - only in verbose mode or development
        ...(process.argv.includes('--verbose') || process.argv.includes('-v') || process.env.NODE_ENV === 'development' ? [
            new winston.transports.Console({
                format: consoleFormat,
                level: 'debug'
            })
        ] : [])
    ],
    
    // Handle uncaught exceptions and rejections
    exceptionHandlers: [
        new winston.transports.File({
            filename: path.join(logsDir, 'exceptions.log'),
            format: fileFormat
        })
    ],
    
    rejectionHandlers: [
        new winston.transports.File({
            filename: path.join(logsDir, 'rejections.log'),
            format: fileFormat
        })
    ]
});

// Add process information to logs
logger.info('Logger initialized', {
    nodeVersion: process.version,
    platform: process.platform,
    arch: process.arch,
    pid: process.pid,
    cwd: process.cwd(),
    argv: process.argv.slice(2)
});

// Helper function to log application start/end with timing
logger.startTimer = function(label) {
    const start = Date.now();
    this.info(`Starting: ${label}`);
    
    return {
        end: (message) => {
            const duration = Date.now() - start;
            this.info(`Completed: ${message || label}`, { duration: `${duration}ms` });
        }
    };
};

// Helper function to log rate limit info
logger.rateLimit = function(remaining, reset) {
    const resetDate = new Date(reset * 1000);
    this.debug('GitHub API rate limit status', {
        remaining: remaining,
        reset: resetDate.toISOString(),
        resetIn: Math.ceil((resetDate.getTime() - Date.now()) / 1000) + 's'
    });
};

// Helper function to log repository processing
logger.repoProcessed = function(repoName, success, groups = [], error = null) {
    const logData = {
        repository: repoName,
        success: success,
        groupsAssigned: groups.length,
        groups: groups
    };
    
    if (error) {
        logData.error = error;
        this.error(`Repository processing failed: ${repoName}`, logData);
    } else {
        this.info(`Repository processed: ${repoName}`, logData);
    }
};

// Helper function to log batch operations
logger.batchOperation = function(operation, total, processed, errors) {
    this.info(`Batch operation completed: ${operation}`, {
        total: total,
        processed: processed,
        errors: errors,
        successRate: total > 0 ? Math.round((processed / total) * 100) + '%' : '0%'
    });
};

module.exports = logger;
