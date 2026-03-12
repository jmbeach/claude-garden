#!/bin/bash

# Read JSON input from stdin
input=$(cat)

# Log for debugging
echo "$input" >> /tmp/claude-prettier-hook.log

# Extract the file_path - try multiple possible locations
file_path=$(echo "$input" | jq -r '.tool_input.file_path // .file_path // empty')

if [ -n "$file_path" ]; then
    echo "Formatting: $file_path" >> /tmp/claude-prettier-hook.log
    ./node_modules/.bin/prettier --write "$file_path" 2>> /tmp/claude-prettier-hook.log
fi
