import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertDesignSchema, insertOrderSchema, insertCastingInventorySchema, insertCustomerSchema, updateOrderStageSchema, reprocessRejectedSchema, batchUpdateOrdersSchema } from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  // Designs
  app.get("/api/designs", async (req, res) => {
    try {
      const designs = await storage.getDesigns();
      res.json(designs);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch designs" });
    }
  });

  app.get("/api/designs/:id", async (req, res) => {
    try {
      const design = await storage.getDesign(req.params.id);
      if (!design) {
        return res.status(404).json({ message: "Design not found" });
      }
      res.json(design);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch design" });
    }
  });

  app.post("/api/designs", async (req, res) => {
    try {
      const validatedData = insertDesignSchema.parse(req.body);
      const design = await storage.createDesign(validatedData);
      res.status(201).json(design);
    } catch (error) {
      res.status(400).json({ message: "Invalid design data" });
    }
  });

  app.put("/api/designs/:id", async (req, res) => {
    try {
      const validatedData = insertDesignSchema.partial().parse(req.body);
      const design = await storage.updateDesign(req.params.id, validatedData);
      if (!design) {
        return res.status(404).json({ message: "Design not found" });
      }
      res.json(design);
    } catch (error) {
      res.status(400).json({ message: "Invalid design data" });
    }
  });

  app.delete("/api/designs/:id", async (req, res) => {
    try {
      const success = await storage.deleteDesign(req.params.id);
      if (!success) {
        return res.status(404).json({ message: "Design not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: "Failed to delete design" });
    }
  });

  // Casting Inventory
  app.get("/api/casting-inventory", async (req, res) => {
    try {
      const inventory = await storage.getCastingInventory();
      res.json(inventory);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch casting inventory" });
    }
  });

  app.get("/api/casting-inventory/design/:designId", async (req, res) => {
    try {
      const inventory = await storage.getCastingInventoryByDesign(req.params.designId);
      if (!inventory) {
        return res.status(404).json({ message: "Inventory not found for this design" });
      }
      res.json(inventory);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch casting inventory" });
    }
  });

  app.post("/api/casting-inventory", async (req, res) => {
    try {
      const validatedData = insertCastingInventorySchema.parse(req.body);
      const inventory = await storage.createCastingInventory(validatedData);
      res.status(201).json(inventory);
    } catch (error) {
      res.status(400).json({ message: "Invalid inventory data" });
    }
  });

  app.put("/api/casting-inventory/:id", async (req, res) => {
    try {
      const validatedData = insertCastingInventorySchema.partial().parse(req.body);
      const inventory = await storage.updateCastingInventory(req.params.id, validatedData);
      if (!inventory) {
        return res.status(404).json({ message: "Inventory not found" });
      }
      res.json(inventory);
    } catch (error) {
      res.status(400).json({ message: "Invalid inventory data" });
    }
  });

  app.post("/api/casting-inventory/reprocess", async (req, res) => {
    try {
      const validatedData = reprocessRejectedSchema.parse(req.body);
      const inventory = await storage.reprocessRejectedToCasting(validatedData);
      if (!inventory) {
        return res.status(404).json({ message: "Design inventory not found" });
      }
      res.json(inventory);
    } catch (error) {
      res.status(400).json({ message: "Invalid reprocess data" });
    }
  });

  // Customers
  app.get("/api/customers", async (req, res) => {
    try {
      const customers = await storage.getCustomers();
      res.json(customers);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch customers" });
    }
  });

  app.get("/api/customers/:id", async (req, res) => {
    try {
      const customer = await storage.getCustomer(req.params.id);
      if (!customer) {
        return res.status(404).json({ message: "Customer not found" });
      }
      res.json(customer);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch customer" });
    }
  });

  app.post("/api/customers", async (req, res) => {
    try {
      const validatedData = insertCustomerSchema.parse(req.body);
      const customer = await storage.createCustomer(validatedData);
      res.status(201).json(customer);
    } catch (error) {
      res.status(400).json({ message: "Invalid customer data" });
    }
  });

  app.put("/api/customers/:id", async (req, res) => {
    try {
      const validatedData = insertCustomerSchema.partial().parse(req.body);
      const customer = await storage.updateCustomer(req.params.id, validatedData);
      if (!customer) {
        return res.status(404).json({ message: "Customer not found" });
      }
      res.json(customer);
    } catch (error) {
      res.status(400).json({ message: "Invalid customer data" });
    }
  });

  app.delete("/api/customers/:id", async (req, res) => {
    try {
      const success = await storage.deleteCustomer(req.params.id);
      if (!success) {
        return res.status(404).json({ message: "Customer not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: "Failed to delete customer" });
    }
  });

  // Orders
  app.get("/api/orders", async (req, res) => {
    try {
      const orders = await storage.getOrders();
      res.json(orders);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch orders" });
    }
  });

  app.get("/api/orders/:id", async (req, res) => {
    try {
      const order = await storage.getOrder(req.params.id);
      if (!order) {
        return res.status(404).json({ message: "Order not found" });
      }
      res.json(order);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch order" });
    }
  });

  app.post("/api/orders", async (req, res) => {
    try {
      const validatedData = insertOrderSchema.parse(req.body);
      const order = await storage.createOrder(validatedData);
      res.status(201).json(order);
    } catch (error) {
      res.status(400).json({ message: "Invalid order data" });
    }
  });

  app.put("/api/orders/:id", async (req, res) => {
    try {
      const validatedData = insertOrderSchema.partial().parse(req.body);
      const order = await storage.updateOrder(req.params.id, validatedData);
      if (!order) {
        return res.status(404).json({ message: "Order not found" });
      }
      res.json(order);
    } catch (error) {
      res.status(400).json({ message: "Invalid order data" });
    }
  });

  app.post("/api/orders/update-stage", async (req, res) => {
    try {
      const validatedData = updateOrderStageSchema.parse(req.body);
      const order = await storage.updateOrderStage(validatedData);
      if (!order) {
        return res.status(404).json({ message: "Order not found" });
      }
      res.json(order);
    } catch (error) {
      res.status(400).json({ message: "Invalid stage update data" });
    }
  });

  app.delete("/api/orders/:id", async (req, res) => {
    try {
      const success = await storage.deleteOrder(req.params.id);
      if (!success) {
        return res.status(404).json({ message: "Order not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: "Failed to delete order" });
    }
  });

  // Batch update orders
  app.post("/api/orders/batch-update", async (req, res) => {
    try {
      const validatedData = batchUpdateOrdersSchema.parse(req.body);
      const updatedOrders = await storage.batchUpdateOrders(validatedData);
      res.json(updatedOrders);
    } catch (error) {
      res.status(400).json({ message: "Invalid batch update data" });
    }
  });

  // Get orders by design and stage for batch preview
  app.get("/api/orders/batch-preview/:designId/:stage", async (req, res) => {
    try {
      const orders = await storage.getOrdersByDesignAndStage(req.params.designId, req.params.stage);
      res.json(orders);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch batch preview" });
    }
  });

  // Dashboard stats
  app.get("/api/dashboard/stats", async (req, res) => {
    try {
      const orders = await storage.getOrders();
      
      const activeOrders = orders.filter(o => o.currentStage !== "completed").length;
      const inProduction = orders.filter(o => 
        o.currentStage !== "completed" && 
        o.currentStage !== "casting_check"
      ).length;
      
      const today = new Date().toDateString();
      const completedToday = orders.filter(o => 
        o.completedDate && new Date(o.completedDate).toDateString() === today
      ).length;
      
      const totalOriginal = orders.reduce((sum, o) => sum + o.originalQuantity, 0);
      const totalRejected = orders.reduce((sum, o) => sum + o.rejectedQuantity, 0);
      const rejectionRate = totalOriginal > 0 ? ((totalRejected / totalOriginal) * 100).toFixed(1) : "0.0";
      
      res.json({
        activeOrders,
        inProduction,
        completedToday,
        rejectionRate: `${rejectionRate}%`
      });
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch dashboard stats" });
    }
  });

  // Workflow stats
  app.get("/api/dashboard/workflow", async (req, res) => {
    try {
      const orders = await storage.getOrders();
      
      const workflow = {
        casting: { queue: orders.filter(o => o.currentStage === "casting_check").length },
        polishing: { inProgress: orders.filter(o => o.currentStage === "polishing").length },
        electroplating: { inProgress: orders.filter(o => o.currentStage === "electroplating").length },
        lacquer: { inProgress: orders.filter(o => o.currentStage === "lacquer").length },
        assembly: { inProgress: orders.filter(o => o.currentStage === "assembly").length },
        dispatch: { ready: orders.filter(o => o.currentStage === "dispatch").length }
      };
      
      res.json(workflow);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch workflow stats" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
