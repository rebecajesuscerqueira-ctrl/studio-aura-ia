#!/bin/bash

# Studio Aura IA - Manual Git Push Script
# This script handles git initialization and pushing to GitHub with proper error handling

set -e

echo "📦 Studio Aura IA - GitHub Push Setup"
echo "=================================="

# Colors for output
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check if git is installed
if ! command -v git &> /dev/null; then
    echo -e "${RED}❌ Git is not installed. Please install git first.${NC}"
    exit 1
fi

# Get GitHub repository URL
GITHUB_REPO="${1:-https://github.com/studioauraia-star/studio-aura-ia.git}"

echo -e "${YELLOW}Using repository:${NC} $GITHUB_REPO"

# Initialize git if not already done
if [ ! -d ".git" ]; then
    echo -e "${YELLOW}Initializing git repository...${NC}"
    git init --initial-branch=main
    git config user.name "Aura IA"
    git config user.email "studioauraia@gmail.com"
    echo -e "${GREEN}✅ Git initialized${NC}"
else
    echo -e "${GREEN}✅ Git repository already exists${NC}"
fi

# Add remote if not already added
if ! git remote get-url origin &> /dev/null; then
    echo -e "${YELLOW}Adding remote repository...${NC}"
    git remote add origin "$GITHUB_REPO"
    echo -e "${GREEN}✅ Remote added${NC}"
else
    echo -e "${GREEN}✅ Remote already configured${NC}"
fi

# Stage all files (except those in .gitignore)
echo -e "${YELLOW}Staging files...${NC}"
git add .

# Create commit
echo -e "${YELLOW}Creating commit...${NC}"
git commit -m "Security fixes: Remove hardcoded credentials, add .gitignore, read tokens from environment" || echo -e "${YELLOW}No changes to commit${NC}"

# Ensure we're on main branch
echo -e "${YELLOW}Ensuring main branch...${NC}"
git branch -M main

# Push to GitHub
echo -e "${YELLOW}Pushing to GitHub...${NC}"
echo ""
echo "NOTE: You may be prompted for GitHub credentials:"
echo "- Use your GitHub username"
echo "- Use a Personal Access Token as password (or your password if you have 2FA disabled)"
echo ""
echo "To create a Personal Access Token:"
echo "1. Go to https://github.com/settings/tokens"
echo "2. Click 'Generate new token (classic)'"
echo "3. Select scopes: repo (all)"
echo "4. Copy the token and paste when prompted"
echo ""

if git push -u origin main; then
    echo ""
    echo -e "${GREEN}✅ Successfully pushed to GitHub!${NC}"
    echo -e "${GREEN}✅ Repository is ready for deployment${NC}"
    echo ""
    echo -e "${YELLOW}Next step: Deploy to Render.com${NC}"
    echo "1. Go to https://render.com"
    echo "2. Sign up with GitHub"
    echo "3. Create a new Web Service"
    echo "4. Connect your repository"
    echo "5. Set environment variables (see DEPLOYMENT_GUIDE.md)"
else
    echo ""
    echo -e "${RED}❌ Failed to push to GitHub${NC}"
    echo -e "${RED}Possible reasons:${NC}"
    echo "- Invalid GitHub credentials"
    echo "- Repository doesn't exist (create on https://github.com/new)"
    echo "- No permission to push to repository"
    echo ""
    echo "Try these steps:"
    echo "1. Create repository: https://github.com/new"
    echo "2. Use a Personal Access Token instead of password"
    echo "3. Verify repository is: $GITHUB_REPO"
    exit 1
fi
