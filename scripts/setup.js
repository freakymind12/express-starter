const { exec } = require('child_process');
const { promisify } = require('util');

const execAsync = promisify(exec);

async function setupProject() {
  try {
    console.log('Setting up the project...');
    
    // Install dependencies
    console.log('Installing dependencies...');
    let { stdout, stderr } = await execAsync('npm install');
    
    if (stderr) {
      console.error('Install stderr:', stderr);
    }
    
    console.log('Dependencies installed successfully!');
    
    // Generate Prisma client
    console.log('Generating Prisma client...');
    const generateResult = await execAsync('npx prisma generate');
    console.log('Prisma client generated:', generateResult.stdout);
    
    // Run initial migration
    console.log('Running initial migration...');
    const migrateResult = await execAsync('npx prisma migrate dev --name init');
    console.log('Migration completed:', migrateResult.stdout);
    
    // Run seed
    console.log('Running seed...');
    const seedResult = await execAsync('npm run seed');
    console.log('Seed completed:', seedResult.stdout);

    // Run role based access test function
    console.log('Running RBAC test...');
    const rbacResult = await execAsync('npm run test:rbac');
    console.log('RBAC test completed:', rbacResult.stdout);
    
    console.log('Project setup completed successfully!');
    console.log('\nNext steps:');
    console.log('1. Update your .env file with correct database credentials');
    console.log('2. Run "npm run dev" to start the development server');
    
  } catch (error) {
    console.error('Setup failed:', error.message);
    process.exit(1);
  }
}

setupProject();