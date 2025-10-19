import { COOKIE_NAME } from "@shared/const";
import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { storagePut } from "./storage";
import {
  getOrCreateConversation,
  getUserConversations,
  sendMessage,
  getConversationMessages,
  markMessagesAsRead,
  getUnreadCount,
} from "./messaging";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { protectedProcedure, publicProcedure, router } from "./_core/trpc";
import {
  createAuditLog,
  createBorrowerProfile,
  createContactAccess,
  createInvestorProfile,
  createPayment,
  getBorrowerProfileByUserId,
  getInvestorProfileByUserId,
  getPayment,
  getUserContactAccess,
  getUserPayments,
  searchBorrowers,
  updateBorrowerProfile,
  updateInvestorProfile,
  updatePaymentStatus,
  checkContactAccess,
  getAdminStats,
  getAllUsers,
  getAllBorrowerProfiles,
  getAllInvestorProfiles,
  approveBorrowerProfile,
  rejectBorrowerProfile,
  approveInvestorProfile,
  rejectInvestorProfile,
  updateUserRole,
  getAllPayments,
  getAllAuditLogs,
} from "./db";

// Admin procedure
const adminProcedure = protectedProcedure.use(({ ctx, next }) => {
  if (ctx.user.role !== "admin") {
    throw new TRPCError({ code: "FORBIDDEN", message: "Admin access required" });
  }
  return next({ ctx });
});

export const appRouter = router({
  system: systemRouter,

  auth: router({
    me: publicProcedure.query((opts) => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  borrower: router({
    // Tạo hồ sơ người vay
    createProfile: protectedProcedure
      .input(
        z.object({
          fullName: z.string(),
          phone: z.string(),
          address: z.string(),
          latitude: z.number().optional(),
          longitude: z.number().optional(),
          requestedAmount: z.number(),
          description: z.string().optional(),
          collateralPhotos: z.array(z.string()).optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const existing = await getBorrowerProfileByUserId(ctx.user.id);
        if (existing) {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: "Bạn đã có hồ sơ người vay",
          });
        }

        await createBorrowerProfile({
          userId: ctx.user.id,
          fullName: input.fullName,
          phone: input.phone,
          address: input.address,
          latitude: input.latitude?.toString(),
          longitude: input.longitude?.toString(),
          requestedAmount: input.requestedAmount,
          description: input.description,
          collateralPhotos: input.collateralPhotos
            ? JSON.stringify(input.collateralPhotos)
            : null,
        });

        await createAuditLog({
          userId: ctx.user.id,
          action: "create_borrower_profile",
          ipAddress: ctx.req.ip,
          userAgent: ctx.req.headers["user-agent"],
        });

        return { success: true };
      }),

    // Cập nhật hồ sơ người vay
    updateProfile: protectedProcedure
      .input(
        z.object({
          fullName: z.string().optional(),
          phone: z.string().optional(),
          address: z.string().optional(),
          latitude: z.number().optional(),
          longitude: z.number().optional(),
          requestedAmount: z.number().optional(),
          description: z.string().optional(),
          collateralPhotos: z.array(z.string()).optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const profile = await getBorrowerProfileByUserId(ctx.user.id);
        if (!profile) {
          throw new TRPCError({
            code: "NOT_FOUND",
            message: "Không tìm thấy hồ sơ người vay",
          });
        }

        const updates: any = {};
        if (input.fullName) updates.fullName = input.fullName;
        if (input.phone) updates.phone = input.phone;
        if (input.address) updates.address = input.address;
        if (input.latitude !== undefined) updates.latitude = input.latitude.toString();
        if (input.longitude !== undefined) updates.longitude = input.longitude.toString();
        if (input.requestedAmount) updates.requestedAmount = input.requestedAmount;
        if (input.description !== undefined) updates.description = input.description;
        if (input.collateralPhotos)
          updates.collateralPhotos = JSON.stringify(input.collateralPhotos);

        await updateBorrowerProfile(profile.id, updates);

        return { success: true };
      }),

    // Lấy hồ sơ của người vay hiện tại
    getMyProfile: protectedProcedure.query(async ({ ctx }) => {
      const profile = await getBorrowerProfileByUserId(ctx.user.id);
      if (!profile) return null;

      return {
        ...profile,
        collateralPhotos: profile.collateralPhotos
          ? JSON.parse(profile.collateralPhotos)
          : [],
        kycDocuments: profile.kycDocuments ? JSON.parse(profile.kycDocuments) : [],
      };
    }),
  }),

  investor: router({
    // Tạo hồ sơ nhà đầu tư
    createProfile: protectedProcedure
      .input(
        z.object({
          fullName: z.string(),
          phone: z.string(),
          address: z.string(),
          latitude: z.number().optional(),
          longitude: z.number().optional(),
          maxLoanAmount: z.number(),
          preferredRadiusKm: z.number().default(10),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const existing = await getInvestorProfileByUserId(ctx.user.id);
        if (existing) {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: "Bạn đã có hồ sơ nhà đầu tư",
          });
        }

        await createInvestorProfile({
          userId: ctx.user.id,
          fullName: input.fullName,
          phone: input.phone,
          address: input.address,
          latitude: input.latitude?.toString(),
          longitude: input.longitude?.toString(),
          maxLoanAmount: input.maxLoanAmount,
          preferredRadiusKm: input.preferredRadiusKm,
        });

        await createAuditLog({
          userId: ctx.user.id,
          action: "create_investor_profile",
          ipAddress: ctx.req.ip,
          userAgent: ctx.req.headers["user-agent"],
        });

        return { success: true };
      }),

    // Cập nhật hồ sơ nhà đầu tư
    updateProfile: protectedProcedure
      .input(
        z.object({
          fullName: z.string().optional(),
          phone: z.string().optional(),
          address: z.string().optional(),
          latitude: z.number().optional(),
          longitude: z.number().optional(),
          maxLoanAmount: z.number().optional(),
          preferredRadiusKm: z.number().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const profile = await getInvestorProfileByUserId(ctx.user.id);
        if (!profile) {
          throw new TRPCError({
            code: "NOT_FOUND",
            message: "Không tìm thấy hồ sơ nhà đầu tư",
          });
        }

        const updates: any = {};
        if (input.fullName) updates.fullName = input.fullName;
        if (input.phone) updates.phone = input.phone;
        if (input.address) updates.address = input.address;
        if (input.latitude !== undefined) updates.latitude = input.latitude.toString();
        if (input.longitude !== undefined) updates.longitude = input.longitude.toString();
        if (input.maxLoanAmount) updates.maxLoanAmount = input.maxLoanAmount;
        if (input.preferredRadiusKm) updates.preferredRadiusKm = input.preferredRadiusKm;

        await updateInvestorProfile(profile.id, updates);

        return { success: true };
      }),

    // Lấy hồ sơ của nhà đầu tư hiện tại
    getMyProfile: protectedProcedure.query(async ({ ctx }) => {
      const profile = await getInvestorProfileByUserId(ctx.user.id);
      if (!profile) return null;

      return {
        ...profile,
        kycDocuments: profile.kycDocuments ? JSON.parse(profile.kycDocuments) : [],
      };
    }),

    // Tìm kiếm người vay
    searchBorrowers: protectedProcedure
      .input(
        z.object({
          latitude: z.number().optional(),
          longitude: z.number().optional(),
          radiusKm: z.number().optional(),
          minAmount: z.number().optional(),
          maxAmount: z.number().optional(),
        })
      )
      .query(async ({ ctx, input }) => {
        const results = await searchBorrowers({
          latitude: input.latitude,
          longitude: input.longitude,
          radiusKm: input.radiusKm,
          minAmount: input.minAmount,
          maxAmount: input.maxAmount,
          status: "approved",
        });

        // Mask phone numbers for borrowers without access
        const maskedResults = await Promise.all(
          results.map(async (borrower) => {
            const hasAccess = await checkContactAccess(ctx.user.id, borrower.userId);

            return {
              ...borrower,
              phone: hasAccess ? borrower.phone : maskPhone(borrower.phone),
              collateralPhotos: borrower.collateralPhotos
                ? JSON.parse(borrower.collateralPhotos)
                : [],
              distance: input.latitude && input.longitude && borrower.latitude && borrower.longitude
                ? calculateDistance(
                    input.latitude,
                    input.longitude,
                    parseFloat(borrower.latitude),
                    parseFloat(borrower.longitude)
                  )
                : null,
              hasAccess,
            };
          })
        );

        return maskedResults;
      }),
  }),

  payment: router({
    // Tạo đơn thanh toán để xem contact
    createContactPayment: protectedProcedure
      .input(
        z.object({
          targetUserId: z.string(),
          type: z.enum(["view_contact", "package_weekly", "package_monthly"]),
        })
      )
      .mutation(async ({ ctx, input }) => {
        // Check if already has access
        const hasAccess = await checkContactAccess(ctx.user.id, input.targetUserId);
        if (hasAccess) {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: "Bạn đã có quyền xem thông tin liên hệ này",
          });
        }

        // Determine amount based on type
        let amount = 0;
        if (input.type === "view_contact") {
          // Get borrower's requested amount to calculate fee
          const borrower = await getBorrowerProfileByUserId(input.targetUserId);
          if (!borrower) {
            throw new TRPCError({
              code: "NOT_FOUND",
              message: "Không tìm thấy hồ sơ người vay",
            });
          }
          // 0.5% of requested amount, minimum 50,000 VND
          const calculatedFee = Math.round(borrower.requestedAmount * 0.005);
          amount = Math.max(calculatedFee, 50000);
        } else if (input.type === "package_weekly") {
          amount = 200000; // 200k VND
        } else if (input.type === "package_monthly") {
          amount = 500000; // 500k VND
        }

        const result = await createPayment({
          userId: ctx.user.id,
          type: input.type,
          amount,
          status: "pending",
        });

        // In production, integrate with payment gateway here
        // For now, return payment info
        const paymentId = Number((result as any).insertId || 0);
        return {
          paymentId,
          amount,
          type: input.type,
        };
      }),

    // Webhook để xử lý callback từ cổng thanh toán
    handleWebhook: publicProcedure
      .input(
        z.object({
          paymentId: z.number(),
          status: z.enum(["completed", "failed"]),
          providerTxnId: z.string().optional(),
          targetUserId: z.string().optional(),
        })
      )
      .mutation(async ({ input }) => {
        await updatePaymentStatus(input.paymentId, input.status, input.providerTxnId);

        if (input.status === "completed" && input.targetUserId) {
          const payment = await getPayment(input.paymentId);
          if (payment) {
            // Create contact access
            const expiresAt =
              payment.type === "view_contact"
                ? new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) // 30 days
                : payment.type === "package_weekly"
                ? new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7 days
                : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000); // 30 days

            await createContactAccess({
              requesterId: payment.userId,
              targetId: input.targetUserId,
              paymentId: input.paymentId,
              expiresAt,
            });

            await createAuditLog({
              userId: payment.userId,
              action: "unlock_contact",
              targetId: input.targetUserId,
              metadata: JSON.stringify({ paymentId: input.paymentId }),
            });
          }
        }

        return { success: true };
      }),

    // Lấy lịch sử thanh toán
    getMyPayments: protectedProcedure.query(async ({ ctx }) => {
      return await getUserPayments(ctx.user.id);
    }),

    // Lấy danh sách contacts đã mở khóa
    getMyContacts: protectedProcedure.query(async ({ ctx }) => {
      return await getUserContactAccess(ctx.user.id);
    }),
  }),

  upload: router({
    // Upload ảnh
    uploadImage: protectedProcedure
      .input(
        z.object({
          fileName: z.string(),
          fileData: z.string(), // base64
          contentType: z.string(),
        })
      )
      .mutation(async ({ input }) => {
        // Decode base64
        const buffer = Buffer.from(input.fileData, "base64");

        // Generate unique filename
        const timestamp = Date.now();
        const ext = input.fileName.split(".").pop() || "jpg";
        const key = `uploads/${timestamp}-${Math.random().toString(36).substring(7)}.${ext}`;

        // Upload to S3
        const result = await storagePut(key, buffer, input.contentType);

        return { url: result.url, key: result.key };
      }),
  }),

  message: router({
    // Lấy danh sách conversations
    getConversations: protectedProcedure.query(async ({ ctx }) => {
      return await getUserConversations(ctx.user.id);
    }),

    // Lấy messages trong conversation
    getMessages: protectedProcedure
      .input(z.object({ conversationId: z.number() }))
      .query(async ({ ctx, input }) => {
        return await getConversationMessages(input.conversationId);
      }),

    // Gửi tin nhắn
    sendMessage: protectedProcedure
      .input(
        z.object({
          receiverId: z.string(),
          content: z.string().min(1),
        })
      )
      .mutation(async ({ ctx, input }) => {
        // Check if has access to contact
        const hasAccess = await checkContactAccess(ctx.user.id, input.receiverId);
        if (!hasAccess) {
          throw new TRPCError({
            code: "FORBIDDEN",
            message: "Bạn cần mở khóa thông tin liên hệ trước khi gửi tin nhắn",
          });
        }

        // Get or create conversation
        const conversation = await getOrCreateConversation(ctx.user.id, input.receiverId);
        
        // Send message
        await sendMessage(conversation.id, ctx.user.id, input.content);

        return { success: true, conversationId: conversation.id };
      }),

    // Đánh dấu đã đọc
    markAsRead: protectedProcedure
      .input(z.object({ conversationId: z.number() }))
      .mutation(async ({ ctx, input }) => {
        await markMessagesAsRead(input.conversationId, ctx.user.id);
        return { success: true };
      }),

    // Lấy số tin nhắn chưa đọc
    getUnreadCount: protectedProcedure.query(async ({ ctx }) => {
      return await getUnreadCount(ctx.user.id);
    }),
  }),

  // Admin router
  admin: router({
    // Thống kê tổng quan
    getStats: adminProcedure.query(async () => {
      return await getAdminStats();
    }),

    // Quản lý người dùng
    getAllUsers: adminProcedure
      .input(z.object({ limit: z.number().optional(), offset: z.number().optional() }))
      .query(async ({ input }) => {
        return await getAllUsers(input.limit, input.offset);
      }),

    updateUserRole: adminProcedure
      .input(z.object({ userId: z.string(), role: z.enum(["user", "admin", "borrower", "investor"]) }))
      .mutation(async ({ input }) => {
        await updateUserRole(input.userId, input.role);
        return { success: true };
      }),

    // Quản lý hồ sơ người vay
    getAllBorrowers: adminProcedure
      .input(z.object({ status: z.string().optional(), limit: z.number().optional(), offset: z.number().optional() }))
      .query(async ({ input }) => {
        return await getAllBorrowerProfiles(input.status, input.limit, input.offset);
      }),

    approveBorrower: adminProcedure
      .input(z.object({ profileId: z.number(), notes: z.string().optional() }))
      .mutation(async ({ ctx, input }) => {
        await approveBorrowerProfile(input.profileId, ctx.user.id, input.notes);
        return { success: true };
      }),

    rejectBorrower: adminProcedure
      .input(z.object({ profileId: z.number(), reason: z.string(), notes: z.string().optional() }))
      .mutation(async ({ ctx, input }) => {
        await rejectBorrowerProfile(input.profileId, ctx.user.id, input.reason, input.notes);
        return { success: true };
      }),

    // Quản lý hồ sơ nhà đầu tư
    getAllInvestors: adminProcedure
      .input(z.object({ status: z.string().optional(), limit: z.number().optional(), offset: z.number().optional() }))
      .query(async ({ input }) => {
        return await getAllInvestorProfiles(input.status, input.limit, input.offset);
      }),

    approveInvestor: adminProcedure
      .input(z.object({ profileId: z.number(), notes: z.string().optional() }))
      .mutation(async ({ ctx, input }) => {
        await approveInvestorProfile(input.profileId, ctx.user.id, input.notes);
        return { success: true };
      }),

    rejectInvestor: adminProcedure
      .input(z.object({ profileId: z.number(), reason: z.string(), notes: z.string().optional() }))
      .mutation(async ({ ctx, input }) => {
        await rejectInvestorProfile(input.profileId, ctx.user.id, input.reason, input.notes);
        return { success: true };
      }),

    // Quản lý giao dịch
    getAllPayments: adminProcedure
      .input(z.object({ limit: z.number().optional(), offset: z.number().optional() }))
      .query(async ({ input }) => {
        return await getAllPayments(input.limit, input.offset);
      }),

    // Audit logs
    getAuditLogs: adminProcedure
      .input(z.object({ limit: z.number().optional(), offset: z.number().optional() }))
      .query(async ({ input }) => {
        return await getAllAuditLogs(input.limit, input.offset);
      }),
  }),
});

export type AppRouter = typeof appRouter;

// Helper functions
function maskPhone(phone: string): string {
  if (phone.length < 4) return "***";
  return phone.substring(0, 3) + "***" + phone.substring(phone.length - 2);
}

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

