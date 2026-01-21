import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';
import { UsersService } from '../users/users.service';
import { FaqsService } from '../faqs/faqs.service';
import { AnnouncementsService } from '../announcements/announcements.service';
import { PartnershipsService } from '../partnerships/partnerships.service';
import { UserRole } from '../users/enums/user-role.enum';
import { FaqStatus } from '../faqs/enums/faq-status.enum';
import { AnnouncementCategory, AnnouncementPriority } from '../announcements/schemas/announcement.schema';

/**
 * Database seeding script
 * Creates initial admin user and sample data for development
 */
async function seed() {
  console.log('🌱 Starting database seeding...\n');

  const app = await NestFactory.createApplicationContext(AppModule);

  try {
    const usersService = app.get(UsersService);
    const faqsService = app.get(FaqsService);
    const announcementsService = app.get(AnnouncementsService);
    const partnershipsService = app.get(PartnershipsService);

    // Create admin user
    console.log('👤 Creating admin user...');
    try {
      const existingAdmin = await usersService.findByEmail('admin@keduall.com');
      if (existingAdmin) {
        console.log('   ℹ️  Admin user already exists');
      } else {
        const admin = await usersService.create({
          email: 'admin@keduall.com',
          password: 'admin123',
          name: 'Admin User',
          role: UserRole.ADMIN,
        });
        console.log(`   ✅ Admin user created: ${admin.email}`);
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      console.error('   ❌ Error creating admin user:', errorMessage);
    }

    // Create regular user
    console.log('\n👤 Creating regular user...');
    try {
      const existingUser = await usersService.findByEmail('user@keduall.com');
      if (existingUser) {
        console.log('   ℹ️  Regular user already exists');
      } else {
        const user = await usersService.create({
          email: 'user@keduall.com',
          password: 'user123',
          name: 'Regular User',
          role: UserRole.USER,
        });
        console.log(`   ✅ Regular user created: ${user.email}`);
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      console.error('   ❌ Error creating regular user:', errorMessage);
    }

    // Get admin user ID for FAQ entries
    const admin = await usersService.findByEmail('admin@keduall.com');
    const adminId = admin?._id.toString() || '';

    // Create sample FAQ entries
    console.log('\n❓ Creating sample FAQ entries...');
    const faqData = [
      {
        question: 'How do I reset my password?',
        answer: 'You can reset your password by clicking the "Forgot Password" link on the login page.',
        category: 'Account Management',
        status: FaqStatus.PUBLISHED,
      },
      {
        question: 'What are the system requirements?',
        answer: 'The system requires a modern web browser (Chrome, Firefox, Safari, or Edge) and an internet connection.',
        category: 'Technical',
        status: FaqStatus.PUBLISHED,
      },
      {
        question: 'How do I contact support?',
        answer: 'You can contact support by emailing support@keduall.com or using the contact form in the app.',
        category: 'Support',
        status: FaqStatus.PUBLISHED,
      },
      {
        question: 'Is my data secure?',
        answer: 'Yes, we use industry-standard encryption and security measures to protect your data.',
        category: 'Security',
        status: FaqStatus.PUBLISHED,
      },
      {
        question: 'Can I export my data?',
        answer: 'Yes, you can export your data in various formats including CSV and JSON from the settings page.',
        category: 'Data Management',
        status: FaqStatus.DRAFT,
      },
    ];

    for (const faq of faqData) {
      try {
        await faqsService.create(faq, adminId);
        console.log(`   ✅ Created FAQ: ${faq.question.substring(0, 50)}...`);
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Unknown error';
        console.error(`   ❌ Error creating FAQ: ${errorMessage}`);
      }
    }

    // Create sample announcements
    console.log('\n📢 Creating sample announcements...');
    const announcementData = [
      {
        title: 'Welcome to Keduall Admin',
        content: 'Thank you for using Keduall Admin Backend. Explore the features and manage your content efficiently.',
        category: AnnouncementCategory.NEWS,
        priority: AnnouncementPriority.MEDIUM,
      },
      {
        title: 'System Maintenance Scheduled',
        content: 'The system will undergo maintenance on Sunday from 2 AM to 4 AM. Please save your work before this time.',
        category: AnnouncementCategory.MAINTENANCE,
        priority: AnnouncementPriority.HIGH,
      },
      {
        title: 'New Features Available',
        content: 'Check out the new features we have added to improve your experience. Visit the updates section for more details.',
        category: AnnouncementCategory.UPDATE,
        priority: AnnouncementPriority.LOW,
      },
    ];

    for (const announcement of announcementData) {
      try {
        await announcementsService.create(announcement);
        console.log(`   ✅ Created announcement: ${announcement.title}`);
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Unknown error';
        console.error(`   ❌ Error creating announcement: ${errorMessage}`);
      }
    }

    // Create sample partnerships
    console.log('\n🤝 Creating sample partnerships...');
    const partnershipData = [
      {
        title: 'Partnership with TechCorp',
        description: 'We are excited to announce our partnership with TechCorp to bring you enhanced features and services.',
        partnerName: 'TechCorp',
        status: 'published',
      },
      {
        title: 'Collaboration with EduSolutions',
        description: 'EduSolutions joins us to provide better educational resources and tools for our users.',
        partnerName: 'EduSolutions',
        status: 'published',
      },
      {
        title: 'Strategic Alliance with DataHub',
        description: 'DataHub partnership enables us to offer advanced analytics and insights to our platform.',
        partnerName: 'DataHub',
        status: 'draft',
      },
    ];

    for (const partnership of partnershipData) {
      try {
        await partnershipsService.create(partnership);
        console.log(`   ✅ Created partnership: ${partnership.title}`);
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Unknown error';
        console.error(`   ❌ Error creating partnership: ${errorMessage}`);
      }
    }

    console.log('\n✨ Database seeding completed successfully!\n');
    console.log('📝 Login credentials:');
    console.log('   Admin: admin@keduall.com / admin123');
    console.log('   User:  user@keduall.com / user123\n');
  } catch (error) {
    console.error('❌ Seeding failed:', error);
    process.exit(1);
  } finally {
    await app.close();
  }
}

seed();
