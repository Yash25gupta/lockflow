import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const designs = pgTable("designs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  description: text("description"),
  category: text("category").notNull(),
  specifications: jsonb("specifications").$type<Record<string, any>>(),
});

export const castingInventory = pgTable("casting_inventory", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  designId: varchar("design_id").notNull().references(() => designs.id),
  stockQuantity: integer("stock_quantity").notNull().default(0),
  reservedQuantity: integer("reserved_quantity").notNull().default(0),
  reorderLevel: integer("reorder_level").notNull().default(10),
  lastUpdated: timestamp("last_updated").notNull().defaultNow(),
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
});

export const insertCastingInventorySchema = createInsertSchema(castingInventory).omit({
  id: true,
  lastUpdated: true,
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
  quantityOut: z.number().min(0),
  rejectedQuantity: z.number().min(0).default(0),
  notes: z.string().optional(),
});

export type Design = typeof designs.$inferSelect;
export type InsertDesign = z.infer<typeof insertDesignSchema>;

export type CastingInventory = typeof castingInventory.$inferSelect;
export type InsertCastingInventory = z.infer<typeof insertCastingInventorySchema>;

export type Order = typeof orders.$inferSelect;
export type InsertOrder = z.infer<typeof insertOrderSchema>;
export type UpdateOrderStage = z.infer<typeof updateOrderStageSchema>;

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
