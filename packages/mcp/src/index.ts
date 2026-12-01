#!/usr/bin/env node

import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { InstanceClient } from "./client.js";

const server = new McpServer({
  name: "instance-mcp",
  version: "0.1.0",
});

const client = new InstanceClient();

// 1. Workspace Info
const workspaceInfoHandler = async () => {
  try {
    const data = await client.getWorkspaceInfo();
    return {
      content: [{ type: "text" as const, text: JSON.stringify(data, null, 2) }],
    };
  } catch (err: any) {
    return {
      isError: true,
      content: [{ type: "text" as const, text: err.message || "Failed to fetch workspace info" }],
    };
  }
};

server.tool(
  "instance_workspace_info",
  "Inspect the Instance workspace details, connected Instagram accounts, handle, and metadata.",
  {},
  workspaceInfoHandler
);

server.tool(
  "instance_get_workspace_info",
  "Inspect the Instance workspace details, connected Instagram accounts, handle, and metadata.",
  {},
  workspaceInfoHandler
);

// 2. List Contacts / Leads
server.tool(
  "instance_list_contacts",
  "List and search leads / contacts with optional filters for status, score, or search query.",
  {
    page: z.number().optional().describe("Page number (default: 1)"),
    limit: z.number().optional().describe("Number of contacts to return (default: 25, max: 100)"),
    search: z.string().optional().describe("Search term matching username, name, or email"),
    status: z.string().optional().describe("Pipeline stage / deal status filter"),
    tag: z.string().optional().describe("Filter by specific tag"),
    qualified: z.string().optional().describe("Filter by qualification status ('true' or 'false')"),
    minScore: z.number().optional().describe("Minimum AI qualification score (0-100)"),
    maxScore: z.number().optional().describe("Maximum AI qualification score (0-100)"),
    createdAfter: z.string().optional().describe("ISO date/time filter for new leads created after this timestamp"),
    updatedAfter: z.string().optional().describe("ISO date/time filter for leads updated after this timestamp"),
    sortBy: z.enum(["newest", "oldest", "score_desc", "updated"]).optional().describe("Sort order (default: newest)"),
  },
  async (args) => {
    try {
      const data = await client.listContacts(args);
      return {
        content: [{ type: "text", text: JSON.stringify(data, null, 2) }],
      };
    } catch (err: any) {
      return {
        isError: true,
        content: [{ type: "text", text: err.message || "Failed to list contacts" }],
      };
    }
  }
);

// 3. Find Single Contact
server.tool(
  "instance_find_contact",
  "Find a specific lead by their Instagram username (@username), email, or phone number.",
  {
    username: z.string().optional().describe("Instagram username (with or without @)"),
    email: z.string().optional().describe("Contact email address"),
    phone: z.string().optional().describe("Contact phone number"),
  },
  async (args) => {
    try {
      const data = await client.findContact(args);
      return {
        content: [{ type: "text", text: JSON.stringify(data, null, 2) }],
      };
    } catch (err: any) {
      return {
        isError: true,
        content: [{ type: "text", text: err.message || "Failed to find contact" }],
      };
    }
  }
);

// 4. Create Unified Contact
server.tool(
  "instance_create_contact",
  "Create or sync a unified contact record in the CRM.",
  {
    username: z.string().optional().describe("Instagram handle"),
    name: z.string().optional().describe("Full name of the contact"),
    email: z.string().optional().describe("Email address"),
    phone: z.string().optional().describe("Phone number"),
    status: z.string().optional().describe("Initial pipeline status (e.g. New, Qualified)"),
    tags: z.array(z.string()).optional().describe("List of initial tags"),
  },
  async (args) => {
    try {
      const data = await client.createContact(args);
      return {
        content: [{ type: "text", text: JSON.stringify(data, null, 2) }],
      };
    } catch (err: any) {
      return {
        isError: true,
        content: [{ type: "text", text: err.message || "Failed to create contact" }],
      };
    }
  }
);

// 5. Update Contact Status
server.tool(
  "instance_update_contact_status",
  "Update the deal pipeline stage or status for an existing lead.",
  {
    contactId: z.string().describe("Contact ID"),
    status: z.string().describe("New pipeline stage (e.g. Qualified, In Negotiation, Closed Won)"),
  },
  async ({ contactId, status }) => {
    try {
      const data = await client.updateStatus(contactId, status);
      return {
        content: [{ type: "text", text: JSON.stringify(data, null, 2) }],
      };
    } catch (err: any) {
      return {
        isError: true,
        content: [{ type: "text", text: err.message || "Failed to update contact status" }],
      };
    }
  }
);

// 6. Add Tags to Contact
server.tool(
  "instance_add_tags",
  "Add tags to an existing lead in the CRM.",
  {
    contactId: z.string().describe("Contact ID"),
    tags: z.array(z.string()).describe("Tags to add (e.g. ['VIP', 'Hot Lead'])"),
  },
  async ({ contactId, tags }) => {
    try {
      const data = await client.addTags(contactId, tags);
      return {
        content: [{ type: "text", text: JSON.stringify(data, null, 2) }],
      };
    } catch (err: any) {
      return {
        isError: true,
        content: [{ type: "text", text: err.message || "Failed to add tags" }],
      };
    }
  }
);

// 7. Trigger Automation Flow
server.tool(
  "instance_trigger_automation",
  "Trigger an automated Instagram sales funnel or flow for a contact.",
  {
    automationId: z.string().describe("Automation Flow ID to trigger"),
    contactId: z.string().optional().describe("Target contact ID"),
    username: z.string().optional().describe("Target Instagram username (alternative to contactId)"),
    variables: z.record(z.any()).optional().describe("Optional dynamic variables to inject into flow"),
  },
  async ({ automationId, contactId, username, variables }) => {
    try {
      const data = await client.triggerAutomation(automationId, { contactId, username, variables });
      return {
        content: [{ type: "text", text: JSON.stringify(data, null, 2) }],
      };
    } catch (err: any) {
      return {
        isError: true,
        content: [{ type: "text", text: err.message || "Failed to trigger automation" }],
      };
    }
  }
);

// 8. Send Direct Message (Meta 24h Window)
server.tool(
  "instance_send_message",
  "Send a direct message to a contact on Instagram (enforces Meta 24-hour customer window).",
  {
    contactId: z.string().describe("Target contact ID"),
    text: z.string().describe("Message text content to send"),
    mediaUrl: z.string().optional().describe("Optional image or media URL attachment"),
  },
  async ({ contactId, text, mediaUrl }) => {
    try {
      const data = await client.sendMessage(contactId, text, mediaUrl);
      return {
        content: [{ type: "text" as const, text: JSON.stringify(data, null, 2) }],
      };
    } catch (err: any) {
      return {
        isError: true,
        content: [{ type: "text" as const, text: err.message || "Failed to send message" }],
      };
    }
  }
);

// 9. List Scheduled Posts
server.tool(
  "instance_list_scheduled_posts",
  "List upcoming and past scheduled posts on Instagram with optional date and status filters.",
  {
    startDate: z.string().optional().describe("Optional start ISO date filter"),
    endDate: z.string().optional().describe("Optional end ISO date filter"),
    status: z.enum(["SCHEDULED", "PUBLISHED", "FAILED", "ALL"]).optional().describe("Filter by post status"),
  },
  async (args) => {
    try {
      const data = await client.listScheduledPosts(args);
      return {
        content: [{ type: "text" as const, text: JSON.stringify(data, null, 2) }],
      };
    } catch (err: any) {
      return {
        isError: true,
        content: [{ type: "text" as const, text: err.message || "Failed to list scheduled posts" }],
      };
    }
  }
);

// 10. Schedule Post
server.tool(
  "instance_schedule_post",
  "Schedule an Instagram post (image, reel, carousel, or story) with caption and publication time.",
  {
    mediaUrls: z.array(z.string()).describe("Array of public media URLs to publish"),
    caption: z.string().describe("Post caption including hashtags"),
    scheduledAt: z.string().describe("ISO-8601 publication date/time string (must be in future)"),
    mediaType: z.enum(["IMAGE", "REEL", "CAROUSEL", "STORY"]).optional().describe("Post type (default: IMAGE)"),
  },
  async ({ mediaUrls, caption, scheduledAt, mediaType }) => {
    try {
      const data = await client.schedulePost({ mediaUrls, caption, scheduledAt, mediaType });
      return {
        content: [{ type: "text" as const, text: JSON.stringify(data, null, 2) }],
      };
    } catch (err: any) {
      return {
        isError: true,
        content: [{ type: "text" as const, text: err.message || "Failed to schedule post" }],
      };
    }
  }
);

// 11. Cancel Scheduled Post
server.tool(
  "instance_cancel_scheduled_post",
  "Cancel or delete an upcoming scheduled post before it is published.",
  {
    postId: z.string().describe("ID of the scheduled post to cancel"),
  },
  async ({ postId }) => {
    try {
      const data = await client.cancelScheduledPost(postId);
      return {
        content: [{ type: "text" as const, text: JSON.stringify(data, null, 2) }],
      };
    } catch (err: any) {
      return {
        isError: true,
        content: [{ type: "text" as const, text: err.message || "Failed to cancel scheduled post" }],
      };
    }
  }
);

// 12. Get Audience Lists
server.tool(
  "instance_get_audience_lists",
  "Get all audience lists and segmentation groups in the workspace with contact counts.",
  {},
  async () => {
    try {
      const data = await client.getAudienceLists();
      return {
        content: [{ type: "text" as const, text: JSON.stringify(data, null, 2) }],
      };
    } catch (err: any) {
      return {
        isError: true,
        content: [{ type: "text" as const, text: err.message || "Failed to fetch audience lists" }],
      };
    }
  }
);

// 13. Create Audience List
server.tool(
  "instance_create_audience_list",
  "Create a new audience segmentation list (e.g. 'VIP Buyers', 'Black Friday Leads').",
  {
    name: z.string().describe("Name of the audience list"),
    description: z.string().optional().describe("Optional description"),
    color: z.string().optional().describe("Optional hex color or tag color"),
  },
  async (args) => {
    try {
      const data = await client.createAudienceList(args);
      return {
        content: [{ type: "text" as const, text: JSON.stringify(data, null, 2) }],
      };
    } catch (err: any) {
      return {
        isError: true,
        content: [{ type: "text" as const, text: err.message || "Failed to create audience list" }],
      };
    }
  }
);

// 14. Query Audience Contacts
server.tool(
  "instance_query_audience_contacts",
  "Query contacts in an audience list with deep channel (email/phone), score, and search filters.",
  {
    listId: z.string().describe("Target audience list ID"),
    channelFilter: z.enum(["all", "email", "phone", "both"]).optional().describe("Filter by available contact channel"),
    search: z.string().optional().describe("Search term for contact name, email, or username"),
    minScore: z.number().optional().describe("Minimum AI qualification score (0-100)"),
    maxScore: z.number().optional().describe("Maximum AI qualification score (0-100)"),
    page: z.number().optional().describe("Page number (default: 1)"),
    limit: z.number().optional().describe("Page size (default: 25, max: 100)"),
  },
  async ({ listId, ...params }) => {
    try {
      const data = await client.queryAudienceContacts(listId, params);
      return {
        content: [{ type: "text" as const, text: JSON.stringify(data, null, 2) }],
      };
    } catch (err: any) {
      return {
        isError: true,
        content: [{ type: "text" as const, text: err.message || "Failed to query audience contacts" }],
      };
    }
  }
);

// 15. Assign to Audience List
server.tool(
  "instance_assign_to_audience_list",
  "Assign one or more contact IDs into an audience list.",
  {
    listId: z.string().describe("Target audience list ID"),
    contactIds: z.array(z.string()).describe("Array of contact IDs to assign"),
  },
  async ({ listId, contactIds }) => {
    try {
      const data = await client.assignToAudienceList(listId, contactIds);
      return {
        content: [{ type: "text" as const, text: JSON.stringify(data, null, 2) }],
      };
    } catch (err: any) {
      return {
        isError: true,
        content: [{ type: "text" as const, text: err.message || "Failed to assign to audience list" }],
      };
    }
  }
);

// 16. List Team Members
server.tool(
  "instance_list_team_members",
  "List assignable teammates (OWNER, ADMIN, MAINTAINER) in the Instance workspace.",
  {},
  async () => {
    try {
      const data = await client.listTeamMembers();
      return {
        content: [{ type: "text" as const, text: JSON.stringify(data, null, 2) }],
      };
    } catch (err: any) {
      return {
        isError: true,
        content: [{ type: "text" as const, text: err.message || "Failed to list team members" }],
      };
    }
  }
);

// 17. Assign Contact to Teammate
server.tool(
  "instance_assign_contact",
  "Assign or unassign a contact/lead to a specific teammate by user ID (pass null to unassign).",
  {
    contactId: z.string().describe("Contact profile ID"),
    assignedToUserId: z.string().nullable().optional().describe("Teammate user ID, or null to unassign"),
  },
  async ({ contactId, assignedToUserId }) => {
    try {
      const data = await client.assignContact(contactId, assignedToUserId);
      return {
        content: [{ type: "text" as const, text: JSON.stringify(data, null, 2) }],
      };
    } catch (err: any) {
      return {
        isError: true,
        content: [{ type: "text" as const, text: err.message || "Failed to assign contact" }],
      };
    }
  }
);

async function runTool<T>(fn: () => Promise<T>, fallbackMsg: string) {
  try {
    const data = await fn();
    return {
      content: [{ type: "text" as const, text: JSON.stringify(data, null, 2) }],
    };
  } catch (err: any) {
    return {
      isError: true,
      content: [{ type: "text" as const, text: err.message || fallbackMsg }],
    };
  }
}

// 16. Get Single Contact + Messages + Executions
server.tool(
  "instance_get_contact",
  "Get full details of a single lead by contact ID.",
  { contactId: z.string().describe("Contact ID") },
  ({ contactId }) => runTool(() => client.getContact(contactId), "Failed to get contact")
);

server.tool(
  "instance_update_contact",
  "Update a contact's name, email, phone, status, or tags.",
  {
    contactId: z.string().describe("Contact ID"),
    name: z.string().optional(),
    email: z.string().optional(),
    phone: z.string().optional(),
    status: z.string().optional(),
    tags: z.array(z.string()).optional(),
  },
  ({ contactId, ...data }) => runTool(() => client.updateContact(contactId, data), "Failed to update contact")
);

server.tool(
  "instance_remove_tag",
  "Remove a specific tag from a contact.",
  {
    contactId: z.string().describe("Contact ID"),
    tagName: z.string().describe("Tag name to remove"),
  },
  ({ contactId, tagName }) => runTool(() => client.removeTag(contactId, tagName), "Failed to remove tag")
);

server.tool(
  "instance_get_contact_messages",
  "Read the Instagram DM message history for a specific contact.",
  {
    contactId: z.string().describe("Contact ID"),
    limit: z.number().optional().describe("Max messages to return (default: 50, max: 100)"),
  },
  ({ contactId, limit }) => runTool(() => client.getContactMessages(contactId, limit), "Failed to fetch contact messages")
);

server.tool(
  "instance_get_contact_executions",
  "See which automation flows were triggered for a specific contact and their status.",
  {
    contactId: z.string().describe("Contact ID"),
    limit: z.number().optional().describe("Max executions to return (default: 25)"),
  },
  ({ contactId, limit }) => runTool(() => client.getContactExecutions(contactId, limit), "Failed to fetch contact executions")
);

// Workspace Tags, Pipelines, Automations
server.tool(
  "instance_get_tags",
  "List all custom lead tags configured in the workspace.",
  {},
  () => runTool(() => client.getTags(), "Failed to list tags")
);

server.tool(
  "instance_create_tag",
  "Create a new lead tag in the workspace.",
  { name: z.string().describe("Tag name") },
  ({ name }) => runTool(() => client.createTag(name), "Failed to create tag")
);

server.tool(
  "instance_delete_tag",
  "Delete a lead tag from the workspace.",
  { name: z.string().describe("Tag name to delete") },
  ({ name }) => runTool(() => client.deleteTag(name), "Failed to delete tag")
);

server.tool(
  "instance_get_pipelines",
  "List all custom pipeline stages and tags configured in the workspace.",
  {},
  () => runTool(() => client.getPipelines(), "Failed to list pipelines")
);

server.tool(
  "instance_get_automations",
  "List all Instagram automation flows in the workspace with their IDs and active status.",
  {},
  () => runTool(() => client.getAutomations(), "Failed to list automations")
);

server.tool(
  "instance_get_automation_executions",
  "List recent execution runs for a specific automation flow.",
  {
    automationId: z.string().describe("Automation ID"),
    limit: z.number().optional().describe("Max executions to return (default: 25)"),
  },
  ({ automationId, limit }) => runTool(() => client.getAutomationExecutions(automationId, limit), "Failed to fetch automation executions")
);

server.tool(
  "instance_update_automation",
  "Pause, resume, or rename an automation flow.",
  {
    automationId: z.string().describe("Automation ID"),
    isActive: z.boolean().optional().describe("Turn automation on or off"),
    name: z.string().optional().describe("New automation name"),
  },
  ({ automationId, ...data }) => runTool(() => client.updateAutomation(automationId, data), "Failed to update automation")
);

server.tool(
  "instance_delete_audience_list",
  "Delete an audience list by ID.",
  { listId: z.string().describe("Audience list ID") },
  ({ listId }) => runTool(() => client.deleteAudienceList(listId), "Failed to delete audience list")
);

// Conversations & Sales Chat
server.tool(
  "instance_list_conversations",
  "List Instagram DM conversations with AI status, funnel stage, and last message.",
  {
    page: z.number().optional(),
    limit: z.number().optional(),
    aiActive: z.enum(["true", "false"]).optional(),
    stage: z.string().optional(),
    archived: z.enum(["true", "false"]).optional(),
  },
  (args) => runTool(() => client.listConversations(args), "Failed to list conversations")
);

server.tool(
  "instance_get_conversation_messages",
  "Read DM messages inside a conversation by conversation ID.",
  {
    conversationId: z.string().describe("Conversation ID"),
    limit: z.number().optional(),
  },
  ({ conversationId, limit }) => runTool(() => client.getConversationMessages(conversationId, limit), "Failed to get conversation messages")
);

server.tool(
  "instance_toggle_conversation_ai",
  "Turn the AI Sales Agent ON or OFF for a specific conversation (human takeover).",
  {
    conversationId: z.string().describe("Conversation ID"),
    isAiActive: z.boolean().describe("true to enable AI, false to pause AI"),
  },
  ({ conversationId, isAiActive }) => runTool(() => client.toggleConversationAi(conversationId, isAiActive), "Failed to toggle AI")
);

server.tool(
  "instance_add_conversation_note",
  "Add an internal team whisper note to a conversation.",
  {
    conversationId: z.string().describe("Conversation ID"),
    note: z.string().describe("Internal note text"),
  },
  ({ conversationId, note }) => runTool(() => client.addConversationNote(conversationId, note), "Failed to add note")
);

server.tool(
  "instance_close_deal",
  "Mark a conversation's deal as closed/won.",
  {
    conversationId: z.string().describe("Conversation ID"),
    dealValue: z.number().optional().describe("Deal value"),
    notes: z.string().optional().describe("Closing notes"),
  },
  ({ conversationId, ...data }) => runTool(() => client.closeDeal(conversationId, data), "Failed to close deal")
);

// Bio Links
server.tool(
  "instance_get_bio_page",
  "Get your Bio Link page settings, links, products, and FAQs.",
  {},
  () => runTool(() => client.getBioPage(), "Failed to get bio page")
);

server.tool(
  "instance_update_bio_page",
  "Update your Bio Link page display name, bio text, location, or publish state.",
  {
    displayName: z.string().optional(),
    bio: z.string().optional(),
    location: z.string().optional(),
    isPublished: z.boolean().optional(),
  },
  (args) => runTool(() => client.updateBioPage(args), "Failed to update bio page")
);

server.tool(
  "instance_add_bio_link",
  "Add a new clickable link button to your Bio Link page.",
  {
    title: z.string().describe("Button title"),
    url: z.string().describe("Destination URL"),
    subtitle: z.string().optional(),
    isActive: z.boolean().optional(),
  },
  (args) => runTool(() => client.addBioLink(args), "Failed to add bio link")
);

server.tool(
  "instance_list_bio_links",
  "List all clickable links on your Bio Link page.",
  {},
  () => runTool(() => client.listBioLinks(), "Failed to list bio links")
);

server.tool(
  "instance_list_bio_products",
  "List all products on your Bio Link page.",
  {},
  () => runTool(() => client.listBioProducts(), "Failed to list bio products")
);

server.tool(
  "instance_delete_bio_link",
  "Remove a link from your Bio Link page.",
  { linkId: z.string().describe("Bio link ID") },
  ({ linkId }) => runTool(() => client.deleteBioLink(linkId), "Failed to delete bio link")
);

server.tool(
  "instance_list_bio_leads",
  "List leads captured through your Bio Link page form.",
  {},
  () => runTool(() => client.listBioLeads(), "Failed to list bio leads")
);

server.tool(
  "instance_get_bio_analytics",
  "Get Bio Link page views, clicks, and lead conversion counts.",
  { days: z.number().optional().describe("Number of days (default: 30)") },
  ({ days }) => runTool(() => client.getBioAnalytics(days), "Failed to get bio analytics")
);

// Analytics
server.tool(
  "instance_get_analytics_overview",
  "Get workspace overview analytics (leads, DMs, conversions) for the last N days.",
  { days: z.number().optional().describe("Number of days (default: 30)") },
  ({ days }) => runTool(() => client.getAnalyticsOverview(days), "Failed to get analytics overview")
);

server.tool(
  "instance_get_analytics_funnel",
  "Get sales funnel stage counts for the last N days.",
  { days: z.number().optional().describe("Number of days (default: 30)") },
  ({ days }) => runTool(() => client.getAnalyticsFunnel(days), "Failed to get analytics funnel")
);

// Instagram Content & Icebreakers
server.tool(
  "instance_get_instagram_media",
  "List recent Instagram posts and Reels on the connected account.",
  { accountId: z.string().optional() },
  ({ accountId }) => runTool(() => client.getInstagramMedia(accountId), "Failed to get Instagram media")
);

server.tool(
  "instance_get_story_mentions",
  "List people who mentioned your Instagram account in their Story.",
  {
    accountId: z.string().optional(),
    status: z.string().optional(),
  },
  ({ accountId, status }) => runTool(() => client.getStoryMentions(accountId, status), "Failed to get story mentions")
);

server.tool(
  "instance_get_icebreakers",
  "Get the current Instagram DM icebreaker buttons.",
  { accountId: z.string().optional() },
  ({ accountId }) => runTool(() => client.getIcebreakers(accountId), "Failed to get icebreakers")
);

server.tool(
  "instance_update_icebreakers",
  "Update Instagram DM icebreaker buttons.",
  {
    accountId: z.string().optional(),
    icebreakers: z.array(z.object({ question: z.string(), payload: z.string() })),
  },
  (args) => runTool(() => client.updateIcebreakers(args), "Failed to update icebreakers")
);

// Webhooks
server.tool(
  "instance_list_webhooks",
  "List all registered webhook endpoints in the workspace.",
  {},
  () => runTool(() => client.listWebhooks(), "Failed to list webhooks")
);

server.tool(
  "instance_create_webhook",
  "Register a new webhook URL to receive real-time events.",
  {
    url: z.string().describe("Destination HTTPS/HTTP webhook URL"),
    description: z.string().optional(),
    events: z.array(z.string()).optional().describe("Event names to subscribe to"),
  },
  (args) => runTool(() => client.createWebhook(args), "Failed to create webhook")
);

server.tool(
  "instance_test_webhook",
  "Send a test ping to a registered webhook endpoint.",
  { webhookId: z.string().describe("Webhook endpoint ID") },
  ({ webhookId }) => runTool(() => client.testWebhook(webhookId), "Failed to test webhook")
);

server.tool(
  "instance_delete_webhook",
  "Delete a registered webhook endpoint.",
  { webhookId: z.string().describe("Webhook endpoint ID") },
  ({ webhookId }) => runTool(() => client.deleteWebhook(webhookId), "Failed to delete webhook")
);

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("[Instance MCP Server] Started successfully via stdio");
}

main().catch((err) => {
  console.error("[Instance MCP Server] Fatal error:", err);
  process.exit(1);
});
