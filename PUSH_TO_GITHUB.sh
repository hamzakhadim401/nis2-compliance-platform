#!/bin/bash
# Script to push NIS2 Compliance Platform to GitHub

echo "🚀 Pushing to GitHub..."
echo ""

# Repository name
REPO_NAME="nis2-compliance-platform"
GITHUB_USER="hamzakhadim401"

# Add remote (if not already added)
if ! git remote get-url origin &>/dev/null; then
    echo "Adding remote repository..."
    git remote add origin https://github.com/${GITHUB_USER}/${REPO_NAME}.git
else
    echo "Remote already exists, updating..."
    git remote set-url origin https://github.com/${GITHUB_USER}/${REPO_NAME}.git
fi

# Push to GitHub
echo "Pushing to GitHub..."
git push -u origin main

echo ""
echo "✅ Done! Check your repository at:"
echo "   https://github.com/${GITHUB_USER}/${REPO_NAME}"

