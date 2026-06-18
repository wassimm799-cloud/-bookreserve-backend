import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { UsersService } from '../users/users.service';
import * as bcrypt from 'bcrypt';

@Injectable()
export class SeedService implements OnModuleInit {
  private readonly logger = new Logger(SeedService.name);

  constructor(private readonly usersService: UsersService) {}

  async onModuleInit() {
    await this.createDefaultAdmin();
  }

  private async createDefaultAdmin() {
    const adminEmail = 'admin@bookreserve.com';

    const existing = await this.usersService.findByEmail(adminEmail);
    if (existing) {
      this.logger.log(`✅ Default admin already exists (${adminEmail})`);
      return;
    }

    const hashedPassword = await bcrypt.hash('Admin@2024', 10);
    await this.usersService.create({
      email: adminEmail,
      password: hashedPassword,
      name: 'Administrateur',
      role: 'Admin',
      isVerified: true,
    });

    this.logger.log(`🎉 Default admin created: ${adminEmail}`);
  }
}
