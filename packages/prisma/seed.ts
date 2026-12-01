import * as path from "node:path";
import * as dotenv from "dotenv";

// Load root .env regardless of whether script is run from repo root or packages/prisma
dotenv.config({ path: path.resolve(__dirname, "../../.env") });
dotenv.config({ path: path.resolve(__dirname, "../../.env.local"), override: true });

import {
  AutomationNodeType,
  AutomationTriggerType,
  MessageDirection,
  prisma,
} from "./src";

const logger = console;

if (!process.env.DATABASE_URL) {
  logger.error("❌ DATABASE_URL environment variable is not set");
  process.exit(1);
}

const DEMO_USER_EMAIL = "demo@instance.so";
const DEMO_COMPANY_SLUG = "instance-demo";
const DEMO_IG_USER_ID = "demo_ig_account_001";

const PROFILE_IMAGES = [
  "https://i.pravatar.cc/150?img=1",
  "https://i.pravatar.cc/150?img=3",
  "https://i.pravatar.cc/150?img=5",
  "https://i.pravatar.cc/150?img=8",
  "https://i.pravatar.cc/150?img=9",
  "https://i.pravatar.cc/150?img=11",
  "https://i.pravatar.cc/150?img=12",
  "https://i.pravatar.cc/150?img=13",
];

type SeedMessage = { dir: "INBOUND" | "OUTBOUND"; text: string; minutesAgo: number };

type SeedLead = {
  username: string;
  fullName: string;
  biography: string;
  website?: string;
  profileImgIdx: number;
  followersCount: number;
  isBusinessAccount?: boolean;
  isVerified?: boolean;
  qualificationScore: number;
  isQualified: boolean;
  firstInteractionType: "DM" | "COMMENT" | "STORY_MENTION";
  summary: string;
  funnelStage: "INITIAL_CONTACT" | "INTEREST_QUALIFICATION" | "DEMO_SCHEDULED";
  email?: string;
  messages: SeedMessage[];
};

const LEADS_DATA: SeedLead[] = [
  {
    username: "alex_founder",
    fullName: "Alex Chen",
    biography: "SaaS founder • $5k MRR -> building to $50k • Growth & retention",
    website: "https://alexchen.io",
    profileImgIdx: 0,
    followersCount: 4200,
    isBusinessAccount: true,
    qualificationScore: 88,
    isQualified: true,
    firstInteractionType: "DM",
    summary: "High intent. Running SaaS at $5k MRR, focused on churn. Budget confirmed.",
    funnelStage: "INTEREST_QUALIFICATION",
    email: "alex@alexchen.io",
    messages: [
      { dir: "INBOUND", text: "Hi! Saw your reel about SaaS pricing models. Really helpful.", minutesAgo: 1560 },
      { dir: "OUTBOUND", text: "Hey Alex! Glad it resonated. Are you running a SaaS yourself?", minutesAgo: 1500 },
      { dir: "INBOUND", text: "Yes, we're at ~$5k MRR. Biggest challenge right now is onboarding.", minutesAgo: 1320 },
      { dir: "OUTBOUND", text: "Here's a quick overview: https://tryinstance.vercel.app/demo — want to book 15 mins?", minutesAgo: 660 },
      { dir: "INBOUND", text: "That sounds great. How do I book?", minutesAgo: 300 },
      { dir: "OUTBOUND", text: "Book here: calendly.com/sumama/15min", minutesAgo: 240 },
    ],
  },
  {
    username: "emma_coach",
    fullName: "Emma Rodriguez",
    biography: "Business Coach | Helping coaches scale to 6 figures",
    website: "https://emmarodriguez.com",
    profileImgIdx: 3,
    followersCount: 15800,
    isBusinessAccount: true,
    qualificationScore: 92,
    isQualified: true,
    firstInteractionType: "DM",
    summary: "Strong fit. Coach with 15k+ followers getting 50+ DMs/day. Demo booked.",
    funnelStage: "DEMO_SCHEDULED",
    email: "emma@emmarodriguez.com",
    messages: [
      { dir: "INBOUND", text: "I get 50+ DMs a day and can't keep up. Losing leads.", minutesAgo: 2700 },
      { dir: "OUTBOUND", text: "Instance solves that—AI replies, qualifies leads, and books calls via official API.", minutesAgo: 2640 },
      { dir: "INBOUND", text: "Perfect. When can I get on a call? Thursday 2pm works.", minutesAgo: 900 },
      { dir: "OUTBOUND", text: "Booked! Talk Thursday.", minutesAgo: 840 },
    ],
  },
  {
    username: "james_saas",
    fullName: "James Park",
    biography: "Founder @ TaskFlow | Remote work tools",
    website: "https://taskflow.io",
    profileImgIdx: 4,
    followersCount: 8900,
    isBusinessAccount: true,
    isVerified: true,
    qualificationScore: 78,
    isQualified: true,
    firstInteractionType: "COMMENT",
    summary: "Qualified. SaaS founder at $12k MRR, drowning in inbound IG DMs.",
    funnelStage: "INTEREST_QUALIFICATION",
    email: "james@taskflow.io",
    messages: [
      { dir: "INBOUND", text: "Commented DEMO on your reel. Replying to DMs manually is killing me.", minutesAgo: 1680 },
      { dir: "OUTBOUND", text: "Instance automates that end-to-end. Check it out: https://tryinstance.vercel.app", minutesAgo: 1620 },
      { dir: "INBOUND", text: "Let me take a look. Can we chat tomorrow?", minutesAgo: 600 },
      { dir: "OUTBOUND", text: "For sure! Book here when ready: calendly.com/sumama/15min", minutesAgo: 540 },
    ],
  },
  {
    username: "lisa_creates",
    fullName: "Lisa Wang",
    biography: "Course creator | Teaching creators to monetize",
    website: "https://lisawang.co",
    profileImgIdx: 5,
    followersCount: 42500,
    isBusinessAccount: true,
    qualificationScore: 95,
    isQualified: true,
    firstInteractionType: "DM",
    summary: "Very high intent. 500+ DMs/week selling a $2k course. Enterprise call booked.",
    funnelStage: "DEMO_SCHEDULED",
    email: "lisa@lisawang.co",
    messages: [
      { dir: "INBOUND", text: "I need to automate my DMs. Getting 500+ a week for my $2k course.", minutesAgo: 3600 },
      { dir: "OUTBOUND", text: "AI qualifies based on your criteria and books discovery calls. Book: calendly.com/sumama/30min", minutesAgo: 2880 },
      { dir: "INBOUND", text: "Booked for Friday. Thanks!", minutesAgo: 2700 },
    ],
  },
  {
    username: "ryan_agency",
    fullName: "Ryan Foster",
    biography: "Agency owner | 15 person team | We grow DTC brands",
    website: "https://fosteragency.com",
    profileImgIdx: 6,
    followersCount: 11200,
    isBusinessAccount: true,
    qualificationScore: 85,
    isQualified: true,
    firstInteractionType: "STORY_MENTION",
    summary: "Strong fit. Agency managing 8 DTC brands. Interested in agency pricing.",
    funnelStage: "DEMO_SCHEDULED",
    email: "ryan@fosteragency.com",
    messages: [
      { dir: "INBOUND", text: "We manage 8 DTC brands all drowning in DMs. Do you have agency pricing?", minutesAgo: 1800 },
      { dir: "OUTBOUND", text: "Yes—multi-account dashboard with agency tiers. Book: calendly.com/sumama/30min", minutesAgo: 1680 },
      { dir: "INBOUND", text: "Booked for Tuesday. Thanks!", minutesAgo: 1500 },
    ],
  },
  {
    username: "david_marketing",
    fullName: "David Kim",
    biography: "Performance marketer | Meta ads",
    profileImgIdx: 7,
    followersCount: 7200,
    qualificationScore: 65,
    isQualified: true,
    firstInteractionType: "COMMENT",
    summary: "Moderate fit. Marketer interested in testing with one ecom client.",
    funnelStage: "INTEREST_QUALIFICATION",
    email: "david@davidkim.io",
    messages: [
      { dir: "INBOUND", text: "Does this handle DMs coming from Instagram ads?", minutesAgo: 1200 },
      { dir: "OUTBOUND", text: "Yes! When someone DMs from an ad, AI responds and qualifies automatically.", minutesAgo: 1140 },
      { dir: "INBOUND", text: "Is there a trial?", minutesAgo: 300 },
      { dir: "OUTBOUND", text: "14-day free trial here: https://tryinstance.vercel.app/signup", minutesAgo: 240 },
    ],
  },
  {
    username: "sarah_design",
    fullName: "Sarah Jenkins",
    biography: "UI/UX Designer • Freelance",
    profileImgIdx: 1,
    followersCount: 3200,
    qualificationScore: 45,
    isQualified: false,
    firstInteractionType: "COMMENT",
    summary: "Low intent. Engaged with content but not target ICP.",
    funnelStage: "INITIAL_CONTACT",
    messages: [
      { dir: "INBOUND", text: "Love the content! Your reels are so clear.", minutesAgo: 120 },
      { dir: "OUTBOUND", text: "Thanks Sarah! Appreciate that.", minutesAgo: 115 },
    ],
  },
  {
    username: "olivia_startup",
    fullName: "Olivia Brown",
    biography: "Pre-seed founder | Building in public",
    profileImgIdx: 2,
    followersCount: 1200,
    qualificationScore: 52,
    isQualified: false,
    firstInteractionType: "DM",
    summary: "Early stage. Curious but no budget yet. Nurture for Q2.",
    funnelStage: "INITIAL_CONTACT",
    messages: [
      { dir: "INBOUND", text: "Still in beta with no budget yet, planning for Q2.", minutesAgo: 900 },
      { dir: "OUTBOUND", text: "Got it! Happy to help whenever you're ready.", minutesAgo: 840 },
    ],
  },
];

type SeedAutomationSpec = {
  folderName: string;
  folderColor: string;
  name: string;
  description: string;
  triggerType: AutomationTriggerType;
  triggerKeywords: string[];
  triggerMatchType: string | null;
  nodes: Array<{
    nodeId: string;
    type: AutomationNodeType;
    position: { x: number; y: number };
    config: Record<string, any>;
    nextNodeIds: string[];
  }>;
};

const AUTOMATIONS_SPEC: SeedAutomationSpec[] = [
  {
    folderName: "Comment-to-DM",
    folderColor: "#3b82f6",
    name: "Reel Keyword -> Reply + DM + AI Agent",
    description: "Reply to reel comments matching DEMO/GUIDE, send resource DM, and hand off to AI.",
    triggerType: AutomationTriggerType.COMMENT_REEL,
    triggerKeywords: ["DEMO", "GUIDE", "INFO"],
    triggerMatchType: "CONTAINS",
    nodes: [
      {
        nodeId: "trigger-1",
        type: AutomationNodeType.TRIGGER_COMMENT,
        position: { x: 100, y: 100 },
        config: { keywords: ["DEMO", "GUIDE", "INFO"], matchType: "CONTAINS" },
        nextNodeIds: ["reply-comment-1"],
      },
      {
        nodeId: "reply-comment-1",
        type: AutomationNodeType.ACTION_REPLY_COMMENT,
        position: { x: 100, y: 260 },
        config: {
          message: "Sent you a DM {name}! Check your requests.",
          messageVariations: [
            "Sent you a DM {name}! Check your requests.",
            "Just dropped the link in your DMs {name}!",
            "Check your inbox {name}, sent it over!",
          ],
          autoLikeComment: true,
          delayEnabled: true,
          delaySeconds: 4,
        },
        nextNodeIds: ["send-dm-1"],
      },
      {
        nodeId: "send-dm-1",
        type: AutomationNodeType.ACTION_SEND_DM,
        position: { x: 100, y: 420 },
        config: {
          message: "Hey {name}! Here is the demo you asked for. Let me know what you're building!",
          buttons: [{ type: "link", title: "Watch Demo", url: "https://tryinstance.vercel.app/demo" }],
        },
        nextNodeIds: ["ai-agent-1"],
      },
      {
        nodeId: "ai-agent-1",
        type: AutomationNodeType.ACTION_AI_AGENT,
        position: { x: 100, y: 580 },
        config: {
          systemPrompt: "Qualify the lead's monthly DM volume and offer a 15-min call if they are a fit.",
          welcomeMessage: "Happy to answer any questions about automating your Instagram DMs!",
          replyDelaySeconds: 4,
        },
        nextNodeIds: [],
      },
    ],
  },
  {
    folderName: "Lead Qualification",
    folderColor: "#6366f1",
    name: "DM Keyword -> Follower Gate + Profile Scoring",
    description: "Check follower status, score profile, and route qualified leads vs nurture.",
    triggerType: AutomationTriggerType.DM_KEYWORD,
    triggerKeywords: ["START", "AUDIT", "PRICING"],
    triggerMatchType: "FUZZY",
    nodes: [
      {
        nodeId: "trigger-1",
        type: AutomationNodeType.TRIGGER_DM,
        position: { x: 200, y: 80 },
        config: { keywords: ["START", "AUDIT", "PRICING"], matchType: "FUZZY" },
        nextNodeIds: ["cond-follower-1"],
      },
      {
        nodeId: "cond-follower-1",
        type: AutomationNodeType.ACTION_CONDITION,
        position: { x: 200, y: 240 },
        config: {
          condition: {
            fieldType: "follower",
            operator: "is_following",
            message: "Hey {name}! Please follow our page first so I can send your audit.",
          },
          conditionPaths: { true: "score-1", false: "dm-follow-1" },
        },
        nextNodeIds: ["score-1", "dm-follow-1"],
      },
      {
        nodeId: "dm-follow-1",
        type: AutomationNodeType.ACTION_SEND_DM,
        position: { x: 420, y: 400 },
        config: {
          message: "Hey {name}! Tap Follow on our profile and reply START to unlock the audit.",
        },
        nextNodeIds: [],
      },
      {
        nodeId: "score-1",
        type: AutomationNodeType.ACTION_PROFILE_SCORING,
        position: { x: 80, y: 400 },
        config: {
          threshold: 70,
          scoringPaths: { qualified: "dm-qualified-1", unqualified: "dm-nurture-1" },
        },
        nextNodeIds: ["dm-qualified-1", "dm-nurture-1"],
      },
      {
        nodeId: "dm-qualified-1",
        type: AutomationNodeType.ACTION_SEND_DM,
        position: { x: 20, y: 580 },
        config: {
          message: "Awesome {name}, looks like a great fit! Grab a 15-min slot here:",
          buttons: [{ type: "link", title: "Book Call", url: "https://calendly.com/sumama/15min" }],
        },
        nextNodeIds: [],
      },
      {
        nodeId: "dm-nurture-1",
        type: AutomationNodeType.ACTION_SEND_DM,
        position: { x: 220, y: 580 },
        config: {
          message: "Thanks {name}! Here is our free starter guide to help you get started.",
        },
        nextNodeIds: [],
      },
    ],
  },
  {
    folderName: "Lead Qualification",
    folderColor: "#6366f1",
    name: "DM Received -> Tag Lead + Welcome DM",
    description: "Tag incoming DM leads and send an introductory message.",
    triggerType: AutomationTriggerType.DM_RECEIVED,
    triggerKeywords: [],
    triggerMatchType: null,
    nodes: [
      {
        nodeId: "trigger-1",
        type: AutomationNodeType.TRIGGER_DM,
        position: { x: 100, y: 100 },
        config: {},
        nextNodeIds: ["set-var-1"],
      },
      {
        nodeId: "set-var-1",
        type: AutomationNodeType.ACTION_SET_VARIABLE,
        position: { x: 100, y: 260 },
        config: {
          variableName: "lead_source",
          variableValue: "inbound_dm",
        },
        nextNodeIds: ["send-dm-1"],
      },
      {
        nodeId: "send-dm-1",
        type: AutomationNodeType.ACTION_SEND_DM,
        position: { x: 100, y: 420 },
        config: {
          message: "Hey {name}! Thanks for reaching out—what are you working on?",
        },
        nextNodeIds: [],
      },
    ],
  },
  {
    folderName: "Story & Live",
    folderColor: "#10b981",
    name: "Story Mention Thank You",
    description: "Automatically thank users who mention your account in their Instagram Story.",
    triggerType: AutomationTriggerType.STORY_MENTION,
    triggerKeywords: [],
    triggerMatchType: null,
    nodes: [
      {
        nodeId: "trigger-1",
        type: AutomationNodeType.TRIGGER_STORY,
        position: { x: 100, y: 100 },
        config: {},
        nextNodeIds: ["send-dm-1"],
      },
      {
        nodeId: "send-dm-1",
        type: AutomationNodeType.ACTION_SEND_DM,
        position: { x: 100, y: 260 },
        config: {
          message: "Appreciate the shoutout {name}! Let me know if you ever need anything.",
        },
        nextNodeIds: [],
      },
    ],
  },
];

async function resolveTargetAccount() {
  const companyId = process.env.COMPANY_ID;
  const instagramUserId = process.env.INSTAGRAM_USER_ID;
  const instagramAccountDbId = process.env.INSTAGRAM_ACCOUNT_ID;
  const instagramUsername = process.env.INSTAGRAM_USERNAME;

  if (companyId) {
    const company = await prisma.company.findUnique({ where: { id: companyId } });
    if (!company) {
      throw new Error(`Company not found for COMPANY_ID=${companyId}`);
    }
    const instagramAccount = await prisma.instagramAccount.findFirst({
      where: {
        companyId: company.id,
        ...(instagramAccountDbId ? { id: instagramAccountDbId } : {}),
        ...(instagramUserId ? { instagramUserId } : {}),
        ...(instagramUsername ? { username: instagramUsername } : {}),
      },
    });
    if (!instagramAccount) {
      throw new Error(
        `InstagramAccount not found for companyId=${company.id} (INSTAGRAM_USER_ID=${instagramUserId || "n/a"}, INSTAGRAM_ACCOUNT_ID=${instagramAccountDbId || "n/a"}, INSTAGRAM_USERNAME=${instagramUsername || "n/a"})`
      );
    }
    return { company, instagramAccount };
  }

  // Fallback for fresh local/contributor databases: upsert a self-contained demo workspace
  const user = await prisma.user.upsert({
    where: { email: DEMO_USER_EMAIL },
    update: {},
    create: {
      email: DEMO_USER_EMAIL,
      name: "Demo Owner",
      role: "OWNER",
    },
  });

  const company = await prisma.company.upsert({
    where: { companyId: DEMO_COMPANY_SLUG },
    update: {},
    create: {
      name: "Instance Demo",
      companyId: DEMO_COMPANY_SLUG,
      ownerId: user.id,
      instagramHandle: "instance_demo",
      setupComplete: true,
    },
  });

  if (user.companyId !== company.id) {
    await prisma.user.update({ where: { id: user.id }, data: { companyId: company.id } });
  }

  const instagramAccount = await prisma.instagramAccount.upsert({
    where: { instagramUserId: DEMO_IG_USER_ID },
    update: { companyId: company.id },
    create: {
      companyId: company.id,
      instagramUserId: DEMO_IG_USER_ID,
      username: "instance_demo",
      accountType: "BUSINESS",
      followersCount: 12400,
      accessToken: "demo_access_token_not_for_production",
      isActive: true,
    },
  });

  return { company, instagramAccount };
}

async function seedAutomations(instagramAccountId: string) {
  const folderMap = new Map<string, string>();

  for (const spec of AUTOMATIONS_SPEC) {
    let folderId = folderMap.get(spec.folderName);
    if (!folderId) {
      const existingFolder = await prisma.automationFolder.findFirst({
        where: { instagramAccountId, name: spec.folderName },
      });
      const folder =
        existingFolder ??
        (await prisma.automationFolder.create({
          data: {
            instagramAccountId,
            name: spec.folderName,
            color: spec.folderColor,
          },
        }));
      folderId = folder.id;
      folderMap.set(spec.folderName, folderId);
    }

    const existingAuto = await prisma.automation.findFirst({
      where: { folderId, name: spec.name },
    });
    if (existingAuto) continue;

    const automation = await prisma.automation.create({
      data: {
        folderId,
        name: spec.name,
        description: spec.description,
        triggerType: spec.triggerType,
        triggerKeywords: spec.triggerKeywords,
        triggerMatchType: spec.triggerMatchType,
        isActive: false, // Safe default so demo automations don't fire unexpectedly on connected accounts
      },
    });

    await prisma.automationNode.createMany({
      data: spec.nodes.map((node) => ({
        automationId: automation.id,
        nodeId: node.nodeId,
        type: node.type,
        position: node.position,
        config: node.config,
        nextNodeIds: node.nextNodeIds,
      })),
    });
    logger.log(`   ✅ Created automation: ${spec.name}`);
  }
}

async function main() {
  logger.log("🌱 Starting seed...\n");

  const shouldClean = (process.env.SEED_CLEAN || "true").toLowerCase() === "true";
  const { company, instagramAccount } = await resolveTargetAccount();

  logger.log(`   ✅ Company: ${company.name} (${company.id})`);
  logger.log(`   ✅ IG Account: @${instagramAccount.username} (${instagramAccount.id})`);

  await prisma.instagramAccountHealth.upsert({
    where: { instagramAccountId: instagramAccount.id },
    update: {
      status: "HEALTHY",
      isPaused: false,
      pausedReason: null,
      consecutiveErrors: 0,
      lastErrorCode: null,
      lastErrorMessage: null,
      apiCallsThisHour: 83,
      apiCallsToday: 1450,
      messagesThisHour: 22,
      messagesToday: 410,
      lastApiCallAt: new Date(),
      hourlyResetAt: new Date(Date.now() + 25 * 60 * 1000),
      dailyResetAt: new Date(Date.now() + 6 * 60 * 60 * 1000),
    },
    create: {
      instagramAccountId: instagramAccount.id,
      status: "HEALTHY",
      isPaused: false,
      apiCallsThisHour: 83,
      apiCallsToday: 1450,
      messagesThisHour: 22,
      messagesToday: 410,
      lastApiCallAt: new Date(),
      hourlyResetAt: new Date(Date.now() + 25 * 60 * 1000),
      dailyResetAt: new Date(Date.now() + 6 * 60 * 60 * 1000),
    },
  });

  await seedAutomations(instagramAccount.id);

  if (shouldClean) {
    const demoUsernames = LEADS_DATA.map((l) => l.username);
    const oldProfiles = await prisma.instagramUserProfile.findMany({
      where: {
        instagramAccountId: instagramAccount.id,
        OR: [
          { instagramUserId: { in: demoUsernames } },
          { instagramUserId: { startsWith: "demo_lead_" } },
        ],
      },
      select: { instagramUserId: true },
    });

    if (oldProfiles.length > 0) {
      const ids = oldProfiles.map((p) => p.instagramUserId);
      const convos = await prisma.conversation.findMany({
        where: { instagramAccountId: instagramAccount.id, participantId: { in: ids } },
        select: { id: true },
      });
      const convoIds = convos.map((c) => c.id);
      if (convoIds.length > 0) {
        await prisma.pendingFollowUp.deleteMany({ where: { conversationId: { in: convoIds } } });
        await prisma.message.deleteMany({ where: { conversationId: { in: convoIds } } });
        await prisma.conversation.deleteMany({ where: { id: { in: convoIds } } });
      }
      await prisma.contactCapture.deleteMany({
        where: { instagramAccountId: instagramAccount.id, instagramUserId: { in: ids } },
      });
      await prisma.instagramUserProfile.deleteMany({
        where: { instagramAccountId: instagramAccount.id, instagramUserId: { in: ids } },
      });
      logger.log(`   🧹 Cleaned ${ids.length} previous demo leads`);
    }
  }

  logger.log("   💬 Seeding leads and conversations...");
  const now = Date.now();

  for (const lead of LEADS_DATA) {
    const profile = await prisma.instagramUserProfile.upsert({
      where: {
        instagramAccountId_instagramUserId: {
          instagramAccountId: instagramAccount.id,
          instagramUserId: lead.username,
        },
      },
      update: {},
      create: {
        instagramAccountId: instagramAccount.id,
        instagramUserId: lead.username,
        username: lead.username,
        fullName: lead.fullName,
        biography: lead.biography,
        website: lead.website ?? null,
        profilePictureUrl: PROFILE_IMAGES[lead.profileImgIdx] ?? PROFILE_IMAGES[0],
        followersCount: lead.followersCount,
        followingCount: Math.floor(lead.followersCount * 0.4),
        isBusinessAccount: lead.isBusinessAccount ?? false,
        isVerified: lead.isVerified ?? false,
        qualificationScore: lead.qualificationScore,
        qualificationSummary: lead.summary,
        isQualified: lead.isQualified,
        qualifiedAt: lead.isQualified ? new Date(now - 2 * 24 * 60 * 60 * 1000) : null,
        inSalesChat: lead.isQualified,
        salesChatActivatedAt: lead.isQualified ? new Date(now - 2 * 24 * 60 * 60 * 1000) : null,
        tags: lead.isQualified ? ["Qualified", "Sales Chat"] : ["Nurture"],
        firstInteractionType: lead.firstInteractionType,
        firstInteractionAt: new Date(now - 7 * 24 * 60 * 60 * 1000),
      },
    });

    if (lead.isQualified) {
      await prisma.qualificationScore.upsert({
        where: { instagramUserProfileId: profile.id },
        update: {},
        create: {
          instagramUserProfileId: profile.id,
          companyId: company.id,
          summary: lead.summary,
          isQualified: lead.isQualified,
          qualificationScore: lead.qualificationScore,
          factors: {
            followerCount: String(lead.followersCount),
            accountType: lead.isBusinessAccount ? "BUSINESS" : "PERSONAL",
            website: Boolean(lead.website),
          },
        },
      });
    }

    if (lead.email) {
      await prisma.contactCapture.upsert({
        where: {
          instagramAccountId_instagramUserId: {
            instagramAccountId: instagramAccount.id,
            instagramUserId: lead.username,
          },
        },
        update: {},
        create: {
          instagramAccountId: instagramAccount.id,
          instagramUserId: lead.username,
          username: lead.username,
          emails: [lead.email],
          phoneNumbers: [],
        },
      });
    }

    const lastMsg = lead.messages[lead.messages.length - 1];
    const conversation = await prisma.conversation.upsert({
      where: {
        instagramAccountId_participantId: {
          instagramAccountId: instagramAccount.id,
          participantId: profile.instagramUserId,
        },
      },
      update: {
        lastMessageAt: new Date(now - lastMsg.minutesAgo * 60 * 1000),
        currentFunnelStage: lead.funnelStage,
      },
      create: {
        instagramAccountId: instagramAccount.id,
        participantId: profile.instagramUserId,
        participantUsername: profile.username,
        lastMessageAt: new Date(now - lastMsg.minutesAgo * 60 * 1000),
        isAiActive: false, // Keep AI inactive on seeded demo conversations so cron/workers do not message fake leads
        currentFunnelStage: lead.funnelStage,
        funnelStageHistory: [
          { stage: "INITIAL_CONTACT", timestamp: new Date(now - 7 * 24 * 60 * 60 * 1000) },
          { stage: lead.funnelStage, timestamp: new Date(now) },
        ],
      },
    });

    await prisma.message.deleteMany({ where: { conversationId: conversation.id } });
    await prisma.message.createMany({
      data: lead.messages.map((msg) => ({
        conversationId: conversation.id,
        direction: msg.dir === "INBOUND" ? MessageDirection.INBOUND : MessageDirection.OUTBOUND,
        content: msg.text,
        sentAt: new Date(now - msg.minutesAgo * 60 * 1000),
        automationId: msg.dir === "OUTBOUND" ? "ai-sales-chat" : null,
        nodeId: msg.dir === "OUTBOUND" ? "ai-reply" : null,
      })),
    });

    logger.log(`   ✅ Lead: ${lead.username}`);
  }

  logger.log("\n✨ Seed completed!");
  logger.log(`👉 Dashboard: /dashboard/${company.id}`);
}

main()
  .catch((e) => {
    logger.error("❌ Seed failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
