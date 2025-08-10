import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { insertOrderSchema, type InsertOrder, type Design, type Customer } from "@shared/schema";
import { useLocation } from "wouter";
import { Plus } from "lucide-react";

export default function NewOrder() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [, setLocation] = useLocation();

  const { data: designs = [], isLoading: designsLoading } = useQuery<Design[]>({
    queryKey: ["/api/designs"],
  });

  const { data: customers = [], isLoading: customersLoading } = useQuery<Customer[]>({
    queryKey: ["/api/customers"],
  });

  const form = useForm<InsertOrder>({
    resolver: zodResolver(insertOrderSchema),
    defaultValues: {
      customerName: "",
      customerLocation: "",
      customerContact: "",
      designId: "",
      originalQuantity: 1,
      currentStage: "casting_check",
    },
  });

  const createOrderMutation = useMutation({
    mutationFn: async (data: InsertOrder) => {
      return apiRequest("POST", "/api/orders", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/orders"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard"] });
      toast({
        title: "Order Created",
        description: "New order has been created successfully.",
      });
      setLocation("/orders");
    },
    onError: () => {
      toast({
        title: "Order Creation Failed",
        description: "Failed to create order. Please try again.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: InsertOrder) => {
    createOrderMutation.mutate(data);
  };

  return (
    <>
      {/* Header */}
      <header className="bg-surface shadow-sm border-b border-gray-200 px-4 sm:px-6 py-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-secondary">Create New Order</h2>
          <p className="text-gray-600 mt-1 text-sm sm:text-base">Add a new manufacturing order to the system</p>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto p-4 sm:p-6">
        <div className="max-w-2xl mx-auto">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Plus className="mr-2" size={20} />
                Order Information
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                  {/* Customer Information */}
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold text-secondary">Customer Details</h3>
                    
                    <FormField
                      control={form.control}
                      name="customerName"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Customer *</FormLabel>
                          <Select 
                            onValueChange={(value) => {
                              const customer = customers.find(c => c.name === value);
                              if (customer) {
                                field.onChange(value);
                                form.setValue("customerLocation", customer.location || "");
                                form.setValue("customerContact", customer.contact || "");
                              }
                            }} 
                            defaultValue={field.value}
                          >
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select a customer" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {customers.map((customer) => (
                                <SelectItem key={customer.id} value={customer.name}>
                                  {customer.name}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="customerLocation"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Location</FormLabel>
                          <FormControl>
                            <Input placeholder="Auto-filled from customer" {...field} disabled />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="customerContact"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Contact Number</FormLabel>
                          <FormControl>
                            <Input placeholder="Auto-filled from customer" {...field} disabled />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  {/* Product Information */}
                  <div className="space-y-4 border-t pt-6">
                    <h3 className="text-lg font-semibold text-secondary">Product Details</h3>
                    
                    <FormField
                      control={form.control}
                      name="designId"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Design *</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select a design" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {designsLoading ? (
                                <SelectItem value="loading" disabled>Loading designs...</SelectItem>
                              ) : designs.length === 0 ? (
                                <SelectItem value="empty" disabled>No designs available</SelectItem>
                              ) : (
                                designs.map((design) => (
                                  <SelectItem key={design.id} value={design.id}>
                                    {design.name} - {design.category}
                                  </SelectItem>
                                ))
                              )}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="originalQuantity"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Quantity (sets) *</FormLabel>
                          <FormControl>
                            <Input 
                              type="number" 
                              min="1"
                              placeholder="Enter quantity"
                              {...field}
                              onChange={(e) => field.onChange(parseInt(e.target.value) || 1)}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  {/* Action Buttons */}
                  <div className="flex justify-end space-x-4 pt-6 border-t">
                    <Button 
                      type="button" 
                      variant="outline" 
                      onClick={() => setLocation("/orders")}
                    >
                      Cancel
                    </Button>
                    <Button 
                      type="submit" 
                      disabled={createOrderMutation.isPending}
                      className="bg-primary hover:bg-primary-dark"
                    >
                      {createOrderMutation.isPending ? "Creating..." : "Create Order"}
                    </Button>
                  </div>
                </form>
              </Form>
            </CardContent>
          </Card>

          {/* Design Preview */}
          {form.watch("designId") && (
            <Card className="mt-6">
              <CardHeader>
                <CardTitle>Selected Design Details</CardTitle>
              </CardHeader>
              <CardContent>
                {(() => {
                  const selectedDesign = designs.find(d => d.id === form.watch("designId"));
                  return selectedDesign ? (
                    <div className="space-y-2">
                      <p><span className="font-medium">Name:</span> {selectedDesign.name}</p>
                      <p><span className="font-medium">Category:</span> {selectedDesign.category}</p>
                      <p><span className="font-medium">Description:</span> {selectedDesign.description}</p>
                      {selectedDesign.specifications && (
                        <div>
                          <span className="font-medium">Specifications:</span>
                          <ul className="list-disc list-inside ml-4 mt-1">
                            {Object.entries(selectedDesign.specifications).map(([key, value]) => (
                              <li key={key} className="text-sm text-gray-600">
                                {key}: {String(value)}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  ) : null;
                })()}
              </CardContent>
            </Card>
          )}
        </div>
      </main>
    </>
  );
}
