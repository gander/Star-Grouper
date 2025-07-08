#!/usr/bin/env node

const yargs = require('yargs/yargs');
const { hideBin } = require('yargs/helpers');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const GitHubClient = require('./github-client');
const OpenAIClient = require('./openai-client');
const GroupManager = require('./group-manager');
const logger = require('./logger');

class StarOrganizerApp {
    constructor() {
        this.githubClient = new GitHubClient(process.env.GITHUB_TOKEN, process.env.GITHUB_USERNAME);
        this.openaiClient = new OpenAIClient(process.env.OPENAI_API_KEY, process.env.OPENAI_MODEL || 'gpt-4o');
        this.groupManager = new GroupManager(this.githubClient);
        this.processedCount = 0;
        this.errorCount = 0;
    }

    async run(options = {}) {
        const { verbose = false, dryRun = false } = options;
        
        try {
            logger.info('Starting GitHub star organization process', { verbose, dryRun });
            
            // Fetch starred repositories
            logger.info('Fetching starred repositories...');
            const starredRepos = await this.githubClient.getStarredRepositories();
            logger.info(`Found ${starredRepos.length} starred repositories`);
            
            // Get existing groups
            logger.info('Fetching existing star groups...');
            const existingGroups = await this.githubClient.getStarGroups();
            logger.info(`Found ${existingGroups.length} existing groups`);
            
            // Initialize group manager with existing groups
            await this.groupManager.initialize(existingGroups);
            
            // Find ungrouped repositories
            const ungroupedRepos = await this.findUngroupedRepositories(starredRepos, existingGroups);
            logger.info(`Found ${ungroupedRepos.length} ungrouped repositories`);
            
            if (ungroupedRepos.length === 0) {
                logger.info('No ungrouped repositories found. Exiting.');
                return 0;
            }
            
            // Process ungrouped repositories
            for (const repo of ungroupedRepos) {
                try {
                    await this.processRepository(repo, dryRun, verbose);
                    this.processedCount++;
                    
                    // Rate limiting - small delay between requests
                    await this.sleep(100);
                } catch (error) {
                    this.errorCount++;
                    logger.error(`Failed to process repository ${repo.full_name}`, { error: error.message });
                    if (verbose) {
                        console.error(`Error processing ${repo.full_name}: ${error.message}`);
                    }
                }
            }
            
            logger.info('Organization process completed', {
                processed: this.processedCount,
                errors: this.errorCount,
                total: ungroupedRepos.length
            });
            
            if (verbose) {
                console.log(`\nCompleted: ${this.processedCount} repositories processed, ${this.errorCount} errors`);
            }
            
            return this.errorCount > 0 ? 1 : 0;
            
        } catch (error) {
            logger.error('Fatal error in star organization process', { error: error.message });
            if (verbose) {
                console.error(`Fatal error: ${error.message}`);
            }
            return 2;
        }
    }
    
    async findUngroupedRepositories(starredRepos, existingGroups) {
        const groupedRepoIds = new Set();
        
        // Collect all repository IDs that are already in groups
        for (const group of existingGroups) {
            try {
                const groupRepos = await this.githubClient.getRepositoriesInGroup(group.id);
                groupRepos.forEach(repo => groupedRepoIds.add(repo.id));
            } catch (error) {
                logger.warn(`Failed to get repositories in group ${group.name}`, { error: error.message });
            }
        }
        
        // Filter out repositories that are already grouped
        return starredRepos.filter(repo => !groupedRepoIds.has(repo.id));
    }
    
    async processRepository(repo, dryRun = false, verbose = false) {
        if (verbose) {
            console.log(`Processing: ${repo.full_name}`);
        }
        
        logger.info(`Processing repository: ${repo.full_name}`, {
            description: repo.description,
            language: repo.language,
            topics: repo.topics
        });
        
        // Get AI categorization
        const categorization = await this.openaiClient.categorizeRepository(repo);
        
        if (verbose) {
            console.log(`  Categories:`, categorization);
        }
        
        logger.info(`AI categorization for ${repo.full_name}`, { categorization });
        
        // Process each category
        for (const [categoryType, groups] of Object.entries(categorization)) {
            for (const groupName of groups) {
                try {
                    const groupId = await this.groupManager.ensureGroup(categoryType, groupName, dryRun);
                    
                    if (!dryRun && groupId) {
                        await this.githubClient.addRepositoryToGroup(groupId, repo.id);
                        logger.info(`Added ${repo.full_name} to group ${groupName} (${categoryType})`);
                        
                        if (verbose) {
                            console.log(`  → Added to group: ${groupName} (${categoryType})`);
                        }
                    } else if (dryRun) {
                        logger.info(`[DRY RUN] Would add ${repo.full_name} to group ${groupName} (${categoryType})`);
                        
                        if (verbose) {
                            console.log(`  → [DRY RUN] Would add to group: ${groupName} (${categoryType})`);
                        }
                    }
                } catch (error) {
                    logger.error(`Failed to add ${repo.full_name} to group ${groupName}`, { error: error.message });
                }
            }
        }
    }
    
    sleep(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}

// CLI interface
const argv = yargs(hideBin(process.argv))
    .option('verbose', {
        alias: 'v',
        type: 'boolean',
        description: 'Run with verbose output',
        default: false
    })
    .option('dry-run', {
        alias: 'd',
        type: 'boolean',
        description: 'Run without making changes',
        default: false
    })
    .help()
    .argv;

// Validate required environment variables
const requiredEnvVars = ['GITHUB_TOKEN', 'GITHUB_USERNAME', 'OPENAI_API_KEY'];
const missingEnvVars = requiredEnvVars.filter(envVar => !process.env[envVar]);

if (missingEnvVars.length > 0) {
    console.error(`Missing required environment variables: ${missingEnvVars.join(', ')}`);
    console.error('Please check your .env file');
    process.exit(3);
}

// Run the application
const app = new StarOrganizerApp();
app.run({
    verbose: argv.verbose,
    dryRun: argv['dry-run']
}).then(exitCode => {
    process.exit(exitCode);
}).catch(error => {
    logger.error('Unhandled error', { error: error.message });
    if (argv.verbose) {
        console.error('Unhandled error:', error);
    }
    process.exit(4);
});
