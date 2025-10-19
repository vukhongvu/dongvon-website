import { eq, or, and, sql, desc } from "drizzle-orm";
import { conversations, messages, users } from "../drizzle/schema";
import type { InsertConversation, InsertMessage } from "../drizzle/schema";
import { getDb } from "./db";

// ============ Conversation Functions ============

export async function getOrCreateConversation(user1Id: string, user2Id: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  // Normalize order (always user1 < user2 alphabetically)
  const [userId1, userId2] = [user1Id, user2Id].sort();

  // Try to find existing conversation
  const existing = await db
    .select()
    .from(conversations)
    .where(
      and(
        eq(conversations.user1Id, userId1),
        eq(conversations.user2Id, userId2)
      )
    )
    .limit(1);

  if (existing.length > 0) {
    return existing[0];
  }

  // Create new conversation
  const newConv: InsertConversation = {
    user1Id: userId1,
    user2Id: userId2,
  };

  const result = await db.insert(conversations).values(newConv);
  const convId = Number(result[0].insertId);

  return await db
    .select()
    .from(conversations)
    .where(eq(conversations.id, convId))
    .limit(1)
    .then((rows) => rows[0]);
}

export async function getUserConversations(userId: string) {
  const db = await getDb();
  if (!db) return [];

  // Get all conversations where user is participant
  const convs = await db
    .select()
    .from(conversations)
    .where(
      or(
        eq(conversations.user1Id, userId),
        eq(conversations.user2Id, userId)
      )
    )
    .orderBy(desc(conversations.lastMessageAt));

  // For each conversation, get the other user's info and last message
  const result = await Promise.all(
    convs.map(async (conv) => {
      const otherUserId = conv.user1Id === userId ? conv.user2Id : conv.user1Id;
      
      // Get other user info
      const otherUser = await db
        .select()
        .from(users)
        .where(eq(users.id, otherUserId))
        .limit(1)
        .then((rows) => rows[0]);

      // Get last message
      const lastMessage = await db
        .select()
        .from(messages)
        .where(eq(messages.conversationId, conv.id))
        .orderBy(desc(messages.createdAt))
        .limit(1)
        .then((rows) => rows[0] || null);

      // Count unread messages
      const unreadCount = await db
        .select({ count: sql<number>`count(*)` })
        .from(messages)
        .where(
          and(
            eq(messages.conversationId, conv.id),
            eq(messages.read, false),
            sql`${messages.senderId} != ${userId}`
          )
        )
        .then((rows) => Number(rows[0]?.count || 0));

      return {
        ...conv,
        otherUser,
        lastMessage,
        unreadCount,
      };
    })
  );

  return result;
}

// ============ Message Functions ============

export async function sendMessage(conversationId: number, senderId: string, content: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const newMessage: InsertMessage = {
    conversationId,
    senderId,
    content,
  };

  const result = await db.insert(messages).values(newMessage);
  
  // Update conversation lastMessageAt
  await db
    .update(conversations)
    .set({ lastMessageAt: new Date() })
    .where(eq(conversations.id, conversationId));

  return result;
}

export async function getConversationMessages(conversationId: number, limit: number = 50) {
  const db = await getDb();
  if (!db) return [];

  return await db
    .select()
    .from(messages)
    .where(eq(messages.conversationId, conversationId))
    .orderBy(desc(messages.createdAt))
    .limit(limit)
    .then((rows) => rows.reverse()); // Reverse to show oldest first
}

export async function markMessagesAsRead(conversationId: number, userId: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db
    .update(messages)
    .set({ read: true })
    .where(
      and(
        eq(messages.conversationId, conversationId),
        eq(messages.read, false),
        sql`${messages.senderId} != ${userId}`
      )
    );
}

export async function getUnreadCount(userId: string) {
  const db = await getDb();
  if (!db) return 0;

  // Get all conversations for this user
  const convs = await db
    .select()
    .from(conversations)
    .where(
      or(
        eq(conversations.user1Id, userId),
        eq(conversations.user2Id, userId)
      )
    );

  if (convs.length === 0) return 0;

  // Count unread messages across all conversations
  const result = await db
    .select({ count: sql<number>`count(*)` })
    .from(messages)
    .where(
      and(
        sql`${messages.conversationId} IN (${sql.join(convs.map((c) => c.id), sql`, `)})`,
        eq(messages.read, false),
        sql`${messages.senderId} != ${userId}`
      )
    );

  return Number(result[0]?.count || 0);
}

