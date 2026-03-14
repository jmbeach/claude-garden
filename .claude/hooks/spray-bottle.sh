#!/bin/bash

# Read JSON input from stdin
input=$(cat)

# Extract the command field
command=$(echo "$input" | jq -r '.tool_input.command // ""')

deny() {
    jq -n --arg reason "$1" '{
    hookSpecificOutput: {
      hookEventName: "PreToolUse",
      permissionDecision: "deny",
      permissionDecisionReason: $reason
    }
  }'
}

# Block vitest commands
if echo "$command" | grep -qE '^\s*vitest\s+'; then
    deny "Never run vitest commands yourself. The user runs 'test:watch' watch-tests.log. You should simply read from that file instead of trying to test yourself."
    exit 0
fi

# Block npm run test specifically
if echo "$command" | grep -qE '^\s*npm\s+run\s+test'; then
    deny "Don't run tests yourself. The user runs 'test:watch' watch-tests.log. You should simply read from that file instead of trying to test yourself."
    exit 0
fi

# Block npm/npx commands
if echo "$command" | grep -qE '^\s*(npm|npx)\s+'; then
    deny "Don't run npm/npx commands yourself. Ask the user to install packages if you need them."
    exit 0
fi

# Block push to/from main
if echo "$command" | grep -qE '^\s*git\s+push'; then
    current_branch=$(git rev-parse --abbrev-ref HEAD 2>/dev/null)
    if [ "$current_branch" = "main" ]; then
        deny "Do not push from the main branch."
        exit 0
    fi
    if echo "$command" | grep -qE '\s+main(\s|$)'; then
        deny "Do not push to the main branch."
        exit 0
    fi
fi
