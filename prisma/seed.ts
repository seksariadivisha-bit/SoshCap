import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('Seeding database...')

  const password = await bcrypt.hash('password123', 12)

  // Create users
  const users = await Promise.all([
    prisma.user.upsert({
      where: { email: 'sarah@example.com' },
      update: {},
      create: {
        email: 'sarah@example.com',
        passwordHash: password,
        name: 'Sarah Chen',
        headline: 'Partner @ Sequoia Capital',
        bio: 'I invest in Series A companies across fintech, SaaS, and dev tools. Previously founder of two startups. Happy to chat about fundraising strategy.',
        location: 'San Francisco, CA',
      },
    }),
    prisma.user.upsert({
      where: { email: 'marcus@example.com' },
      update: {},
      create: {
        email: 'marcus@example.com',
        passwordHash: password,
        name: 'Marcus Webb',
        headline: 'Head of Engineering @ Stripe',
        bio: 'I lead a team of 80 engineers at Stripe. Passionate about scaling engineering orgs and payments infrastructure.',
        location: 'San Francisco, CA',
      },
    }),
    prisma.user.upsert({
      where: { email: 'priya@example.com' },
      update: {},
      create: {
        email: 'priya@example.com',
        passwordHash: password,
        name: 'Priya Nair',
        headline: 'Founder, ex-Google PM',
        bio: 'Building a B2B SaaS in the HR space. Previously PM at Google for 6 years. Can help with product strategy and early user discovery.',
        location: 'New York, NY',
      },
    }),
    prisma.user.upsert({
      where: { email: 'jordan@example.com' },
      update: {},
      create: {
        email: 'jordan@example.com',
        passwordHash: password,
        name: 'Jordan Ellis',
        headline: 'VP Sales @ Salesforce',
        bio: 'I help enterprise software companies build and scale sales motions. Deep network in Fortune 500 procurement.',
        location: 'Chicago, IL',
      },
    }),
    prisma.user.upsert({
      where: { email: 'yuki@example.com' },
      update: {},
      create: {
        email: 'yuki@example.com',
        passwordHash: password,
        name: 'Yuki Tanaka',
        headline: 'Design Lead @ Figma',
        bio: 'Leading design systems at Figma. Passionate about product craft and design leadership.',
        location: 'San Francisco, CA',
      },
    }),
    prisma.user.upsert({
      where: { email: 'david@example.com' },
      update: {},
      create: {
        email: 'david@example.com',
        passwordHash: password,
        name: 'David Okonkwo',
        headline: 'Talent Partner @ a16z',
        bio: 'I help a16z portfolio companies hire exceptional executive talent. Also advise on talent strategy and culture.',
        location: 'San Francisco, CA',
      },
    }),
    prisma.user.upsert({
      where: { email: 'emma@example.com' },
      update: {},
      create: {
        email: 'emma@example.com',
        passwordHash: password,
        name: 'Emma Laurent',
        headline: 'Supply Chain Director @ Maersk',
        bio: 'Managing Asia-Pacific supply chain operations for Maersk. Deep relationships with freight and logistics suppliers across APAC.',
        location: 'Singapore',
      },
    }),
    prisma.user.upsert({
      where: { email: 'alex@example.com' },
      update: {},
      create: {
        email: 'alex@example.com',
        passwordHash: password,
        name: 'Alex Rivera',
        headline: 'Serial Connector & Angel Investor',
        bio: 'I make connections for a living. 200+ portfolio companies across my angel checks. If you need an intro in tech, finance, or media — I probably know someone.',
        location: 'Los Angeles, CA',
      },
    }),
    prisma.user.upsert({
      where: { email: 'raj@example.com' },
      update: {},
      create: {
        email: 'raj@example.com',
        passwordHash: password,
        name: 'Raj Patel',
        headline: 'Senior SWE, Open to Opportunities',
        bio: '8 years in distributed systems at FAANG companies. Looking for a senior/staff IC role at a high-growth startup.',
        location: 'Seattle, WA',
      },
    }),
    prisma.user.upsert({
      where: { email: 'nina@example.com' },
      update: {},
      create: {
        email: 'nina@example.com',
        passwordHash: password,
        name: 'Nina Volkov',
        headline: 'Founder @ ClearPay (Fintech)',
        bio: 'Building the next generation of B2B payments infrastructure. We have $2M ARR and are raising our Series A.',
        location: 'Miami, FL',
      },
    }),
  ])

  const [sarah, marcus, priya, jordan, yuki, david, emma, alex, raj, nina] = users
  console.log('Created users')

  // Create connections
  const connectionPairs = [
    [sarah.id, marcus.id],
    [sarah.id, priya.id],
    [sarah.id, david.id],
    [sarah.id, alex.id],
    [marcus.id, jordan.id],
    [marcus.id, david.id],
    [marcus.id, alex.id],
    [marcus.id, raj.id],
    [priya.id, yuki.id],
    [priya.id, emma.id],
    [priya.id, alex.id],
    [priya.id, raj.id],
    [jordan.id, nina.id],
    [jordan.id, alex.id],
    [yuki.id, alex.id],
    [david.id, alex.id],
    [emma.id, alex.id],
  ]

  for (const [initiatorId, receiverId] of connectionPairs) {
    await prisma.connection.upsert({
      where: { initiatorId_receiverId: { initiatorId, receiverId } },
      update: {},
      create: { initiatorId, receiverId, status: 'ACCEPTED' },
    })
  }
  console.log('Created connections')

  // Create offerings
  const o1 = await prisma.offering.upsert({
    where: { id: 'offer-sarah-1' },
    update: {},
    create: {
      id: 'offer-sarah-1',
      ownerId: sarah.id,
      title: 'Series A VC intro (Sequoia)',
      description: 'I can make warm introductions to the Sequoia investment team for Series A companies. Best fit: B2B SaaS, fintech, or dev tools with $1M+ ARR and strong MoM growth. I will only make intros for companies I have personally reviewed — quality over quantity.',
      category: 'INVESTOR_INTRO',
      visibility: 'CONNECTIONS',
      tags: 'series-a,vc,fintech,saas,sequoia',
    },
  })

  const o2 = await prisma.offering.upsert({
    where: { id: 'offer-sarah-2' },
    update: {},
    create: {
      id: 'offer-sarah-2',
      ownerId: sarah.id,
      title: 'Office hours: fundraising strategy',
      description: 'I offer 45-minute sessions to help founders think through their fundraising strategy — deck review, narrative, target investors, term sheet advice. I have seen 1000+ pitches and led 15 deals. Ask me anything.',
      category: 'EXPERT_ADVICE',
      visibility: 'PUBLIC',
      tags: 'fundraising,vc,pitch,founder',
    },
  })

  const o3 = await prisma.offering.upsert({
    where: { id: 'offer-marcus-1' },
    update: {},
    create: {
      id: 'offer-marcus-1',
      ownerId: marcus.id,
      title: 'Senior/Staff engineer referral at Stripe',
      description: 'I can refer exceptional senior and staff-level engineers into Stripe. I am selective — I will only refer people I would personally want to work with. DM me with your resume and a note about your background.',
      category: 'JOB_REFERRAL',
      visibility: 'CONNECTIONS',
      tags: 'stripe,engineering,backend,distributed-systems,staff',
    },
  })

  const o4 = await prisma.offering.upsert({
    where: { id: 'offer-marcus-2' },
    update: {},
    create: {
      id: 'offer-marcus-2',
      ownerId: marcus.id,
      title: 'Intro to Stripe\'s fintech partner team',
      description: 'If you are building a fintech product and want to explore partnership or integration opportunities with Stripe, I can introduce you to the right people on the partnerships team.',
      category: 'PARTNERSHIP',
      visibility: 'CONNECTIONS',
      tags: 'stripe,fintech,partnerships,api',
    },
  })

  const o5 = await prisma.offering.upsert({
    where: { id: 'offer-priya-1' },
    update: {},
    create: {
      id: 'offer-priya-1',
      ownerId: priya.id,
      title: 'Early user feedback from a senior PM (ex-Google)',
      description: 'I give honest, structured product feedback from the perspective of an experienced PM and early adopter. I am particularly good at B2B SaaS, HR tech, and productivity tools. I will do a 30-min walkthrough + written feedback.',
      category: 'EXPERT_ADVICE',
      visibility: 'PUBLIC',
      tags: 'product,feedback,b2b,hr-tech,pm',
    },
  })

  const o6 = await prisma.offering.upsert({
    where: { id: 'offer-jordan-1' },
    update: {},
    create: {
      id: 'offer-jordan-1',
      ownerId: jordan.id,
      title: 'Enterprise sales channel intro (Salesforce ecosystem)',
      description: 'I have deep relationships within the Salesforce partner ecosystem and can facilitate introductions to enterprise procurement teams, resellers, and ISV partnership contacts. Best for B2B SaaS products that complement Salesforce.',
      category: 'CUSTOMER_INTRO',
      visibility: 'CONNECTIONS',
      tags: 'salesforce,enterprise,b2b,partnerships,crm',
    },
  })

  const o7 = await prisma.offering.upsert({
    where: { id: 'offer-yuki-1' },
    update: {},
    create: {
      id: 'offer-yuki-1',
      ownerId: yuki.id,
      title: 'Design portfolio review + feedback',
      description: 'Detailed portfolio and design critique from a design lead at Figma. Great for senior designers looking to level up, or early-career designers preparing for interviews. I will give you honest, structured feedback in writing.',
      category: 'EXPERT_ADVICE',
      visibility: 'PUBLIC',
      tags: 'design,figma,portfolio,career,ux',
    },
  })

  const o8 = await prisma.offering.upsert({
    where: { id: 'offer-yuki-2' },
    update: {},
    create: {
      id: 'offer-yuki-2',
      ownerId: yuki.id,
      title: 'Intro to Figma PM and design systems team',
      description: 'I can make introductions within Figma — particularly to the PM team and design systems team. Good if you are building tooling in the design ecosystem or want to explore partnerships.',
      category: 'TALENT_INTRO',
      visibility: 'CONNECTIONS',
      tags: 'figma,design,product,partnership',
    },
  })

  const o9 = await prisma.offering.upsert({
    where: { id: 'offer-david-1' },
    update: {},
    create: {
      id: 'offer-david-1',
      ownerId: david.id,
      title: 'Executive talent search in a16z portfolio',
      description: 'I help a16z portfolio companies find exceptional VP+ talent. If you are an a16z-backed company looking to hire a VP Engineering, VP Product, or Chief of Staff — or a senior exec looking for their next role — I can help connect the dots.',
      category: 'TALENT_INTRO',
      visibility: 'CONNECTIONS',
      tags: 'a16z,executive,vp,hiring,talent',
    },
  })

  const o10 = await prisma.offering.upsert({
    where: { id: 'offer-emma-1' },
    update: {},
    create: {
      id: 'offer-emma-1',
      ownerId: emma.id,
      title: 'Asia-Pacific freight & logistics supplier contacts',
      description: 'I have direct relationships with freight forwarders, 3PLs, and logistics operators across Singapore, Hong Kong, and key APAC markets. If you are expanding into APAC and need supply chain partners, I can make targeted introductions.',
      category: 'SUPPLIER_CONTACT',
      visibility: 'CONNECTIONS',
      tags: 'logistics,supply-chain,apac,freight,singapore',
    },
  })

  const o11 = await prisma.offering.upsert({
    where: { id: 'offer-alex-1' },
    update: {},
    create: {
      id: 'offer-alex-1',
      ownerId: alex.id,
      title: 'Angel check ($25k–$100k) for early-stage startups',
      description: 'I write angel checks between $25k–$100k for pre-seed and seed stage companies. I am stage-agnostic on sector but have particular interest in fintech, creator tools, and climate. I add value through my network rather than board seats.',
      category: 'INVESTOR_INTRO',
      visibility: 'CONNECTIONS',
      tags: 'angel,pre-seed,seed,investment,fintech',
    },
  })

  const o12 = await prisma.offering.upsert({
    where: { id: 'offer-alex-2' },
    update: {},
    create: {
      id: 'offer-alex-2',
      ownerId: alex.id,
      title: 'Warm intro to 200+ founder and operator network',
      description: 'I have built one of the best founder networks in the industry over 15 years. If you need a specific intro — a customer, a partner, an investor, a hire — describe exactly who you are looking for and I will see if I can connect you.',
      category: 'OTHER',
      visibility: 'CONNECTIONS',
      tags: 'network,founder,connector,startup',
    },
  })

  console.log('Created offerings')

  // Brokered offerings
  await prisma.brokeredOffering.upsert({
    where: { brokerId_offeringId: { brokerId: priya.id, offeringId: o8.id } },
    update: {},
    create: {
      brokerId: priya.id,
      offeringId: o8.id,
      note: 'Yuki is my closest design collaborator — I\'ve seen her work firsthand and vouch for her wholeheartedly.',
    },
  })

  await prisma.brokeredOffering.upsert({
    where: { brokerId_offeringId: { brokerId: marcus.id, offeringId: o1.id } },
    update: {},
    create: {
      brokerId: marcus.id,
      offeringId: o1.id,
      note: 'Sarah has invested in 4 of my former colleagues. She\'s the real deal for Series A founders.',
    },
  })

  await prisma.brokeredOffering.upsert({
    where: { brokerId_offeringId: { brokerId: alex.id, offeringId: o6.id } },
    update: {},
    create: {
      brokerId: alex.id,
      offeringId: o6.id,
      note: 'Jordan\'s Salesforce network is unlike anything I\'ve seen. If you need enterprise sales channels, this is the person.',
    },
  })

  console.log('Created brokered offerings')

  // Sample requests
  const req1 = await prisma.request.upsert({
    where: { id: 'req-raj-marcus' },
    update: {},
    create: {
      id: 'req-raj-marcus',
      offeringId: o3.id,
      requesterId: raj.id,
      targetUserId: marcus.id,
      message: 'Hi Marcus! We briefly met at the SF Systems Meetup last year. I\'m a senior distributed systems engineer with 8 years at FAANG (currently at Amazon, previously Google). I\'m looking for a staff IC role — would love a referral into Stripe\'s infra team if you think I\'d be a good fit.',
      type: 'DIRECT',
      status: 'PENDING',
    },
  })

  const req2 = await prisma.request.create({
    data: {
      offeringId: o4.id,
      requesterId: priya.id,
      targetUserId: marcus.id,
      message: 'Hey Marcus! I\'m building a payments-adjacent product for SMB HR software and would love to explore how we could integrate with Stripe or potentially partner. Would be great to get an intro to the right people on your partnerships team.',
      type: 'DIRECT',
      status: 'ACCEPTED',
    },
  }).catch(() => null)

  // Nina wants Sarah's VC intro but is not connected to Sarah — she's connected to Alex (Jordan → Alex → Sarah)
  const req3 = await prisma.request.upsert({
    where: { id: 'req-nina-sarah' },
    update: {},
    create: {
      id: 'req-nina-sarah',
      offeringId: o1.id,
      requesterId: nina.id,
      targetUserId: sarah.id,
      message: 'Hi Sarah, I\'m the founder of ClearPay — we\'re building next-gen B2B payments infrastructure. $2M ARR, growing 25% MoM, raising our $8M Series A. I\'d love to share our deck with Sequoia if there\'s interest.',
      type: 'INTRO',
      status: 'PENDING',
    },
  })

  await prisma.introductionRequest.upsert({
    where: { requestId: 'req-nina-sarah' },
    update: {},
    create: {
      requestId: req3.id,
      brokerId: alex.id,
      status: 'PENDING_BROKER',
    },
  })

  console.log('Created requests')

  // Notifications
  await prisma.notification.createMany({
    data: [
      {
        userId: marcus.id,
        type: 'OFFERING_REQUEST',
        title: 'New request for your offering',
        body: 'Raj Patel requested: "Senior/Staff engineer referral at Stripe"',
        linkUrl: '/requests',
        read: false,
      },
      {
        userId: alex.id,
        type: 'INTRO_REQUEST_TO_BROKER',
        title: 'Introduction request',
        body: 'Nina Volkov is asking you to intro them to Sarah Chen\'s offering: "Series A VC intro (Sequoia)"',
        linkUrl: '/requests',
        read: false,
      },
      {
        userId: marcus.id,
        type: 'REQUEST_ACCEPTED',
        title: 'Request accepted!',
        body: 'Priya Nair accepted your request for "Intro to Stripe\'s fintech partner team"',
        linkUrl: '/requests',
        read: true,
      },
      {
        userId: priya.id,
        type: 'CONNECTION_ACCEPTED',
        title: 'Connection accepted',
        body: 'Marcus Webb accepted your connection request',
        linkUrl: `/profile/${marcus.id}`,
        read: true,
      },
    ],
  })

  console.log('Created notifications')
  console.log('\n✓ Seed complete!')
  console.log('\nDemo accounts (password: password123):')
  console.log('  sarah@example.com  — Partner @ Sequoia')
  console.log('  marcus@example.com — Head of Eng @ Stripe')
  console.log('  priya@example.com  — Founder, ex-Google PM')
  console.log('  alex@example.com   — Angel investor + connector')
  console.log('  nina@example.com   — Fintech founder (Series A)')
  console.log('  (+ 5 more users)')
}

main()
  .catch((e) => { console.error(e); process.exit(1) })
  .finally(() => prisma.$disconnect())
