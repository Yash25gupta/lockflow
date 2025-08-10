import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Palette, Plus, Edit, Trash2, Package, AlertTriangle } from "lucide-react";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { insertDesignSchema, type InsertDesign, type Design, type CastingInventory } from "@shared/schema";

export default function DesignCatalog() {
  const [selectedDesign, setSelectedDesign] = useState<Design | null>(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: designs = [], isLoading: designsLoading } = useQuery<Design[]>({
    queryKey: ["/api/designs"],
  });

  const { data: inventory = [] } = useQuery<CastingInventory[]>({
    queryKey: ["/api/casting-inventory"],
  });

  const form = useForm<InsertDesign>({
    resolver: zodResolver(insertDesignSchema),
    defaultValues: {
      name: "",
      description: "",
      category: "",
      finish: "Standard",
      specifications: {},
    },
  });

  const createDesignMutation = useMutation({
    mutationFn: async (data: InsertDesign) => {
      return apiRequest("POST", "/api/designs", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/designs"] });
      toast({
        title: "Design Created",
        description: "New design has been added to the catalog.",
      });
      setIsCreateModalOpen(false);
      form.reset();
    },
    onError: () => {
      toast({
        title: "Creation Failed",
        description: "Failed to create design. Please try again.",
        variant: "destructive",
      });
    },
  });

  const updateDesignMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<InsertDesign> }) => {
      return apiRequest("PUT", `/api/designs/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/designs"] });
      toast({
        title: "Design Updated",
        description: "Design has been updated successfully.",
      });
      setIsEditModalOpen(false);
      setSelectedDesign(null);
      form.reset();
    },
    onError: () => {
      toast({
        title: "Update Failed",
        description: "Failed to update design. Please try again.",
        variant: "destructive",
      });
    },
  });

  const deleteDesignMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest("DELETE", `/api/designs/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/designs"] });
      toast({
        title: "Design Deleted",
        description: "Design has been removed from the catalog.",
      });
    },
    onError: () => {
      toast({
        title: "Delete Failed",
        description: "Failed to delete design. Please try again.",
        variant: "destructive",
      });
    },
  });

  const getInventoryForDesign = (designId: string) => {
    return inventory.find(inv => inv.designId === designId);
  };

  const getStockStatus = (designId: string) => {
    const inv = getInventoryForDesign(designId);
    if (!inv) return { status: "no-inventory", label: "No Inventory", color: "bg-gray-100 text-gray-800" };
    
    const availableStock = inv.stockQuantity - inv.reservedQuantity;
    if (availableStock <= 0) return { status: "out-of-stock", label: "Out of Stock", color: "bg-red-100 text-red-800" };
    if (availableStock <= inv.reorderLevel) return { status: "low-stock", label: "Low Stock", color: "bg-yellow-100 text-yellow-800" };
    return { status: "in-stock", label: "In Stock", color: "bg-green-100 text-green-800" };
  };

  const onSubmit = (data: InsertDesign) => {
    // Parse specifications from JSON string if it's a string
    const specifications = typeof data.specifications === 'string' 
      ? JSON.parse(data.specifications || '{}')
      : data.specifications || {};

    const formData = { ...data, specifications };

    if (selectedDesign) {
      updateDesignMutation.mutate({ id: selectedDesign.id, data: formData });
    } else {
      createDesignMutation.mutate(formData);
    }
  };

  const handleEdit = (design: Design) => {
    setSelectedDesign(design);
    form.reset({
      name: design.name,
      description: design.description || "",
      category: design.category,
      specifications: design.specifications,
    });
    setIsEditModalOpen(true);
  };

  const handleDelete = (design: Design) => {
    if (window.confirm(`Are you sure you want to delete "${design.name}"? This action cannot be undone.`)) {
      deleteDesignMutation.mutate(design.id);
    }
  };

  const categories = [...new Set(designs.map(d => d.category))];

  return (
    <>
      {/* Header */}
      <header className="bg-surface shadow-sm border-b border-gray-200 px-4 sm:px-6 py-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-3 sm:space-y-0">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-secondary">Design Catalog</h2>
            <p className="text-gray-600 mt-1 text-sm sm:text-base">Manage mortice lock designs and specifications</p>
          </div>
          <Dialog open={isCreateModalOpen} onOpenChange={setIsCreateModalOpen}>
            <DialogTrigger asChild>
              <Button className="bg-primary hover:bg-primary-dark text-white">
                <Plus className="mr-2" size={16} />
                Add Design
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Create New Design</DialogTitle>
              </DialogHeader>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                  <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Design Name *</FormLabel>
                        <FormControl>
                          <Input placeholder="Enter design name" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="category"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Category *</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g., Lever Handle, Deadbolt" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="finish"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Finish *</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select finish type" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="Standard">Standard</SelectItem>
                            <SelectItem value="Chrome">Chrome</SelectItem>
                            <SelectItem value="Nickel">Nickel</SelectItem>
                            <SelectItem value="Black">Black</SelectItem>
                            <SelectItem value="Antique Bronze">Antique Bronze</SelectItem>
                            <SelectItem value="Brass">Brass</SelectItem>
                            <SelectItem value="Satin Nickel">Satin Nickel</SelectItem>
                            <SelectItem value="Oil Rubbed Bronze">Oil Rubbed Bronze</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="description"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Description</FormLabel>
                        <FormControl>
                          <Textarea 
                            placeholder="Design description and features"
                            rows={3}
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="flex justify-end space-x-3 pt-4">
                    <Button 
                      type="button" 
                      variant="outline"
                      onClick={() => setIsCreateModalOpen(false)}
                    >
                      Cancel
                    </Button>
                    <Button 
                      type="submit" 
                      disabled={createDesignMutation.isPending}
                      className="bg-primary hover:bg-primary-dark"
                    >
                      {createDesignMutation.isPending ? "Creating..." : "Create Design"}
                    </Button>
                  </div>
                </form>
              </Form>
            </DialogContent>
          </Dialog>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto p-6">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="p-3 bg-blue-100 rounded-lg">
                  <Palette className="text-primary" size={20} />
                </div>
                <div className="ml-4">
                  <p className="text-sm text-gray-600">Total Designs</p>
                  <p className="text-2xl font-bold text-secondary">{designs.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="p-3 bg-green-100 rounded-lg">
                  <Package className="text-success" size={20} />
                </div>
                <div className="ml-4">
                  <p className="text-sm text-gray-600">Categories</p>
                  <p className="text-2xl font-bold text-secondary">{categories.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="p-3 bg-green-100 rounded-lg">
                  <Package className="text-success" size={20} />
                </div>
                <div className="ml-4">
                  <p className="text-sm text-gray-600">In Stock</p>
                  <p className="text-2xl font-bold text-secondary">
                    {designs.filter(d => getStockStatus(d.id).status === "in-stock").length}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="p-3 bg-red-100 rounded-lg">
                  <AlertTriangle className="text-error" size={20} />
                </div>
                <div className="ml-4">
                  <p className="text-sm text-gray-600">Low/Out Stock</p>
                  <p className="text-2xl font-bold text-secondary">
                    {designs.filter(d => {
                      const status = getStockStatus(d.id).status;
                      return status === "low-stock" || status === "out-of-stock";
                    }).length}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Designs Grid */}
        {designsLoading ? (
          <div className="text-center py-8 text-gray-500">Loading designs...</div>
        ) : designs.length === 0 ? (
          <Card>
            <CardContent className="text-center py-12">
              <Palette className="mx-auto h-12 w-12 text-gray-400 mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No designs found</h3>
              <p className="text-gray-500 mb-4">Get started by creating your first mortice lock design.</p>
              <Button 
                onClick={() => setIsCreateModalOpen(true)}
                className="bg-primary hover:bg-primary-dark"
              >
                <Plus className="mr-2" size={16} />
                Add First Design
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {designs.map((design) => {
              const stockStatus = getStockStatus(design.id);
              const inv = getInventoryForDesign(design.id);

              return (
                <Card key={design.id} className="hover:shadow-md transition-shadow">
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <CardTitle className="text-lg">{design.name}</CardTitle>
                        <p className="text-sm text-gray-600 mt-1">{design.category}</p>
                        <p className="text-xs text-gray-500 mt-1">Finish: {design.finish}</p>
                      </div>
                      <Badge className={stockStatus.color}>
                        {stockStatus.label}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-gray-600 mb-4 line-clamp-3">
                      {design.description || "No description available"}
                    </p>

                    {/* Specifications */}
                    {design.specifications && Object.keys(design.specifications).length > 0 && (
                      <div className="mb-4">
                        <h4 className="text-sm font-medium text-secondary mb-2">Specifications</h4>
                        <div className="space-y-1">
                          {Object.entries(design.specifications).slice(0, 3).map(([key, value]) => (
                            <div key={key} className="flex justify-between text-xs">
                              <span className="text-gray-600 capitalize">{key}:</span>
                              <span className="text-secondary">{String(value)}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Stock Info */}
                    {inv && (
                      <div className="mb-4 p-3 bg-gray-50 rounded-lg">
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-600">Stock:</span>
                          <span className="font-medium">{inv.stockQuantity - inv.reservedQuantity} available</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-600">Reserved:</span>
                          <span className="font-medium">{inv.reservedQuantity}</span>
                        </div>
                      </div>
                    )}

                    {/* Actions */}
                    <div className="flex space-x-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleEdit(design)}
                        className="flex-1"
                      >
                        <Edit className="mr-1" size={14} />
                        Edit
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDelete(design)}
                        className="text-red-600 hover:text-red-700 hover:bg-red-50"
                      >
                        <Trash2 size={14} />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </main>

      {/* Edit Modal */}
      <Dialog open={isEditModalOpen} onOpenChange={setIsEditModalOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Edit Design</DialogTitle>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Design Name *</FormLabel>
                    <FormControl>
                      <Input placeholder="Enter design name" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="category"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Category *</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., Lever Handle, Deadbolt" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Description</FormLabel>
                    <FormControl>
                      <Textarea 
                        placeholder="Design description and features"
                        rows={3}
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="flex justify-end space-x-3 pt-4">
                <Button 
                  type="button" 
                  variant="outline"
                  onClick={() => {
                    setIsEditModalOpen(false);
                    setSelectedDesign(null);
                    form.reset();
                  }}
                >
                  Cancel
                </Button>
                <Button 
                  type="submit" 
                  disabled={updateDesignMutation.isPending}
                  className="bg-primary hover:bg-primary-dark"
                >
                  {updateDesignMutation.isPending ? "Updating..." : "Update Design"}
                </Button>
              </div>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </>
  );
}
