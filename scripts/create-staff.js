const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const readline = require('readline');
const path = require('path');

// Get environment from command line argument or default to development
const env = process.argv[2] || 'development';
const envFile = `.env.${env}`;

// Load environment variables
require('dotenv').config({ path: path.resolve(process.cwd(), envFile) });

const prisma = new PrismaClient();

// Utility to read password without showing it on the console
const readPassword = (query) => {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  return new Promise(resolve => {
    // This is a workaround to hide password input in Node.js CLI
    const onData = (char) => {
      char = char.toString();
      switch (char) {
        case '\n':
        case '\r':
        case '\u0004':
          process.stdin.removeListener('data', onData);
          break;
        default:
          process.stdout.write('\x1B[2K\x1B[200D' + query + Array(rl.line.length + 1).join('*'));
          break;
      }
    };
    process.stdin.on('data', onData);

    rl.question(query, (value) => {
      rl.history = rl.history.slice(1);
      rl.close();
      resolve(value);
    });
  });
};

async function createStaffUser(email, password, name) {
  try {
    console.log(`Creating staff user in ${env} environment...`);
    
    // Check if staff role exists
    const staffRole = await prisma.role.findUnique({
      where: { name: 'staff' }
    });
    
    if (!staffRole) {
      console.log('Staff role not found. Please run the seed script first.');
      return;
    }
    
    // Check if staff user already exists
    const existingStaff = await prisma.user.findUnique({
      where: { email: email }
    });
    
    if (existingStaff) {
      console.log(`Staff user with email ${email} already exists.`);
      console.log('Use a different email or delete the existing user first.');
      return;
    }
    
    // Hash the password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);
    
    // Create the staff user
    const staffUser = await prisma.user.create({
      data: {
        email: email,
        password: hashedPassword,
        name: name,
        roleId: staffRole.id
      },
      select: {
        id: true,
        email: true,
        name: true,
        roleId: true
      }
    });
    
    console.log('\nStaff user created successfully!');
    console.log('Staff User Details:');
    console.log(`  ID: ${staffUser.id}`);
    console.log(`  Name: ${staffUser.name}`);
    console.log(`  Email: ${staffUser.email}`);
    console.log(`  Role ID: ${staffUser.roleId}`);
    console.log('');
    console.log('Login Credentials:');
    console.log(`  Email: ${email}`);
    console.log(`  Password: [HIDDEN]`);
    console.log('');
    console.log('IMPORTANT: Please change the default password after first login!');
    
  } catch (error) {
    console.error('Error creating staff user:', error.message);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

async function main() {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  rl.question('Enter staff name: ', async (name) => {
    rl.question('Enter staff email: ', async (email) => {
      rl.close();
      const password = await readPassword('Enter staff password: ');
      await createStaffUser(email, password, name);
    });
  });
}

main();
