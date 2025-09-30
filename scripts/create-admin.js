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


async function createAdminUser(email, password, name) {
  try {
    console.log(`Creating admin user in ${env} environment...`);
    
    // Check if admin role exists, if not create it
    let adminRole = await prisma.role.findUnique({
      where: { name: 'admin' }
    });
    
    if (!adminRole) {
      console.log('Creating admin role...');
      adminRole = await prisma.role.create({
        data: {
          name: 'admin'
        }
      });
    }
    
    // Check if user role exists, if not create it
    let userRole = await prisma.role.findUnique({
      where: { name: 'user' }
    });
    
    if (!userRole) {
      console.log('Creating user role...');
      userRole = await prisma.role.create({
        data: {
          name: 'user'
        }
      });
    }
    
    // Get or create admin permission
    let adminPermission = await prisma.permission.findUnique({
      where: { name: 'admin_access' }
    });
    
    if (!adminPermission) {
      console.log('Creating admin permission...');
      adminPermission = await prisma.permission.create({
        data: {
          name: 'admin_access'
        }
      });
    }
    
    // Get or create user permission
    let userPermission = await prisma.permission.findUnique({
      where: { name: 'user_access' }
    });
    
    if (!userPermission) {
      console.log('Creating user permission...');
      userPermission = await prisma.permission.create({
        data: {
          name: 'user_access'
        }
      });
    }
    
    // Assign permissions to roles if not already assigned
    let adminRolePermission = await prisma.rolePermission.findUnique({
      where: {
        roleId_permissionId: {
          roleId: adminRole.id,
          permissionId: adminPermission.id
        }
      }
    });
    
    if (!adminRolePermission) {
      console.log('Assigning admin permission to admin role...');
      await prisma.rolePermission.create({
        data: {
          roleId: adminRole.id,
          permissionId: adminPermission.id
        }
      });
    }
    
    let userRolePermission = await prisma.rolePermission.findUnique({
      where: {
        roleId_permissionId: {
          roleId: userRole.id,
          permissionId: userPermission.id
        }
      }
    });
    
    if (!userRolePermission) {
      console.log('Assigning user permission to user role...');
      await prisma.rolePermission.create({
        data: {
          roleId: userRole.id,
          permissionId: userPermission.id
        }
      });
    }
    
    // Check if admin user already exists
    const existingAdmin = await prisma.user.findUnique({
      where: { email: email }
    });
    
    if (existingAdmin) {
      console.log(`Admin user with email ${email} already exists.`);
      console.log('Use a different email or delete the existing user first.');
      return;
    }
    
    // Hash the password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);
    
    // Create the admin user
    const adminUser = await prisma.user.create({
      data: {
        email: email,
        password: hashedPassword,
        name: name,
        roleId: adminRole.id
      },
      select: {
        id: true,
        email: true,
        name: true,
        roleId: true
      }
    });
    
    console.log('\nAdmin user created successfully!');
    console.log('Admin User Details:');
    console.log(`  ID: ${adminUser.id}`);
    console.log(`  Name: ${adminUser.name}`);
    console.log(`  Email: ${adminUser.email}`);
    console.log(`  Role ID: ${adminUser.roleId}`);
    console.log('');
    console.log('Login Credentials:');
    console.log(`  Email: ${email}`);
    console.log(`  Password: [HIDDEN]`);
    console.log('');
    console.log('IMPORTANT: Please change the default password after first login!');
    
  } catch (error) {
    console.error('Error creating admin user:', error.message);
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

  rl.question('Enter admin name: ', async (name) => {
    rl.question('Enter admin email: ', async (email) => {
      rl.close();
      const password = await readPassword('Enter admin password: ');
      await createAdminUser(email, password, name);
    });
  });
}

main();
