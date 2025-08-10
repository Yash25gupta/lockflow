import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const designs = pgTable("designs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  description: text("description"),
  category: text("category").notNull(),
  finish: text("finish").notNull().default("Standard"),
  specifications: jsonb("specifications").$type<Record<string, any>>(),
});

export const castingInventory = pgTable("casting_inventory", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  designId: varchar("design_id").notNull().references(() => designs.id),
  stockQuantity: integer("stock_quantity").notNull().default(0),
  reservedQuantity: integer("reserved_quantity").notNull().default(0),
  reorderLevel: integer("reorder_level").notNull().default(10),
  rejectedStock: integer("rejected_stock").notNull().default(0),
  lastUpdated: timestamp("last_updated").notNull().defaultNow(),
});

export const customers = pgTable("customers", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  location: text("location"),
  contact: text("contact"),
  email: text("email"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const orders = pgTable("orders", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  orderNumber: text("order_number").notNull().unique(),
  customerName: text("customer_name").notNull(),
  customerLocation: text("customer_location"),
  customerContact: text("customer_contact"),
  designId: varchar("design_id").notNull().references(() => designs.id),
  originalQuantity: integer("original_quantity").notNull(),
  currentQuantity: integer("current_quantity").notNull(),
  rejectedQuantity: integer("rejected_quantity").notNull().default(0),
  currentStage: text("current_stage").notNull().default("casting_check"),
  orderDate: timestamp("order_date").notNull().defaultNow(),
  completedDate: timestamp("completed_date"),
  stageHistory: jsonb("stage_history").$type<Array<{
    stage: string;
    startDate: string;
    endDate?: string;
    quantityIn: number;
    quantityOut?: number;
    rejectedQuantity?: number;
    notes?: string;
  }>>().default([]),
});

export const insertDesignSchema = createInsertSchema(designs).omit({
  id: true,
}).extend({
  finish: z.string().min(1, "Finish is required"),
});

export const insertCastingInventorySchema = createInsertSchema(castingInventory).omit({
  id: true,
  lastUpdated: true,
});

export const insertCustomerSchema = createInsertSchema(customers).omit({
  id: true,
  createdAt: true,
}).extend({
  name: z.string().min(1, "Customer name is required"),
});

export const insertOrderSchema = createInsertSchema(orders).omit({
  id: true,
  orderNumber: true,
  currentQuantity: true,
  rejectedQuantity: true,
  orderDate: true,
  completedDate: true,
  stageHistory: true,
}).extend({
  originalQuantity: z.number().min(1, "Quantity must be at least 1"),
  customerName: z.string().min(1, "Customer name is required"),
});

export const updateOrderStageSchema = z.object({
  orderId: z.string(),
  newStage: z.string(),
  quantityOut: z.number().min(0), // Still needed for backend processing but auto-calculated
  rejectedQuantity: z.number().min(0).default(0),
  notes: z.string().optional(),
});

export const reprocessRejectedSchema = z.object({
  designId: z.string(),
  rejectedQuantity: z.number().min(1),
  notes: z.string().optional(),
});

export const batchUpdateOrdersSchema = z.object({
  designId: z.string(),
  newStage: z.string(),
  totalProcessedQuantity: z.number().min(1),
  rejectedQuantity: z.number().min(0).default(0),
  notes: z.string().optional(),
});

export type Design = typeof designs.$inferSelect;
export type InsertDesign = z.infer<typeof insertDesignSchema>;

export type CastingInventory = typeof castingInventory.$inferSelect;
export type InsertCastingInventory = z.infer<typeof insertCastingInventorySchema>;

export type Customer = typeof customers.$inferSelect;
export type InsertCustomer = z.infer<typeof insertCustomerSchema>;

export type Order = typeof orders.$inferSelect;
export type InsertOrder = z.infer<typeof insertOrderSchema>;
export type UpdateOrderStage = z.infer<typeof updateOrderStageSchema>;
export type ReprocessRejected = z.infer<typeof reprocessRejectedSchema>;
export type BatchUpdateOrders = z.infer<typeof batchUpdateOrdersSchema>;

// Workflow stages
export const WORKFLOW_STAGES = [
  "casting_check",
  "polishing", 
  "electroplating",
  "lacquer",
  "assembly",
  "dispatch",
  "completed"
] as const;

export type WorkflowStage = typeof WORKFLOW_STAGES[number];
