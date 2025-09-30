// Load environment variables before anything else
const path = require('path');
const dotenv = require('dotenv');

// Determine which .env file to load based on NODE_ENV
const env = process.env.NODE_ENV || 'development';
const envPath = path.resolve(__dirname, `../.env.${env}`);

// Load the environment-specific .env file
const result = dotenv.config({ path: envPath });

// Fallback to the default .env file if the specific one isn't found
if (result.error) {
  console.warn(
    `Could not find and load environment file at ${envPath}, falling back to .env`
  );
  dotenv.config();
}

const { exec } = require('child_process');
const { promisify } = require('util');

const execAsync = promisify(exec);

async function runMigration(name = 'migration') {
  try {
    console.log('⚠️  WARNING: This script uses prisma migrate dev which is intended for development.');
    console.log('⚠️  DO NOT use this on production databases with real data!');
    console.log('⚠️  For production, use "npm run migrate:deploy" instead.');
    console.log('');
    
    // Ask for confirmation
    const readline = require('readline');
    const rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout
    });
    
    const question = (query) => new Promise(resolve => rl.question(query, resolve));
    
    const answer = await question('Do you want to continue? Type "yes" to proceed: ');
    rl.close();
    
    if (answer.toLowerCase() !== 'yes') {
      console.log('Migration cancelled.');
      process.exit(0);
    }
    
    console.log('Starting development database migration...');
    
    // Run Prisma migration
    const command = `npx prisma migrate dev --name ${name}`;
    console.log(`Executing: ${command}`);
    
    const { stdout, stderr } = await execAsync(command);
    
    if (stderr) {
      console.error('Migration stderr:', stderr);
    }
    
    console.log('Migration stdout:', stdout);
    console.log('Database migration completed successfully!');
    
    // Generate Prisma client
    console.log('Generating Prisma client...');
    const generateResult = await execAsync('npx prisma generate');
    console.log('Prisma client generated:', generateResult.stdout);
    
    // Run seed
    console.log('Running seed...');
    const seedResult = await execAsync('npm run seed');
    console.log('Seed completed:', seedResult.stdout);
    
    console.log('All operations completed successfully!');
    
  } catch (error) {
    console.error('Operation failed:', error.message);
    process.exit(1);
  }
}

// Get migration name from command line arguments or use default
const migrationName = process.argv[2] || 'migration';
runMigration(migrationName);