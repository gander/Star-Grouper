# GitHub Star Organizer

## Overview

This is a Node.js command-line application that automatically organizes GitHub starred repositories into meaningful groups using AI categorization. The application fetches a user's starred repositories, analyzes them using OpenAI's GPT models, and creates organized groups based on programming languages, technologies, repository types, and special features.

## System Architecture

The application follows a modular architecture with distinct components handling different responsibilities:

- **Command-line Interface**: Built with `yargs` for argument parsing and user interaction
- **GitHub Integration**: Uses `@octokit/rest` for GitHub API interactions
- **AI Processing**: Leverages OpenAI's API for intelligent repository categorization
- **Group Management**: Custom logic for organizing repositories into coherent groups
- **Logging System**: Comprehensive logging using Winston for debugging and monitoring
- **Build System**: Webpack bundling for distribution as a single executable

## Key Components

### 1. StarOrganizerApp (`src/app.js`)
The main application orchestrator that:
- Coordinates the workflow between different components
- Handles command-line arguments and options
- Manages the overall process flow from fetching to organizing repositories

### 2. GitHubClient (`src/github-client.js`)
Handles all GitHub API interactions:
- Fetches starred repositories with pagination support
- Manages existing star groups
- Implements rate limiting and API quota management
- Creates and manages repository groups

### 3. OpenAIClient (`src/openai-client.js`)
Manages AI-powered repository categorization:
- Uses GPT-4o model for intelligent analysis
- Builds contextual prompts with repository metadata
- Validates and normalizes AI responses
- Provides fallback categorization for API failures

### 4. GroupManager (`src/group-manager.js`)
Coordinates group organization logic:
- Tracks existing groups across different categories
- Enforces group limits per category
- Infers group categories from naming conventions
- Manages group creation and assignment strategies

### 5. Logger (`src/logger.js`)
Provides comprehensive logging capabilities:
- File-based logging with rotation
- Console output with color coding
- Structured JSON logging for machine processing
- Separate error log tracking

## Data Flow

1. **Initialization**: Application loads configuration from environment variables
2. **Authentication**: GitHub and OpenAI clients are initialized with API tokens
3. **Data Fetching**: Starred repositories are retrieved from GitHub API
4. **Group Discovery**: Existing star groups are fetched and categorized
5. **Gap Analysis**: Ungrouped repositories are identified
6. **AI Categorization**: Each ungrouped repository is analyzed by OpenAI
7. **Group Assignment**: Repositories are assigned to appropriate groups
8. **Group Creation**: New groups are created as needed via GitHub API

## External Dependencies

### Core Integrations
- **GitHub API**: Repository data fetching and group management
- **OpenAI API**: AI-powered repository categorization using GPT-4o model

### Build Dependencies
- **Webpack**: Bundles the application for distribution
- **Browser Polyfills**: Enables Node.js modules to work in bundled environment

### Utility Libraries
- **Winston**: Structured logging and log management
- **Yargs**: Command-line argument parsing
- **Dotenv**: Environment variable management

## Deployment Strategy

The application uses Webpack bundling to create a single executable file:

- **Target Environment**: Node.js runtime
- **Build Process**: Webpack bundles all dependencies except platform-specific modules
- **Distribution**: Single `app.js` file in `dist/` directory with shebang for direct execution
- **Configuration**: Environment variables loaded from `.env` file
- **Polyfills**: Browser polyfills for Node.js built-ins to ensure compatibility

The webpack configuration includes fallbacks for Node.js modules and external dependencies management for optimal bundling.

## User Preferences

Preferred communication style: Simple, everyday language.
Project language: Polish (Polish requirements, English implementation)
Project Author: Adam Gąsowski (copyright holder)

## Key Features Implemented

✓ Single-file CLI Node.js application (dist/app.js) ready for crontab execution
✓ Automatic GitHub star organization using OpenAI categorization
✓ Three-tier categorization system:
  - Languages/Technologies (max 10 groups): PHP, JavaScript+TypeScript+Node.js, Python, etc.
  - Repository Types (max 10 groups): framework, library, tool, template, etc.
  - Special Features (max 10 groups): performance, async, memory-efficient, streaming, etc.
  - Reserve groups (max 2): for overflow when category limits reached
✓ Repositories can belong to multiple groups across different categories
✓ Automatic group creation when no suitable groups exist
✓ GitHub API rate limiting and error handling
✓ Comprehensive logging system with Winston
✓ Dry-run mode for testing before making changes
✓ Environment variable configuration via .env file
✓ Webpack bundling for single-file distribution

## Current State

The application is fully built and ready for deployment. The dist/app.js file contains the complete bundled application that can be executed with `node dist/app.js`.

## Usage

1. Copy .env.example to .env in the dist directory
2. Fill in required API keys (GITHUB_TOKEN, GITHUB_USERNAME, OPENAI_API_KEY)
3. Run: `node dist/app.js` (normal mode) or `node dist/app.js --dry-run` (test mode)
4. Add to crontab for regular execution

## Documentation Files

✓ **README.md** - Comprehensive project documentation in Polish with installation and usage instructions
✓ **LICENSE** - MIT License for open source distribution
✓ **PRIVACY.md** - Privacy policy explaining data handling and user rights
✓ **dist/package.json** - Proper package metadata for the built application
✓ **dist/.env.example** - Environment configuration template

## Changelog

- July 08, 2025: Initial project setup and full implementation completed
- July 08, 2025: Application successfully built and dist folder generated with webpack
- July 08, 2025: Complete documentation suite created (README, LICENSE, PRIVACY, package.json)
- July 08, 2025: Ready for production use and distribution