#!/bin/bash

# Script to handle database schema changes without interactive prompts
echo "Applying database schema changes..."

# Create a temporary file with 'yes' responses
echo "y
y
y
y
y
y
y
y
y
y" > yes_responses.txt

# Run the drizzle-kit command, piping in the 'yes' responses for confirmation prompts
npx drizzle-kit push < yes_responses.txt

# Remove the temporary file
rm yes_responses.txt

echo "Schema changes applied successfully!"