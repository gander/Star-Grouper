const { Octokit } = require('@octokit/rest');
const logger = require('./logger');

class GitHubClient {
    constructor(token, username) {
        this.octokit = new Octokit({
            auth: token,
            userAgent: 'GitHub Star Organizer v1.0.0'
        });
        this.username = username;
        this.rateLimitRemaining = null;
        this.rateLimitReset = null;
    }
    
    async checkRateLimit() {
        if (this.rateLimitRemaining !== null && this.rateLimitRemaining < 10) {
            const now = Date.now();
            const resetTime = this.rateLimitReset * 1000;
            
            if (now < resetTime) {
                const waitTime = resetTime - now + 1000; // Add 1 second buffer
                logger.warn(`Rate limit approaching. Waiting ${Math.ceil(waitTime / 1000)} seconds...`);
                await new Promise(resolve => setTimeout(resolve, waitTime));
            }
        }
    }
    
    updateRateLimit(headers) {
        this.rateLimitRemaining = parseInt(headers['x-ratelimit-remaining'] || '0');
        this.rateLimitReset = parseInt(headers['x-ratelimit-reset'] || '0');
        
        if (this.rateLimitRemaining < 50) {
            logger.warn(`GitHub API rate limit low: ${this.rateLimitRemaining} requests remaining`);
        }
    }
    
    async getStarredRepositories() {
        await this.checkRateLimit();
        
        try {
            const allRepos = [];
            let page = 1;
            let hasNextPage = true;
            
            while (hasNextPage) {
                const response = await this.octokit.activity.listReposStarredByUser({
                    username: this.username,
                    per_page: 100,
                    page: page
                });
                
                this.updateRateLimit(response.headers);
                
                allRepos.push(...response.data);
                hasNextPage = response.data.length === 100;
                page++;
                
                // Small delay between pages
                if (hasNextPage) {
                    await new Promise(resolve => setTimeout(resolve, 200));
                }
            }
            
            logger.info(`Retrieved ${allRepos.length} starred repositories`);
            return allRepos;
            
        } catch (error) {
            logger.error('Failed to fetch starred repositories', { error: error.message });
            throw new Error(`GitHub API error: ${error.message}`);
        }
    }
    
    async getStarGroups() {
        await this.checkRateLimit();
        
        try {
            const response = await this.octokit.request('GET /user/starred/lists', {
                headers: {
                    'X-GitHub-Api-Version': '2022-11-28'
                }
            });
            
            this.updateRateLimit(response.headers);
            
            logger.info(`Retrieved ${response.data.length} star groups`);
            return response.data;
            
        } catch (error) {
            // Star lists might not be available or might be a newer API
            // Try alternative approach or return empty array
            logger.warn('Could not fetch star groups, they might not exist or API not available', { error: error.message });
            return [];
        }
    }
    
    async createStarGroup(name, description = '') {
        await this.checkRateLimit();
        
        try {
            const response = await this.octokit.request('POST /user/starred/lists', {
                name: name,
                description: description,
                headers: {
                    'X-GitHub-Api-Version': '2022-11-28'
                }
            });
            
            this.updateRateLimit(response.headers);
            
            logger.info(`Created star group: ${name}`, { id: response.data.id });
            return response.data;
            
        } catch (error) {
            logger.error(`Failed to create star group: ${name}`, { error: error.message });
            throw new Error(`Failed to create star group: ${error.message}`);
        }
    }
    
    async getRepositoriesInGroup(groupId) {
        await this.checkRateLimit();
        
        try {
            const response = await this.octokit.request('GET /user/starred/lists/{list_id}/repos', {
                list_id: groupId,
                headers: {
                    'X-GitHub-Api-Version': '2022-11-28'
                }
            });
            
            this.updateRateLimit(response.headers);
            
            return response.data;
            
        } catch (error) {
            logger.error(`Failed to get repositories in group ${groupId}`, { error: error.message });
            return [];
        }
    }
    
    async addRepositoryToGroup(groupId, repositoryId) {
        await this.checkRateLimit();
        
        try {
            await this.octokit.request('PUT /user/starred/lists/{list_id}/repos/{repo_id}', {
                list_id: groupId,
                repo_id: repositoryId,
                headers: {
                    'X-GitHub-Api-Version': '2022-11-28'
                }
            });
            
            logger.info(`Added repository ${repositoryId} to group ${groupId}`);
            
        } catch (error) {
            logger.error(`Failed to add repository ${repositoryId} to group ${groupId}`, { error: error.message });
            throw new Error(`Failed to add repository to group: ${error.message}`);
        }
    }
    
    async removeRepositoryFromGroup(groupId, repositoryId) {
        await this.checkRateLimit();
        
        try {
            await this.octokit.request('DELETE /user/starred/lists/{list_id}/repos/{repo_id}', {
                list_id: groupId,
                repo_id: repositoryId,
                headers: {
                    'X-GitHub-Api-Version': '2022-11-28'
                }
            });
            
            logger.info(`Removed repository ${repositoryId} from group ${groupId}`);
            
        } catch (error) {
            logger.error(`Failed to remove repository ${repositoryId} from group ${groupId}`, { error: error.message });
            throw new Error(`Failed to remove repository from group: ${error.message}`);
        }
    }
}

module.exports = GitHubClient;
