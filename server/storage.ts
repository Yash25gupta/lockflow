import { type Design, type InsertDesign, type CastingInventory, type InsertCastingInventory, type Customer, type InsertCustomer, type Order, type InsertOrder, type UpdateOrderStage, type ReprocessRejected, type BatchUpdateOrders } from "@shared/schema";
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
  updateCastingInventory(id: string, inventory: Partial<CastingInventory>): Promise<CastingInventory | undefined>;
  reprocessRejectedToCasting(data: ReprocessRejected): Promise<CastingInventory | undefined>;
  
  // Customers
  getCustomers(): Promise<Customer[]>;
  getCustomer(id: string): Promise<Customer | undefined>;
  createCustomer(customer: InsertCustomer): Promise<Customer>;
  updateCustomer(id: string, customer: Partial<InsertCustomer>): Promise<Customer | undefined>;
  deleteCustomer(id: string): Promise<boolean>;
  
  // Orders
  getOrders(): Promise<Order[]>;
  getOrder(id: string): Promise<Order | undefined>;
  getOrderByNumber(orderNumber: string): Promise<Order | undefined>;
  createOrder(order: InsertOrder): Promise<Order>;
  updateOrder(id: string, order: Partial<Order>): Promise<Order | undefined>;
  updateOrderStage(update: UpdateOrderStage): Promise<Order | undefined>;
  batchUpdateOrders(update: BatchUpdateOrders): Promise<Order[]>;
  getOrdersByDesignAndStage(designId: string, stage: string): Promise<Order[]>;
  deleteOrder(id: string): Promise<boolean>;
}

export class MemStorage implements IStorage {
  private designs: Map<string, Design>;
  private castingInventory: Map<string, CastingInventory>;
  private customers: Map<string, Customer>;
  private orders: Map<string, Order>;
  private orderCounter: number;

  constructor() {
    this.designs = new Map();
    this.castingInventory = new Map();
    this.customers = new Map();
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
        finish: "Chrome",
        specifications: { material: "Brass", dimensions: "150mm x 50mm" }
      },
      {
        id: randomUUID(),
        name: "Standard Deadbolt",
        description: "Standard security deadbolt lock",
        category: "Deadbolt",
        finish: "Nickel",
        specifications: { material: "Steel", boltLength: "25mm" }
      },
      {
        id: randomUUID(),
        name: "Security Deadbolt Pro",
        description: "High-security deadbolt with advanced features",
        category: "Deadbolt",
        finish: "Black",
        specifications: { material: "Hardened Steel", boltLength: "32mm" }
      },
      {
        id: randomUUID(),
        name: "Antique Style",
        description: "Traditional antique-style mortice lock",
        category: "Antique",
        finish: "Antique Bronze",
        specifications: { material: "Brass", style: "Victorian" }
      }
    ];

    // Create default customers
    const customers = [
      {
        id: randomUUID(),
        name: "ABC Construction Ltd",
        location: "Mumbai, Maharashtra",
        contact: "+91 98765 43210",
        email: "orders@abcconstruction.com",
        createdAt: new Date()
      },
      {
        id: randomUUID(),
        name: "XYZ Builders",
        location: "Delhi, NCR",
        contact: "+91 87654 32109",
        email: "procurement@xyzbuilders.in",
        createdAt: new Date()
      },
      {
        id: randomUUID(),
        name: "Modern Homes Pvt Ltd",
        location: "Bangalore, Karnataka",
        contact: "+91 76543 21098",
        email: "purchase@modernhomes.co.in",
        createdAt: new Date()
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
        rejectedStock: 0,
        lastUpdated: new Date()
      };
      this.castingInventory.set(inventory.id, inventory);
    });

    customers.forEach(customer => {
      this.customers.set(customer.id, customer);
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

  async updateCastingInventory(id: string, updateData: Partial<CastingInventory>): Promise<CastingInventory | undefined> {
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

  async reprocessRejectedToCasting(data: ReprocessRejected): Promise<CastingInventory | undefined> {
    const inventory = Array.from(this.castingInventory.values()).find(inv => inv.designId === data.designId);
    if (!inventory) return undefined;

    // Add rejected quantity back to casting stock for reprocessing
    const updated = {
      ...inventory,
      stockQuantity: inventory.stockQuantity + data.rejectedQuantity,
      rejectedStock: inventory.rejectedStock + data.rejectedQuantity,
      lastUpdated: new Date()
    };

    this.castingInventory.set(inventory.id, updated);
    return updated;
  }

  // Customers
  async getCustomers(): Promise<Customer[]> {
    return Array.from(this.customers.values());
  }

  async getCustomer(id: string): Promise<Customer | undefined> {
    return this.customers.get(id);
  }

  async createCustomer(insertCustomer: InsertCustomer): Promise<Customer> {
    const id = randomUUID();
    const customer: Customer = { 
      ...insertCustomer, 
      id,
      createdAt: new Date()
    };
    this.customers.set(id, customer);
    return customer;
  }

  async updateCustomer(id: string, updateData: Partial<InsertCustomer>): Promise<Customer | undefined> {
    const existing = this.customers.get(id);
    if (!existing) return undefined;
    
    const updated = { ...existing, ...updateData };
    this.customers.set(id, updated);
    return updated;
  }

  async deleteCustomer(id: string): Promise<boolean> {
    return this.customers.delete(id);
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

  async getOrdersByDesignAndStage(designId: string, stage: string): Promise<Order[]> {
    return Array.from(this.orders.values()).filter(order => 
      order.designId === designId && order.currentStage === stage
    );
  }

  async batchUpdateOrders(update: BatchUpdateOrders): Promise<Order[]> {
    const eligibleOrders = await this.getOrdersByDesignAndStage(update.designId, 
      this.getCurrentStageForBatch(update.newStage));
    
    if (eligibleOrders.length === 0) {
      return [];
    }

    // Sort orders by creation date to process older orders first
    eligibleOrders.sort((a, b) => new Date(a.orderDate).getTime() - new Date(b.orderDate).getTime());
    
    let remainingQuantity = update.totalProcessedQuantity;
    let remainingRejected = update.rejectedQuantity;
    const updatedOrders: Order[] = [];

    for (const order of eligibleOrders) {
      if (remainingQuantity <= 0) break;

      const processableQuantity = Math.min(remainingQuantity, order.currentQuantity);
      const orderRejected = Math.min(remainingRejected, processableQuantity);
      const orderQuantityOut = processableQuantity - orderRejected;

      // Update this order using the existing updateOrderStage logic
      const updatedOrder = await this.updateOrderStage({
        orderId: order.id,
        newStage: update.newStage,
        quantityOut: orderQuantityOut,
        rejectedQuantity: orderRejected,
        notes: update.notes
      });

      if (updatedOrder) {
        updatedOrders.push(updatedOrder);
        remainingQuantity -= processableQuantity;
        remainingRejected -= orderRejected;
      }
    }

    return updatedOrders;
  }

  private getCurrentStageForBatch(newStage: string): string {
    const stages = ["casting_check", "polishing", "electroplating", "lacquer", "assembly", "dispatch", "completed"];
    const newStageIndex = stages.indexOf(newStage);
    return newStageIndex > 0 ? stages[newStageIndex - 1] : "casting_check";
  }
}

export const storage = new MemStorage();
