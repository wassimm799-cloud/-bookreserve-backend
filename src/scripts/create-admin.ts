import { NestFactory } from '@nestjs/core';
import { AppModule } from '../../src/app.module';
import { UsersService } from '../../src/users/users.service';
import * as bcrypt from 'bcrypt';

/**
 * Script to create an admin account.
 * Usage:
 *   npx ts-node ./backend/src/scripts/create-admin.ts <email> <password> <name>
 * Example:
 *   npx ts-node ./backend/src/scripts/create-admin.ts admin@example.com StrongPass123 "Admin User"
 */
async function bootstrap() {
  const app = await NestFactory.createApplicationContext(AppModule);
  const usersService = app.get(UsersService);

  const args = process.argv.slice(2);
  if (args.length < 3) {
    console.error('Missing arguments. Expected: <email> <password> <name>');
    process.exit(1);
  }
  const [email, rawPassword, name] = args;

  // Check if user already exists
  const existing = await usersService.findByEmail(email);
  if (existing) {
    console.error(`User with email ${email} already exists (role: ${existing.role})`);
    process.exit(1);
  }

  const hashedPassword = await bcrypt.hash(rawPassword, 10);
  const adminUser = await usersService.create({
    email,
    password: hashedPassword,
    name,
    role: 'Admin', // <--- set role to Admin
    isVerified: true,
  });

  console.log('✅ Admin user created:', {
    id: adminUser._id?.toString(),
    email: adminUser.email,
    name: adminUser.name,
    role: adminUser.role,
  });
  await app.close();
}

bootstrap().catch((err) => {
  console.error('Error creating admin user:', err);
  process.exit(1);
});
