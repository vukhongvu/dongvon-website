import {
  bigint,
  boolean,
  datetime,
  int,
  mysqlEnum,
  mysqlTable,
  text,
  varchar,
  index,
  decimal,
} from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 */
export const users = mysqlTable("users", {
  id: varchar("id", { length: 64 }).primaryKey(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin", "borrower", "investor"]).default("user").notNull(),
  createdAt: datetime("createdAt").notNull().$defaultFn(() => new Date()),
  lastSignedIn: datetime("lastSignedIn").notNull().$defaultFn(() => new Date()),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Borrower profiles - người vay
 */
export const borrowerProfiles = mysqlTable(
  "borrower_profiles",
  {
    id: int("id").primaryKey().autoincrement(),
    userId: varchar("userId", { length: 64 })
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    fullName: varchar("fullName", { length: 255 }).notNull(),
    phone: varchar("phone", { length: 20 }).notNull(),
    address: text("address").notNull(),
    latitude: decimal("latitude", { precision: 10, scale: 8 }),
    longitude: decimal("longitude", { precision: 11, scale: 8 }),
    requestedAmount: bigint("requestedAmount", { mode: "number" }).notNull(),
    description: text("description"),
    collateralPhotos: text("collateralPhotos"), // JSON array of photo URLs
    status: mysqlEnum("status", ["draft", "pending", "approved", "rejected"]).default("pending").notNull(),
    kycDocuments: text("kycDocuments"), // JSON array of document URLs
    verified: boolean("verified").default(false).notNull(),
    rejectedReason: text("rejectedReason"), // Lý do từ chối (nếu status = rejected)
    adminNotes: text("adminNotes"), // Ghi chú của admin
    reviewedBy: varchar("reviewedBy", { length: 64 }).references(() => users.id), // Admin đã duyệt
    reviewedAt: datetime("reviewedAt"), // Thời gian duyệt
    createdAt: datetime("createdAt").notNull().$defaultFn(() => new Date()),
    updatedAt: datetime("updatedAt").notNull().$defaultFn(() => new Date()),
  },
  (table) => ({
    userIdIdx: index("userIdIdx").on(table.userId),
    statusIdx: index("statusIdx").on(table.status),
    latLngIdx: index("latLngIdx").on(table.latitude, table.longitude),
  })
);

export type BorrowerProfile = typeof borrowerProfiles.$inferSelect;
export type InsertBorrowerProfile = typeof borrowerProfiles.$inferInsert;

/**
 * Investor profiles - nhà đầu tư
 */
export const investorProfiles = mysqlTable(
  "investor_profiles",
  {
    id: int("id").primaryKey().autoincrement(),
    userId: varchar("userId", { length: 64 })
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    fullName: varchar("fullName", { length: 255 }).notNull(),
    phone: varchar("phone", { length: 20 }).notNull(),
    address: text("address").notNull(),
    latitude: decimal("latitude", { precision: 10, scale: 8 }),
    longitude: decimal("longitude", { precision: 11, scale: 8 }),
    maxLoanAmount: bigint("maxLoanAmount", { mode: "number" }).notNull(),
    preferredRadiusKm: int("preferredRadiusKm").default(10).notNull(),
    status: mysqlEnum("status", ["draft", "pending", "approved", "rejected"]).default("pending").notNull(),
    kycDocuments: text("kycDocuments"), // JSON array of document URLs
    verified: boolean("verified").default(false).notNull(),
    rejectedReason: text("rejectedReason"),
    adminNotes: text("adminNotes"),
    reviewedBy: varchar("reviewedBy", { length: 64 }).references(() => users.id),
    reviewedAt: datetime("reviewedAt"),
    createdAt: datetime("createdAt").notNull().$defaultFn(() => new Date()),
    updatedAt: datetime("updatedAt").notNull().$defaultFn(() => new Date()),
  },
  (table) => ({
    userIdIdx: index("userIdIdx").on(table.userId),
    latLngIdx: index("latLngIdx").on(table.latitude, table.longitude),
  })
);

export type InvestorProfile = typeof investorProfiles.$inferSelect;
export type InsertInvestorProfile = typeof investorProfiles.$inferInsert;

/**
 * Payments - giao dịch thanh toán
 */
export const payments = mysqlTable(
  "payments",
  {
    id: int("id").primaryKey().autoincrement(),
    userId: varchar("userId", { length: 64 })
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    type: mysqlEnum("type", ["view_contact", "package_weekly", "package_monthly"]).notNull(),
    amount: bigint("amount", { mode: "number" }).notNull(),
    provider: varchar("provider", { length: 50 }), // momo, vnpay, zalopay
    providerTxnId: varchar("providerTxnId", { length: 255 }),
    status: mysqlEnum("status", ["pending", "completed", "failed", "refunded"]).default("pending").notNull(),
    createdAt: datetime("createdAt").notNull().$defaultFn(() => new Date()),
    completedAt: datetime("completedAt"),
  },
  (table) => ({
    userIdIdx: index("userIdIdx").on(table.userId),
    statusIdx: index("statusIdx").on(table.status),
  })
);

export type Payment = typeof payments.$inferSelect;
export type InsertPayment = typeof payments.$inferInsert;

/**
 * Contact access - quyền xem thông tin liên hệ
 */
export const contactAccess = mysqlTable(
  "contact_access",
  {
    id: int("id").primaryKey().autoincrement(),
    requesterId: varchar("requesterId", { length: 64 })
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    targetId: varchar("targetId", { length: 64 })
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    paymentId: int("paymentId")
      .notNull()
      .references(() => payments.id, { onDelete: "cascade" }),
    expiresAt: datetime("expiresAt"),
    createdAt: datetime("createdAt").notNull().$defaultFn(() => new Date()),
  },
  (table) => ({
    requesterIdIdx: index("requesterIdIdx").on(table.requesterId),
    targetIdIdx: index("targetIdIdx").on(table.targetId),
    paymentIdIdx: index("paymentIdIdx").on(table.paymentId),
  })
);

export type ContactAccess = typeof contactAccess.$inferSelect;
export type InsertContactAccess = typeof contactAccess.$inferInsert;

/**
 * Conversations - cuộc hội thoại giữa 2 users
 */
export const conversations = mysqlTable(
  "conversations",
  {
    id: int("id").primaryKey().autoincrement(),
    user1Id: varchar("user1Id", { length: 64 })
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    user2Id: varchar("user2Id", { length: 64 })
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    lastMessageAt: datetime("lastMessageAt").notNull().$defaultFn(() => new Date()),
    createdAt: datetime("createdAt").notNull().$defaultFn(() => new Date()),
  },
  (table) => ({
    user1IdIdx: index("user1IdIdx").on(table.user1Id),
    user2IdIdx: index("user2IdIdx").on(table.user2Id),
  })
);

export type Conversation = typeof conversations.$inferSelect;
export type InsertConversation = typeof conversations.$inferInsert;

/**
 * Messages - tin nhắn giữa người vay và nhà đầu tư
 */
export const messages = mysqlTable(
  "messages",
  {
    id: int("id").primaryKey().autoincrement(),
    conversationId: int("conversationId")
      .notNull()
      .references(() => conversations.id, { onDelete: "cascade" }),
    senderId: varchar("senderId", { length: 64 })
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    content: text("content").notNull(),
    read: boolean("read").default(false).notNull(),
    createdAt: datetime("createdAt").notNull().$defaultFn(() => new Date()),
  },
  (table) => ({
    conversationIdIdx: index("conversationIdIdx").on(table.conversationId),
    senderIdIdx: index("senderIdIdx").on(table.senderId),
  })
);

export type Message = typeof messages.$inferSelect;
export type InsertMessage = typeof messages.$inferInsert;

/**
 * Audit logs - ghi lại các hành động nhạy cảm
 */
export const auditLogs = mysqlTable(
  "audit_logs",
  {
    id: int("id").primaryKey().autoincrement(),
    userId: varchar("userId", { length: 64 })
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    action: varchar("action", { length: 100 }).notNull(),
    targetId: varchar("targetId", { length: 64 }),
    ipAddress: varchar("ipAddress", { length: 45 }),
    userAgent: text("userAgent"),
    metadata: text("metadata"), // JSON
    createdAt: datetime("createdAt").notNull().$defaultFn(() => new Date()),
  },
  (table) => ({
    userIdIdx: index("userIdIdx").on(table.userId),
    actionIdx: index("actionIdx").on(table.action),
  })
);

export type AuditLog = typeof auditLogs.$inferSelect;
export type InsertAuditLog = typeof auditLogs.$inferInsert;

