import { and, eq, sql, desc } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import {
  InsertUser,
  users,
  borrowerProfiles,
  investorProfiles,
  payments,
  contactAccess,
  messages,
  auditLogs,
  InsertBorrowerProfile,
  InsertInvestorProfile,
  InsertPayment,
  InsertContactAccess,
  InsertMessage,
  InsertAuditLog,
} from "../drizzle/schema";
import { ENV } from "./_core/env";

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.id) {
    throw new Error("User ID is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      id: user.id,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role === undefined) {
      if (user.id === ENV.ownerId) {
        user.role = "admin";
        values.role = "admin";
        updateSet.role = "admin";
      }
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUser(id: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.id, id)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// ============ Borrower Profile Functions ============

export async function createBorrowerProfile(profile: InsertBorrowerProfile) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(borrowerProfiles).values(profile);
  return result;
}

export async function getBorrowerProfileByUserId(userId: string) {
  const db = await getDb();
  if (!db) return null;

  const result = await db
    .select()
    .from(borrowerProfiles)
    .where(eq(borrowerProfiles.userId, userId))
    .limit(1);

  return result.length > 0 ? result[0] : null;
}

export async function updateBorrowerProfile(id: number, updates: Partial<InsertBorrowerProfile>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db
    .update(borrowerProfiles)
    .set({ ...updates, updatedAt: new Date() })
    .where(eq(borrowerProfiles.id, id));
}

export async function searchBorrowers(params: {
  latitude?: number;
  longitude?: number;
  radiusKm?: number;
  minAmount?: number;
  maxAmount?: number;
  status?: string;
}) {
  const db = await getDb();
  if (!db) return [];

  let query = db.select().from(borrowerProfiles);

  const conditions = [];

  if (params.status) {
    conditions.push(eq(borrowerProfiles.status, params.status as any));
  }

  if (params.minAmount) {
    conditions.push(sql`${borrowerProfiles.requestedAmount} >= ${params.minAmount}`);
  }

  if (params.maxAmount) {
    conditions.push(sql`${borrowerProfiles.requestedAmount} <= ${params.maxAmount}`);
  }

  if (conditions.length > 0) {
    query = query.where(and(...conditions)) as any;
  }

  let results = await query;

  // Filter by distance if coordinates provided
  if (params.latitude && params.longitude && params.radiusKm) {
    results = results.filter((borrower) => {
      if (!borrower.latitude || !borrower.longitude) return false;

      const lat1 = parseFloat(borrower.latitude);
      const lon1 = parseFloat(borrower.longitude);
      const lat2 = params.latitude!;
      const lon2 = params.longitude!;

      const distance = calculateDistance(lat1, lon1, lat2, lon2);
      return distance <= params.radiusKm!;
    });
  }

  return results;
}

// ============ Investor Profile Functions ============

export async function createInvestorProfile(profile: InsertInvestorProfile) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(investorProfiles).values(profile);
  return result;
}

export async function getInvestorProfileByUserId(userId: string) {
  const db = await getDb();
  if (!db) return null;

  const result = await db
    .select()
    .from(investorProfiles)
    .where(eq(investorProfiles.userId, userId))
    .limit(1);

  return result.length > 0 ? result[0] : null;
}

export async function updateInvestorProfile(id: number, updates: Partial<InsertInvestorProfile>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db
    .update(investorProfiles)
    .set({ ...updates, updatedAt: new Date() })
    .where(eq(investorProfiles.id, id));
}

// ============ Payment Functions ============

export async function createPayment(payment: InsertPayment) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(payments).values(payment);
  return result;
}

export async function getPayment(id: number) {
  const db = await getDb();
  if (!db) return null;

  const result = await db.select().from(payments).where(eq(payments.id, id)).limit(1);

  return result.length > 0 ? result[0] : null;
}

export async function updatePaymentStatus(
  id: number,
  status: "pending" | "completed" | "failed" | "refunded",
  providerTxnId?: string
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const updates: any = { status };
  if (status === "completed") {
    updates.completedAt = new Date();
  }
  if (providerTxnId) {
    updates.providerTxnId = providerTxnId;
  }

  await db.update(payments).set(updates).where(eq(payments.id, id));
}

export async function getUserPayments(userId: string) {
  const db = await getDb();
  if (!db) return [];

  return await db
    .select()
    .from(payments)
    .where(eq(payments.userId, userId))
    .orderBy(desc(payments.createdAt));
}

// ============ Contact Access Functions ============

export async function createContactAccess(access: InsertContactAccess) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(contactAccess).values(access);
  return result;
}

export async function checkContactAccess(requesterId: string, targetId: string) {
  const db = await getDb();
  if (!db) return false;

  const result = await db
    .select()
    .from(contactAccess)
    .where(
      and(
        eq(contactAccess.requesterId, requesterId),
        eq(contactAccess.targetId, targetId)
      )
    )
    .limit(1);

  if (result.length === 0) return false;

  const access = result[0];
  if (access.expiresAt && new Date(access.expiresAt) < new Date()) {
    return false;
  }

  return true;
}

export async function getUserContactAccess(userId: string) {
  const db = await getDb();
  if (!db) return [];

  return await db
    .select()
    .from(contactAccess)
    .where(eq(contactAccess.requesterId, userId))
    .orderBy(desc(contactAccess.createdAt));
}

// ============ Audit Log Functions ============

export async function createAuditLog(log: InsertAuditLog) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.insert(auditLogs).values(log);
}

export async function getAuditLogs(userId?: string, action?: string) {
  const db = await getDb();
  if (!db) return [];

  let query = db.select().from(auditLogs);

  const conditions = [];
  if (userId) {
    conditions.push(eq(auditLogs.userId, userId));
  }
  if (action) {
    conditions.push(eq(auditLogs.action, action));
  }

  if (conditions.length > 0) {
    query = query.where(and(...conditions)) as any;
  }

  return await query.orderBy(desc(auditLogs.createdAt));
}

// ============ Helper Functions ============

/**
 * Calculate distance between two coordinates using Haversine formula
 * Returns distance in kilometers
 */
function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371; // Earth's radius in km
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distance = R * c;

  return distance;
}

function toRad(degrees: number): number {
  return (degrees * Math.PI) / 180;
}



// ==================== ADMIN FUNCTIONS ====================

/**
 * Get dashboard statistics
 */
export async function getAdminStats() {
  const db = await getDb();
  if (!db) return null;

  const [userCount] = await db.select({ count: sql<number>`count(*)` }).from(users);
  const [borrowerCount] = await db.select({ count: sql<number>`count(*)` }).from(borrowerProfiles);
  const [investorCount] = await db.select({ count: sql<number>`count(*)` }).from(investorProfiles);
  const [paymentCount] = await db.select({ count: sql<number>`count(*)` }).from(payments).where(eq(payments.status, "completed"));
  const [totalRevenue] = await db.select({ total: sql<number>`sum(amount)` }).from(payments).where(eq(payments.status, "completed"));
  
  const [pendingBorrowers] = await db.select({ count: sql<number>`count(*)` }).from(borrowerProfiles).where(eq(borrowerProfiles.status, "pending"));
  const [pendingInvestors] = await db.select({ count: sql<number>`count(*)` }).from(investorProfiles).where(eq(investorProfiles.status, "pending"));

  return {
    totalUsers: userCount?.count || 0,
    totalBorrowers: borrowerCount?.count || 0,
    totalInvestors: investorCount?.count || 0,
    totalPayments: paymentCount?.count || 0,
    totalRevenue: totalRevenue?.total || 0,
    pendingBorrowers: pendingBorrowers?.count || 0,
    pendingInvestors: pendingInvestors?.count || 0,
  };
}

/**
 * Get all users with pagination
 */
export async function getAllUsers(limit: number = 50, offset: number = 0) {
  const db = await getDb();
  if (!db) return [];

  return await db.select().from(users).limit(limit).offset(offset).orderBy(desc(users.createdAt));
}

/**
 * Get all borrower profiles for admin review
 */
export async function getAllBorrowerProfiles(status?: string, limit: number = 50, offset: number = 0) {
  const db = await getDb();
  if (!db) return [];

  if (status) {
    return await db.select().from(borrowerProfiles)
      .where(eq(borrowerProfiles.status, status as any))
      .limit(limit).offset(offset).orderBy(desc(borrowerProfiles.createdAt));
  }

  return await db.select().from(borrowerProfiles)
    .limit(limit).offset(offset).orderBy(desc(borrowerProfiles.createdAt));
}

/**
 * Get all investor profiles for admin review
 */
export async function getAllInvestorProfiles(status?: string, limit: number = 50, offset: number = 0) {
  const db = await getDb();
  if (!db) return [];

  if (status) {
    return await db.select().from(investorProfiles)
      .where(eq(investorProfiles.status, status as any))
      .limit(limit).offset(offset).orderBy(desc(investorProfiles.createdAt));
  }

  return await db.select().from(investorProfiles)
    .limit(limit).offset(offset).orderBy(desc(investorProfiles.createdAt));
}

/**
 * Approve borrower profile
 */
export async function approveBorrowerProfile(profileId: number, adminId: string, notes?: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.update(borrowerProfiles)
    .set({
      status: "approved",
      verified: true,
      reviewedBy: adminId,
      reviewedAt: new Date(),
      adminNotes: notes,
      updatedAt: new Date(),
    })
    .where(eq(borrowerProfiles.id, profileId));
}

/**
 * Reject borrower profile
 */
export async function rejectBorrowerProfile(profileId: number, adminId: string, reason: string, notes?: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.update(borrowerProfiles)
    .set({
      status: "rejected",
      rejectedReason: reason,
      reviewedBy: adminId,
      reviewedAt: new Date(),
      adminNotes: notes,
      updatedAt: new Date(),
    })
    .where(eq(borrowerProfiles.id, profileId));
}

/**
 * Approve investor profile
 */
export async function approveInvestorProfile(profileId: number, adminId: string, notes?: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.update(investorProfiles)
    .set({
      status: "approved",
      verified: true,
      reviewedBy: adminId,
      reviewedAt: new Date(),
      adminNotes: notes,
      updatedAt: new Date(),
    })
    .where(eq(investorProfiles.id, profileId));
}

/**
 * Reject investor profile
 */
export async function rejectInvestorProfile(profileId: number, adminId: string, reason: string, notes?: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.update(investorProfiles)
    .set({
      status: "rejected",
      rejectedReason: reason,
      reviewedBy: adminId,
      reviewedAt: new Date(),
      adminNotes: notes,
      updatedAt: new Date(),
    })
    .where(eq(investorProfiles.id, profileId));
}

/**
 * Update user role
 */
export async function updateUserRole(userId: string, role: "user" | "admin" | "borrower" | "investor") {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.update(users)
    .set({ role })
    .where(eq(users.id, userId));
}

/**
 * Get all payments with pagination
 */
export async function getAllPayments(limit: number = 50, offset: number = 0) {
  const db = await getDb();
  if (!db) return [];

  return await db.select().from(payments).limit(limit).offset(offset).orderBy(desc(payments.createdAt));
}

/**
 * Get all audit logs
 */
export async function getAllAuditLogs(limit: number = 100, offset: number = 0) {
  const db = await getDb();
  if (!db) return [];

  return await db.select().from(auditLogs).limit(limit).offset(offset).orderBy(desc(auditLogs.createdAt));
}

