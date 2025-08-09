import { type Design, type InsertDesign, type CastingInventory, type InsertCastingInventory, type Order, type InsertOrder, type UpdateOrderStage } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Designs
  getDesigns(): Promise<Design[]>;
  getDesign(id: string): Promise<Design | undefined>;
  createDesign(design: InsertDesign): Promise<Design>;
  updateDesign(id: string, design: Partial<InsertDesign>): Promise<Design | undefined>;
  deleteDesign(id: string): Promise<boolean>;

  // Casting Inventory
  getCastingInventory(): Promise<CastingInventory[]>;
  getCastingInventoryByDesign(designId: string): Promise<CastingInventory | undefined>;
  createCastingInventory(inventory: InsertCastingInventory): Promise<CastingInventory>;
  updateCastingInventory(id: string, inventory: Partial<InsertCastingInventory>): Promise<CastingInventory | undefined>;
  
  // Orders
  getOrders(): Promise<Order[]>;
  getOrder(id: string): Promise<Order | undefined>;
  getOrderByNumber(orderNumber: string): Promise<Order | undefined>;
  createOrder(order: InsertOrder): Promise<Order>;
  updateOrder(id: string, order: Partial<Order>): Promise<Order | undefined>;
  updateOrderStage(update: UpdateOrderStage): Promise<Order | undefined>;
  deleteOrder(id: string): Promise<boolean>;
}

export class MemStorage implements IStorage {
  private designs: Map<string, Design>;
  private castingInventory: Map<string, CastingInventory>;
  private orders: Map<string, Order>;
  private orderCounter: number;

  constructor() {
    this.designs = new Map();
    this.castingInventory = new Map();
    this.orders = new Map();
    this.orderCounter = 1;
    
    // Initialize with some default designs
    this.initializeDefaultData();
  }

  private initializeDefaultData() {
    // Create default designs
    const designs = [
      {
        id: randomUUID(),
        name: "Premium Lever Handle",
        description: "High-quality lever handle with premium finish",
        category: "Lever Handle",
        specifications: { material: "Brass", finish: "Chrome" }
      },
      {
        id: randomUUID(),
        name: "Standard Deadbolt",
        description: "Standard security deadbolt lock",
        category: "Deadbolt",
        specifications: { material: "Steel", finish: "Nickel" }
      },
      {
        id: randomUUID(),
        name: "Security Deadbolt Pro",
        description: "High-security deadbolt with advanced features",
        category: "Deadbolt",
        specifications: { material: "Hardened Steel", finish: "Black" }
      },
      {
        id: randomUUID(),
        name: "Antique Style",
        description: "Traditional antique-style mortice lock",
        category: "Antique",
        specifications: { material: "Brass", finish: "Antique Bronze" }
      }
    ];

    designs.forEach(design => {
      this.designs.set(design.id, design);
      
      // Create casting inventory for each design
      const inventory: CastingInventory = {
        id: randomUUID(),
        designId: design.id,
        stockQuantity: Math.floor(Math.random() * 200) + 50,
        reservedQuantity: 0,
        reorderLevel: 20,
        lastUpdated: new Date()
      };
      this.castingInventory.set(inventory.id, inventory);
    });
  }

  // Designs
  async getDesigns(): Promise<Design[]> {
    return Array.from(this.designs.values());
  }

  async getDesign(id: string): Promise<Design | undefined> {
    return this.designs.get(id);
  }

  async createDesign(insertDesign: InsertDesign): Promise<Design> {
    const id = randomUUID();
    const design: Design = { ...insertDesign, id };
    this.designs.set(id, design);
    return design;
  }

  async updateDesign(id: string, updateData: Partial<InsertDesign>): Promise<Design | undefined> {
    const existing = this.designs.get(id);
    if (!existing) return undefined;
    
    const updated = { ...existing, ...updateData };
    this.designs.set(id, updated);
    return updated;
  }

  async deleteDesign(id: string): Promise<boolean> {
    return this.designs.delete(id);
  }

  // Casting Inventory
  async getCastingInventory(): Promise<CastingInventory[]> {
    return Array.from(this.castingInventory.values());
  }

  async getCastingInventoryByDesign(designId: string): Promise<CastingInventory | undefined> {
    return Array.from(this.castingInventory.values()).find(inv => inv.designId === designId);
  }

  async createCastingInventory(insertInventory: InsertCastingInventory): Promise<CastingInventory> {
    const id = randomUUID();
    const inventory: CastingInventory = { 
      ...insertInventory, 
      id,
      lastUpdated: new Date()
    };
    this.castingInventory.set(id, inventory);
    return inventory;
  }

  async updateCastingInventory(id: string, updateData: Partial<InsertCastingInventory>): Promise<CastingInventory | undefined> {
    const existing = this.castingInventory.get(id);
    if (!existing) return undefined;
    
    const updated = { 
      ...existing, 
      ...updateData,
      lastUpdated: new Date()
    };
    this.castingInventory.set(id, updated);
    return updated;
  }

  // Orders
  async getOrders(): Promise<Order[]> {
    return Array.from(this.orders.values());
  }

  async getOrder(id: string): Promise<Order | undefined> {
    return this.orders.get(id);
  }

  async getOrderByNumber(orderNumber: string): Promise<Order | undefined> {
    return Array.from(this.orders.values()).find(order => order.orderNumber === orderNumber);
  }

  async createOrder(insertOrder: InsertOrder): Promise<Order> {
    const id = randomUUID();
    const orderNumber = `ORD-${new Date().getFullYear()}-${String(this.orderCounter++).padStart(3, '0')}`;
    
    const order: Order = {
      ...insertOrder,
      id,
      orderNumber,
      currentQuantity: insertOrder.originalQuantity,
      rejectedQuantity: 0,
      orderDate: new Date(),
      completedDate: null,
      stageHistory: [{
        stage: "casting_check",
        startDate: new Date().toISOString(),
        quantityIn: insertOrder.originalQuantity
      }]
    };
    
    this.orders.set(id, order);
    return order;
  }

  async updateOrder(id: string, updateData: Partial<Order>): Promise<Order | undefined> {
    const existing = this.orders.get(id);
    if (!existing) return undefined;
    
    const updated = { ...existing, ...updateData };
    this.orders.set(id, updated);
    return updated;
  }

  async updateOrderStage(update: UpdateOrderStage): Promise<Order | undefined> {
    const order = this.orders.get(update.orderId);
    if (!order) return undefined;

    const newQuantity = order.currentQuantity - update.rejectedQuantity;
    const newRejectedTotal = order.rejectedQuantity + update.rejectedQuantity;

    // Update stage history
    const updatedHistory = [...order.stageHistory];
    const currentStageIndex = updatedHistory.findIndex(h => h.stage === order.currentStage && !h.endDate);
    
    if (currentStageIndex >= 0) {
      updatedHistory[currentStageIndex] = {
        ...updatedHistory[currentStageIndex],
        endDate: new Date().toISOString(),
        quantityOut: update.quantityOut,
        rejectedQuantity: update.rejectedQuantity,
        notes: update.notes
      };
    }

    // Add new stage if not completed
    if (update.newStage !== "completed") {
      updatedHistory.push({
        stage: update.newStage,
        startDate: new Date().toISOString(),
        quantityIn: update.quantityOut
      });
    }

    const updatedOrder: Order = {
      ...order,
      currentStage: update.newStage,
      currentQuantity: update.quantityOut,
      rejectedQuantity: newRejectedTotal,
      stageHistory: updatedHistory,
      completedDate: update.newStage === "completed" ? new Date() : null
    };

    this.orders.set(update.orderId, updatedOrder);
    return updatedOrder;
  }

  async deleteOrder(id: string): Promise<boolean> {
    return this.orders.delete(id);
  }
}

export const storage = new MemStorage();
