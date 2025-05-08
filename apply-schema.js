// Script to handle database schema changes without interactive prompts
import { execSync } from 'child_process';
import fs from 'fs';

console.log('Applying database schema changes...');

try {
  // Create a temporary file with 'yes' responses
  fs.writeFileSync('yes_responses.txt', 'y\ny\ny\ny\ny\ny\ny\ny\ny\ny\n');
  
  // Run the drizzle-kit command, piping in the 'yes' responses for confirmation prompts
  const output = execSync('npx drizzle-kit push < yes_responses.txt', { 
    stdio: 'inherit' 
  });
  
  // Remove the temporary file
  fs.unlinkSync('yes_responses.txt');
  
  console.log('Schema changes applied successfully!');
} catch (error) {
  console.error('Error applying schema changes:', error.message);
  // Clean up temporary file even if there's an error
  try {
    if (fs.existsSync('yes_responses.txt')) {
      fs.unlinkSync('yes_responses.txt');
    }
  } catch (e) {
    console.error('Error removing temporary file:', e.message);
  }
  process.exit(1);
}