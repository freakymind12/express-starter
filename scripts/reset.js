const { exec } = require('child_process');
const { promisify } = require('util');

const execAsync = promisify(exec);

async function resetDatabase() {
  try {
    console.log('Resetting database...');
    
    // Reset the database
    const { stdout, stderr } = await execAsync('npx prisma migrate reset --force');
    
    if (stderr) {
      console.error('Reset stderr:', stderr);
    }
    
    console.log('Reset stdout:', stdout);
    console.log('Database reset completed successfully!');
    
    // Run seed
    console.log('Running seed...');
    const seedResult = await execAsync('npm run seed');
    console.log('Seed completed:', seedResult.stdout);
    
    console.log('Database reset and seeding completed successfully!');
    
  } catch (error) {
    console.error('Reset failed:', error.message);
    process.exit(1);
  }
}

resetDatabase();