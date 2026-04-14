const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // 1. Admin user
  const hashedPassword = await bcrypt.hash('admin123', 12);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@eventplatform.com' },
    update: { name: 'Admin User', password: hashedPassword, role: 'ADMIN' },
    create: {
      email: 'admin@eventplatform.com',
      password: hashedPassword,
      name: 'Admin User',
      role: 'ADMIN',
    },
  });
  console.log('Admin user created:', admin.email);

  // 2. Preset themes
  const presetThemes = [
    {
      name: 'Modern Dark',
      config: {
        primaryColor: '#00D4FF',
        secondaryColor: '#7B61FF',
        backgroundColor: '#0F0F23',
        textColor: '#FFFFFF',
        accentColor: '#FF6B6B',
        fontFamily: 'Inter',
        fontFamilyHeading: 'Space Grotesk',
        buttonStyle: 'pill',
        buttonRadius: '9999px',
        headerStyle: 'transparent',
        footerStyle: 'dark',
      },
    },
    {
      name: 'Corporate Blue',
      config: {
        primaryColor: '#1B3A6B',
        secondaryColor: '#2563EB',
        backgroundColor: '#FFFFFF',
        textColor: '#1E293B',
        accentColor: '#3B82F6',
        fontFamily: 'Source Sans Pro',
        fontFamilyHeading: 'Merriweather',
        buttonStyle: 'sharp',
        buttonRadius: '4px',
        headerStyle: 'solid',
        footerStyle: 'light',
      },
    },
    {
      name: 'Vibrant Festival',
      config: {
        primaryColor: '#FF6B35',
        secondaryColor: '#FFD23F',
        backgroundColor: '#FFF8F0',
        textColor: '#2D2D2D',
        accentColor: '#EE4266',
        fontFamily: 'Poppins',
        fontFamilyHeading: 'Fredoka One',
        buttonStyle: 'rounded',
        buttonRadius: '12px',
        headerStyle: 'gradient',
        footerStyle: 'colorful',
      },
    },
    {
      name: 'Elegant Minimal',
      config: {
        primaryColor: '#1A1A1A',
        secondaryColor: '#6B7280',
        backgroundColor: '#FAFAF9',
        textColor: '#1A1A1A',
        accentColor: '#D97706',
        fontFamily: 'DM Sans',
        fontFamilyHeading: 'Playfair Display',
        buttonStyle: 'outline',
        buttonRadius: '2px',
        headerStyle: 'minimal',
        footerStyle: 'minimal',
      },
    },
    {
      name: 'Nature Green',
      config: {
        primaryColor: '#2D6A4F',
        secondaryColor: '#52B788',
        backgroundColor: '#FEFAE0',
        textColor: '#2B2D26',
        accentColor: '#95D5B2',
        fontFamily: 'Nunito',
        fontFamilyHeading: 'Lora',
        buttonStyle: 'rounded',
        buttonRadius: '8px',
        headerStyle: 'solid',
        footerStyle: 'nature',
      },
    },
  ];

  for (const theme of presetThemes) {
    await prisma.theme.upsert({
      where: {
        id: `preset-${theme.name.toLowerCase().replace(/\s+/g, '-')}`,
      },
      update: { config: theme.config, name: theme.name },
      create: {
        id: `preset-${theme.name.toLowerCase().replace(/\s+/g, '-')}`,
        name: theme.name,
        isPreset: true,
        config: theme.config,
        isActive: false,
      },
    });
  }
  console.log('Preset themes created');

  // 3. Sample event
  const event = await prisma.event.upsert({
    where: { slug: 'techconf-2026' },
    update: {
      title: 'TechConf 2026',
      description: 'The premier technology conference bringing together innovators, developers, and thought leaders from around the world.',
      date: new Date('2026-09-15T09:00:00Z'),
      venue: 'San Francisco Convention Center',
      isPublished: true,
    },
    create: {
      title: 'TechConf 2026',
      slug: 'techconf-2026',
      description: 'The premier technology conference bringing together innovators, developers, and thought leaders from around the world.',
      date: new Date('2026-09-15T09:00:00Z'),
      venue: 'San Francisco Convention Center',
      isPublished: true,
    },
  });
  console.log('Sample event created:', event.slug);

  // Apply Modern Dark theme to event
  await prisma.theme.upsert({
    where: { id: `theme-${event.id}-active` },
    update: {
      config: presetThemes[0].config,
      isActive: true,
    },
    create: {
      id: `theme-${event.id}-active`,
      name: 'Modern Dark',
      eventId: event.id,
      isPreset: false,
      config: presetThemes[0].config,
      isActive: true,
    },
  });

  // 4. Sample sections
  // Delete existing sections for this event to avoid duplicates
  await prisma.section.deleteMany({ where: { eventId: event.id } });

  const sections = [
    {
      type: 'HERO',
      title: 'TechConf 2026',
      content: {
        subtitle: 'Where Innovation Meets Inspiration',
        description: 'Join 5,000+ tech leaders for three days of keynotes, workshops, and networking.',
        ctaText: 'Get Tickets',
        ctaLink: '#tickets',
        backgroundImage: null,
      },
      order: 0,
    },
    {
      type: 'ABOUT',
      title: 'About The Conference',
      content: {
        description: 'TechConf 2026 is the premier annual gathering for technology professionals. Now in its 8th year, we bring together the brightest minds in software engineering, AI, cloud computing, and emerging technologies.',
        highlights: [
          '3 Days of Content',
          '100+ Sessions',
          '50+ Speakers',
          '5000+ Attendees',
        ],
      },
      order: 1,
    },
    {
      type: 'AGENDA',
      title: 'Conference Schedule',
      content: {
        description: 'Three packed days of keynotes, breakout sessions, workshops, and networking events.',
        tracks: ['Main Stage', 'AI & ML', 'Cloud & Infrastructure', 'Developer Experience'],
      },
      order: 2,
    },
    {
      type: 'SPEAKERS',
      title: 'Featured Speakers',
      content: {
        description: 'Learn from industry pioneers and thought leaders who are shaping the future of technology.',
        layout: 'grid',
      },
      order: 3,
    },
    {
      type: 'SPONSORS',
      title: 'Our Sponsors',
      content: {
        description: 'TechConf 2026 is made possible by our generous sponsors and partners.',
      },
      order: 4,
    },
    {
      type: 'GALLERY',
      title: 'Event Gallery',
      content: {
        description: 'Highlights from previous TechConf events.',
        layout: 'masonry',
        columns: 3,
      },
      order: 5,
    },
    {
      type: 'CONTACT',
      title: 'Get In Touch',
      content: {
        description: 'Have questions? We would love to hear from you.',
        email: 'info@techconf2026.com',
        phone: '+1 (415) 555-0123',
        address: 'San Francisco Convention Center, 747 Howard St, San Francisco, CA 94103',
        socialLinks: {
          twitter: 'https://twitter.com/techconf',
          linkedin: 'https://linkedin.com/company/techconf',
          github: 'https://github.com/techconf',
        },
      },
      order: 6,
    },
  ];

  for (const section of sections) {
    await prisma.section.create({
      data: {
        eventId: event.id,
        type: section.type,
        title: section.title,
        content: section.content,
        order: section.order,
        isVisible: true,
      },
    });
  }
  console.log('Sections created');

  // 5. Sample speakers
  await prisma.speaker.deleteMany({ where: { eventId: event.id } });

  const speakers = [
    {
      name: 'Dr. Sarah Chen',
      title: 'Chief AI Officer, TechGlobal',
      bio: 'Dr. Chen is a pioneering researcher in artificial intelligence with over 15 years of experience. She leads AI strategy at TechGlobal and has published 40+ papers on machine learning and neural networks.',
      photo: null,
      socialLinks: { twitter: 'https://twitter.com/sarahchen', linkedin: 'https://linkedin.com/in/sarahchen' },
      order: 0,
    },
    {
      name: 'Marcus Johnson',
      title: 'VP of Engineering, CloudScale',
      bio: 'Marcus has built and scaled distributed systems serving billions of requests. He is passionate about developer experience and platform engineering.',
      photo: null,
      socialLinks: { twitter: 'https://twitter.com/marcusj', github: 'https://github.com/marcusj' },
      order: 1,
    },
    {
      name: 'Priya Patel',
      title: 'Founder & CEO, DevFlow',
      bio: 'Priya founded DevFlow to revolutionize the developer workflow. Previously at Google and Meta, she brings a decade of experience in building developer tools.',
      photo: null,
      socialLinks: { twitter: 'https://twitter.com/priyapatel', linkedin: 'https://linkedin.com/in/priyapatel' },
      order: 2,
    },
    {
      name: 'James Okafor',
      title: 'Distinguished Engineer, MegaCorp',
      bio: 'James is a thought leader in cloud-native architecture and microservices. He has contributed to several open-source projects and speaks regularly at international conferences.',
      photo: null,
      socialLinks: { github: 'https://github.com/jamesokafor', linkedin: 'https://linkedin.com/in/jamesokafor' },
      order: 3,
    },
  ];

  for (const speaker of speakers) {
    await prisma.speaker.create({
      data: { eventId: event.id, ...speaker },
    });
  }
  console.log('Speakers created');

  // 6. Sample sponsors
  await prisma.sponsor.deleteMany({ where: { eventId: event.id } });

  const sponsors = [
    {
      name: 'TechGlobal Inc.',
      logo: null,
      website: 'https://techglobal.example.com',
      tier: 'PLATINUM',
      order: 0,
    },
    {
      name: 'CloudScale Systems',
      logo: null,
      website: 'https://cloudscale.example.com',
      tier: 'GOLD',
      order: 1,
    },
    {
      name: 'DevFlow Tools',
      logo: null,
      website: 'https://devflow.example.com',
      tier: 'SILVER',
      order: 2,
    },
  ];

  for (const sponsor of sponsors) {
    await prisma.sponsor.create({
      data: { eventId: event.id, ...sponsor },
    });
  }
  console.log('Sponsors created');

  // 7. Sample agenda items
  await prisma.agendaItem.deleteMany({ where: { eventId: event.id } });

  const agendaItems = [
    {
      title: 'Opening Keynote: The Future of Technology',
      description: 'Join us for an inspiring opening keynote exploring the trends that will define the next decade of technology.',
      startTime: new Date('2026-09-15T09:00:00Z'),
      endTime: new Date('2026-09-15T10:00:00Z'),
      speaker: 'Dr. Sarah Chen',
      track: 'Main Stage',
      order: 0,
    },
    {
      title: 'Building Resilient Distributed Systems',
      description: 'Learn patterns and practices for building distributed systems that gracefully handle failures at scale.',
      startTime: new Date('2026-09-15T10:30:00Z'),
      endTime: new Date('2026-09-15T11:30:00Z'),
      speaker: 'Marcus Johnson',
      track: 'Cloud & Infrastructure',
      order: 1,
    },
    {
      title: 'The Developer Experience Revolution',
      description: 'How modern developer tools are transforming the way we write, test, and deploy software.',
      startTime: new Date('2026-09-15T11:45:00Z'),
      endTime: new Date('2026-09-15T12:45:00Z'),
      speaker: 'Priya Patel',
      track: 'Developer Experience',
      order: 2,
    },
    {
      title: 'Lunch & Networking',
      description: 'Enjoy a catered lunch and connect with fellow attendees, speakers, and sponsors.',
      startTime: new Date('2026-09-15T12:45:00Z'),
      endTime: new Date('2026-09-15T14:00:00Z'),
      speaker: null,
      track: 'Main Stage',
      order: 3,
    },
    {
      title: 'Cloud-Native Architecture Patterns',
      description: 'A deep dive into modern architecture patterns for cloud-native applications, including event sourcing, CQRS, and service mesh.',
      startTime: new Date('2026-09-15T14:00:00Z'),
      endTime: new Date('2026-09-15T15:00:00Z'),
      speaker: 'James Okafor',
      track: 'Cloud & Infrastructure',
      order: 4,
    },
  ];

  for (const item of agendaItems) {
    await prisma.agendaItem.create({
      data: { eventId: event.id, ...item },
    });
  }
  console.log('Agenda items created');

  console.log('\nSeed completed successfully!');
  console.log('Admin login: admin@eventplatform.com / admin123');
}

main()
  .catch((e) => {
    console.error('Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
