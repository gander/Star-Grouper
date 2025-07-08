const logger = require('./logger');

class GroupManager {
    constructor(githubClient) {
        this.githubClient = githubClient;
        this.existingGroups = new Map(); // name -> group object
        this.groupsByCategory = {
            languages_technologies: new Set(),
            repository_types: new Set(),
            special_features: new Set(),
            reserve: new Set()
        };
        this.maxGroupsPerCategory = {
            languages_technologies: 10,
            repository_types: 10,
            special_features: 10,
            reserve: 2
        };
    }
    
    async initialize(existingGroups) {
        this.existingGroups.clear();
        
        // Reset category tracking
        Object.keys(this.groupsByCategory).forEach(category => {
            this.groupsByCategory[category].clear();
        });
        
        // Categorize existing groups based on naming convention
        for (const group of existingGroups) {
            this.existingGroups.set(group.name, group);
            
            const category = this.inferGroupCategory(group.name);
            if (category) {
                this.groupsByCategory[category].add(group.name);
            }
        }
        
        logger.info('Group manager initialized', {
            totalGroups: existingGroups.length,
            byCategory: Object.fromEntries(
                Object.entries(this.groupsByCategory).map(([cat, groups]) => [cat, groups.size])
            )
        });
    }
    
    inferGroupCategory(groupName) {
        const name = groupName.toLowerCase();
        
        // Language/Technology patterns
        const techPatterns = [
            'javascript', 'typescript', 'node.js', 'python', 'java', 'php', 'c#', 'c++',
            'go', 'rust', 'ruby', 'swift', 'kotlin', 'html', 'css', 'sql', 'shell',
            'docker', 'kubernetes', 'aws', 'gcp', 'azure', 'react', 'vue', 'angular',
            'laravel', 'django', 'spring', '.net'
        ];
        
        // Repository type patterns
        const typePatterns = [
            'framework', 'library', 'tool', 'utility', 'template', 'boilerplate',
            'starter', 'example', 'tutorial', 'documentation', 'config', 'plugin',
            'extension', 'theme', 'component', 'module', 'package'
        ];
        
        // Special feature patterns
        const featurePatterns = [
            'performance', 'async', 'memory', 'stream', 'real-time', 'security',
            'testing', 'monitoring', 'logging', 'debugging', 'cli', 'gui', 'api',
            'microservice', 'serverless', 'ml', 'ai', 'blockchain', 'game', 'mobile'
        ];
        
        // Check for reserve groups (manually created special groups)
        if (name.includes('reserve') || name.includes('special') || name.includes('misc')) {
            return 'reserve';
        }
        
        // Check technology patterns first (most specific)
        for (const pattern of techPatterns) {
            if (name.includes(pattern)) {
                return 'languages_technologies';
            }
        }
        
        // Check feature patterns
        for (const pattern of featurePatterns) {
            if (name.includes(pattern)) {
                return 'special_features';
            }
        }
        
        // Check type patterns (most general)
        for (const pattern of typePatterns) {
            if (name.includes(pattern)) {
                return 'repository_types';
            }
        }
        
        // Default to repository_types for unknown groups
        return 'repository_types';
    }
    
    async ensureGroup(categoryType, groupName, dryRun = false) {
        // Check if group already exists
        if (this.existingGroups.has(groupName)) {
            const group = this.existingGroups.get(groupName);
            logger.debug(`Group already exists: ${groupName}`, { id: group.id });
            return group.id;
        }
        
        // Check category limits
        const currentCount = this.groupsByCategory[categoryType].size;
        const maxCount = this.maxGroupsPerCategory[categoryType];
        
        if (currentCount >= maxCount) {
            logger.warn(`Cannot create group ${groupName}: ${categoryType} category limit reached (${currentCount}/${maxCount})`);
            
            // Try to use a reserve group if available
            if (categoryType !== 'reserve' && this.groupsByCategory.reserve.size < this.maxGroupsPerCategory.reserve) {
                logger.info(`Using reserve group for ${groupName} due to ${categoryType} limit`);
                return await this.ensureGroup('reserve', `Reserve-${groupName}`, dryRun);
            }
            
            return null;
        }
        
        if (dryRun) {
            logger.info(`[DRY RUN] Would create group: ${groupName} (${categoryType})`);
            return 'dry-run-group-id';
        }
        
        try {
            // Create the group
            const description = this.generateGroupDescription(categoryType, groupName);
            const group = await this.githubClient.createStarGroup(groupName, description);
            
            // Update our tracking
            this.existingGroups.set(groupName, group);
            this.groupsByCategory[categoryType].add(groupName);
            
            logger.info(`Created new group: ${groupName}`, {
                id: group.id,
                category: categoryType,
                categoryCount: this.groupsByCategory[categoryType].size,
                maxCount: maxCount
            });
            
            return group.id;
            
        } catch (error) {
            logger.error(`Failed to create group ${groupName}`, { error: error.message });
            throw error;
        }
    }
    
    generateGroupDescription(categoryType, groupName) {
        const descriptions = {
            languages_technologies: `Repositories using ${groupName} technology stack`,
            repository_types: `${groupName.charAt(0).toUpperCase() + groupName.slice(1)} repositories`,
            special_features: `Repositories with ${groupName} features`,
            reserve: `Reserve group for special categorization: ${groupName}`
        };
        
        return descriptions[categoryType] || `Auto-generated group for ${groupName}`;
    }
    
    getGroupStats() {
        const stats = {
            totalGroups: this.existingGroups.size,
            byCategory: {},
            limitsReached: {}
        };
        
        for (const [category, groups] of Object.entries(this.groupsByCategory)) {
            stats.byCategory[category] = groups.size;
            stats.limitsReached[category] = groups.size >= this.maxGroupsPerCategory[category];
        }
        
        return stats;
    }
    
    canCreateGroup(categoryType) {
        const currentCount = this.groupsByCategory[categoryType].size;
        const maxCount = this.maxGroupsPerCategory[categoryType];
        return currentCount < maxCount;
    }
}

module.exports = GroupManager;
