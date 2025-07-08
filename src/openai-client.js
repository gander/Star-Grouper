const OpenAI = require('openai');
const logger = require('./logger');

class OpenAIClient {
    constructor(apiKey, model = 'gpt-4o') {
        // the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
        this.openai = new OpenAI({ apiKey: apiKey });
        this.model = model;
    }
    
    async categorizeRepository(repo) {
        try {
            const prompt = this.buildCategorizationPrompt(repo);
            
            const response = await this.openai.chat.completions.create({
                model: this.model,
                messages: [
                    {
                        role: "system",
                        content: "You are an expert software developer and repository classifier. Analyze repositories and categorize them into appropriate groups. Always respond with valid JSON."
                    },
                    {
                        role: "user",
                        content: prompt
                    }
                ],
                response_format: { type: "json_object" },
                temperature: 0.3
            });
            
            const result = JSON.parse(response.choices[0].message.content);
            
            // Validate and normalize the response
            const categorization = this.validateCategorization(result);
            
            logger.info(`OpenAI categorization for ${repo.full_name}`, { categorization });
            
            return categorization;
            
        } catch (error) {
            logger.error(`OpenAI categorization failed for ${repo.full_name}`, { error: error.message });
            
            // Return fallback categorization based on available metadata
            return this.getFallbackCategorization(repo);
        }
    }
    
    buildCategorizationPrompt(repo) {
        const repoInfo = {
            name: repo.name,
            full_name: repo.full_name,
            description: repo.description || '',
            language: repo.language || '',
            topics: repo.topics || [],
            size: repo.size,
            stargazers_count: repo.stargazers_count,
            forks_count: repo.forks_count,
            has_wiki: repo.has_wiki,
            has_pages: repo.has_pages,
            archived: repo.archived
        };
        
        return `Analyze this GitHub repository and categorize it into appropriate groups. The repository can belong to multiple groups across different categories.

Repository Information:
${JSON.stringify(repoInfo, null, 2)}

Categorize this repository into these three category types:

1. **Languages/Technologies** (choose 1-3 most relevant):
   - Available options: PHP, JavaScript+TypeScript+Node.js, Python, Java, C#, C++, Go, Rust, Ruby, Swift, Kotlin, HTML+CSS, SQL, Shell, Docker, Kubernetes, AWS, GCP, Azure, React, Vue, Angular, Laravel, Django, Spring, .NET, etc.

2. **Repository Types** (choose 1-2 most relevant):
   - Available options: framework, library, tool, utility, template, boilerplate, starter, example, tutorial, documentation, configuration, plugin, extension, theme, component, module, package, etc.

3. **Special Features** (choose 0-2 if applicable):
   - Available options: performance, async, memory-efficient, streaming, real-time, security, testing, monitoring, logging, debugging, CLI, GUI, API, microservice, serverless, machine-learning, AI, blockchain, game, mobile, etc.

Respond with JSON in this exact format:
{
  "languages_technologies": ["technology1", "technology2"],
  "repository_types": ["type1"],
  "special_features": ["feature1", "feature2"]
}

Guidelines:
- Be specific and accurate based on the repository information
- Use consistent naming (e.g., "JavaScript+TypeScript+Node.js" for JS ecosystem)
- Empty arrays are allowed if no appropriate category exists
- Focus on the primary purpose and technology stack
- Consider the repository's main function and target use case`;
    }
    
    validateCategorization(result) {
        const categorization = {
            languages_technologies: [],
            repository_types: [],
            special_features: []
        };
        
        // Validate and clean each category
        if (Array.isArray(result.languages_technologies)) {
            categorization.languages_technologies = result.languages_technologies
                .filter(item => typeof item === 'string' && item.trim().length > 0)
                .map(item => item.trim())
                .slice(0, 3); // Limit to 3 items
        }
        
        if (Array.isArray(result.repository_types)) {
            categorization.repository_types = result.repository_types
                .filter(item => typeof item === 'string' && item.trim().length > 0)
                .map(item => item.trim())
                .slice(0, 2); // Limit to 2 items
        }
        
        if (Array.isArray(result.special_features)) {
            categorization.special_features = result.special_features
                .filter(item => typeof item === 'string' && item.trim().length > 0)
                .map(item => item.trim())
                .slice(0, 2); // Limit to 2 items
        }
        
        return categorization;
    }
    
    getFallbackCategorization(repo) {
        const categorization = {
            languages_technologies: [],
            repository_types: [],
            special_features: []
        };
        
        // Basic language detection from repo.language
        if (repo.language) {
            const langMap = {
                'JavaScript': 'JavaScript+TypeScript+Node.js',
                'TypeScript': 'JavaScript+TypeScript+Node.js',
                'Python': 'Python',
                'Java': 'Java',
                'PHP': 'PHP',
                'C#': 'C#',
                'C++': 'C++',
                'Go': 'Go',
                'Rust': 'Rust',
                'Ruby': 'Ruby',
                'Swift': 'Swift',
                'Kotlin': 'Kotlin',
                'HTML': 'HTML+CSS',
                'CSS': 'HTML+CSS',
                'Shell': 'Shell'
            };
            
            if (langMap[repo.language]) {
                categorization.languages_technologies.push(langMap[repo.language]);
            }
        }
        
        // Basic type detection from topics and description
        const description = (repo.description || '').toLowerCase();
        const topics = (repo.topics || []).join(' ').toLowerCase();
        const text = `${description} ${topics}`;
        
        if (text.includes('framework')) {
            categorization.repository_types.push('framework');
        } else if (text.includes('library')) {
            categorization.repository_types.push('library');
        } else if (text.includes('tool') || text.includes('utility')) {
            categorization.repository_types.push('tool');
        } else if (text.includes('template') || text.includes('boilerplate')) {
            categorization.repository_types.push('template');
        } else {
            categorization.repository_types.push('library'); // Default fallback
        }
        
        logger.warn(`Using fallback categorization for ${repo.full_name}`, { categorization });
        
        return categorization;
    }
}

module.exports = OpenAIClient;
