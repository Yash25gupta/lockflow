import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Warehouse, AlertTriangle, Edit, Plus, RotateCcw } from "lucide-react";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { reprocessRejectedSchema, type CastingInventory, type Design, type ReprocessRejected } from "@shared/schema";

export default function CastingInventory() {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValues, setEditValues] = useState<{ stockQuantity: number; reorderLevel: number }>({
    stockQuantity: 0,
    reorderLevel: 0
  });
  const [isReprocessModalOpen, setIsReprocessModalOpen] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: inventory = [], isLoading: inventoryLoading } = useQuery<CastingInventory[]>({
    queryKey: ["/api/casting-inventory"],
  });

  const { data: designs = [] } = useQuery<Design[]>({
    queryKey: ["/api/designs"],
  });

  const updateInventoryMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<CastingInventory> }) => {
      return apiRequest("PUT", `/api/casting-inventory/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/casting-inventory"] });
      toast({
        title: "Inventory Updated",
        description: "Casting inventory has been updated successfully.",
      });
      setEditingId(null);
    },
    onError: () => {
      toast({
        title: "Update Failed",
        description: "Failed to update inventory. Please try again.",
        variant: "destructive",
      });
    },
  });

  const reprocessRejectedForm = useForm<ReprocessRejected>({
    resolver: zodResolver(reprocessRejectedSchema),
    defaultValues: {
      designId: "",
      rejectedQuantity: 1,
      notes: "",
    },
  });

  const reprocessRejectedMutation = useMutation({
    mutationFn: async (data: ReprocessRejected) => {
      return apiRequest("POST", "/api/casting-inventory/reprocess", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/casting-inventory"] });
      toast({
        title: "Rejected Stock Reprocessed",
        description: "Rejected stock has been added back to casting inventory for reprocessing.",
      });
      setIsReprocessModalOpen(false);
      reprocessRejectedForm.reset();
    },
    onError: () => {
      toast({
        title: "Reprocessing Failed",
        description: "Failed to reprocess rejected stock. Please try again.",
        variant: "destructive",
      });
    },
  });

  const getDesignInfo = (designId: string) => {
    return designs.find(d => d.id === designId);
  };

  const handleEditStart = (item: CastingInventory) => {
    setEditingId(item.id);
    setEditValues({
      stockQuantity: item.stockQuantity,
      reorderLevel: item.reorderLevel
    });
  };

  const handleEditSave = (id: string) => {
    updateInventoryMutation.mutate({
      id,
      data: editValues
    });
  };

  const handleEditCancel = () => {
    setEditingId(null);
    setEditValues({ stockQuantity: 0, reorderLevel: 0 });
  };

  const onReprocessSubmit = (data: ReprocessRejected) => {
    reprocessRejectedMutation.mutate(data);
  };

  const getStockStatus = (item: CastingInventory) => {
    const availableStock = item.stockQuantity - item.reservedQuantity;
    if (availableStock <= 0) return { status: "out-of-stock", label: "Out of Stock", color: "bg-red-100 text-red-800" };
    if (availableStock <= item.reorderLevel) return { status: "low-stock", label: "Low Stock", color: "bg-yellow-100 text-yellow-800" };
    return { status: "in-stock", label: "In Stock", color: "bg-green-100 text-green-800" };
  };

  const lowStockItems = inventory.filter(item => {
    const availableStock = item.stockQuantity - item.reservedQuantity;
    return availableStock <= item.reorderLevel && availableStock > 0;
  });

  const outOfStockItems = inventory.filter(item => {
    const availableStock = item.stockQuantity - item.reservedQuantity;
    return availableStock <= 0;
  });

  return (
    <>
      {/* Header */}
      <header className="bg-surface shadow-sm border-b border-gray-200 px-4 sm:px-6 py-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-3 sm:space-y-0">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-secondary">Casting Inventory</h2>
            <p className="text-gray-600 mt-1 text-sm sm:text-base">Manage casting stock levels and availability</p>
          </div>
          <div className="flex space-x-3">
            <Dialog open={isReprocessModalOpen} onOpenChange={setIsReprocessModalOpen}>
              <DialogTrigger asChild>
                <Button variant="outline" className="w-full sm:w-auto">
                  <RotateCcw className="mr-2" size={16} />
                  Reprocess Rejected
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-md">
                <DialogHeader>
                  <DialogTitle>Reprocess Rejected Stock</DialogTitle>
                </DialogHeader>
                <Form {...reprocessRejectedForm}>
                  <form onSubmit={reprocessRejectedForm.handleSubmit(onReprocessSubmit)} className="space-y-4">
                    <FormField
                      control={reprocessRejectedForm.control}
                      name="designId"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Design *</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select design" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {designs.map((design) => (
                                <SelectItem key={design.id} value={design.id}>
                                  {design.name} ({design.finish})
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={reprocessRejectedForm.control}
                      name="rejectedQuantity"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Rejected Quantity *</FormLabel>
                          <FormControl>
                            <Input 
                              type="number" 
                              min="1" 
                              placeholder="Enter quantity" 
                              {...field}
                              onChange={(e) => field.onChange(parseInt(e.target.value))}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={reprocessRejectedForm.control}
                      name="notes"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Notes</FormLabel>
                          <FormControl>
                            <Textarea 
                              placeholder="Optional notes about the rejection reason"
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
                        onClick={() => setIsReprocessModalOpen(false)}
                      >
                        Cancel
                      </Button>
                      <Button 
                        type="submit" 
                        disabled={reprocessRejectedMutation.isPending}
                        className="bg-primary hover:bg-primary-dark"
                      >
                        {reprocessRejectedMutation.isPending ? "Processing..." : "Reprocess Stock"}
                      </Button>
                    </div>
                  </form>
                </Form>
              </DialogContent>
            </Dialog>
            
            <Button className="bg-primary hover:bg-primary-dark text-white w-full sm:w-auto">
              <Plus className="mr-2" size={16} />
              Order Casting
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto p-4 sm:p-6">
        {/* Alerts */}
        {outOfStockItems.length > 0 && (
          <Alert className="mb-6 border-red-200 bg-red-50">
            <AlertTriangle className="h-4 w-4 text-red-600" />
            <AlertDescription className="text-red-800">
              <strong>Critical:</strong> {outOfStockItems.length} design(s) are out of stock and need immediate attention.
            </AlertDescription>
          </Alert>
        )}

        {lowStockItems.length > 0 && (
          <Alert className="mb-6 border-yellow-200 bg-yellow-50">
            <AlertTriangle className="h-4 w-4 text-yellow-600" />
            <AlertDescription className="text-yellow-800">
              <strong>Warning:</strong> {lowStockItems.length} design(s) have low stock levels and should be reordered soon.
            </AlertDescription>
          </Alert>
        )}

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="p-3 bg-blue-100 rounded-lg">
                  <Warehouse className="text-primary" size={20} />
                </div>
                <div className="ml-4">
                  <p className="text-sm text-gray-600">Total Designs</p>
                  <p className="text-2xl font-bold text-secondary">{inventory.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="p-3 bg-green-100 rounded-lg">
                  <Warehouse className="text-success" size={20} />
                </div>
                <div className="ml-4">
                  <p className="text-sm text-gray-600">In Stock</p>
                  <p className="text-2xl font-bold text-secondary">
                    {inventory.filter(item => {
                      const available = item.stockQuantity - item.reservedQuantity;
                      return available > item.reorderLevel;
                    }).length}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="p-3 bg-yellow-100 rounded-lg">
                  <AlertTriangle className="text-warning" size={20} />
                </div>
                <div className="ml-4">
                  <p className="text-sm text-gray-600">Low Stock</p>
                  <p className="text-2xl font-bold text-secondary">{lowStockItems.length}</p>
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
                  <p className="text-sm text-gray-600">Out of Stock</p>
                  <p className="text-2xl font-bold text-secondary">{outOfStockItems.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Inventory Table */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Warehouse className="mr-2" size={20} />
              Casting Stock Levels
            </CardTitle>
          </CardHeader>
          <CardContent>
            {inventoryLoading ? (
              <div className="text-center py-8 text-gray-500">Loading inventory...</div>
            ) : inventory.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                No casting inventory found. Add designs to get started.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Design</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Category</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Stock Quantity</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Reserved</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Available</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Rejected Stock</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Reorder Level</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Last Updated</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {inventory.map((item) => {
                      const design = getDesignInfo(item.designId);
                      const stockStatus = getStockStatus(item);
                      const availableStock = item.stockQuantity - item.reservedQuantity;
                      const isEditing = editingId === item.id;

                      return (
                        <tr key={item.id} className="hover:bg-gray-50">
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm font-medium text-secondary">{design?.name || "Unknown Design"}</div>
                            <div className="text-sm text-gray-500">{design?.description}</div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {design?.category || "-"}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            {isEditing ? (
                              <Input
                                type="number"
                                value={editValues.stockQuantity}
                                onChange={(e) => setEditValues(prev => ({ ...prev, stockQuantity: parseInt(e.target.value) || 0 }))}
                                className="w-20"
                                min="0"
                              />
                            ) : (
                              <span className="text-sm text-secondary">{item.stockQuantity}</span>
                            )}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {item.reservedQuantity}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`text-sm font-medium ${availableStock <= 0 ? 'text-red-600' : availableStock <= item.reorderLevel ? 'text-yellow-600' : 'text-green-600'}`}>
                              {availableStock}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-orange-600 font-medium">
                            {item.rejectedStock || 0}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            {isEditing ? (
                              <Input
                                type="number"
                                value={editValues.reorderLevel}
                                onChange={(e) => setEditValues(prev => ({ ...prev, reorderLevel: parseInt(e.target.value) || 0 }))}
                                className="w-20"
                                min="0"
                              />
                            ) : (
                              <span className="text-sm text-secondary">{item.reorderLevel}</span>
                            )}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <Badge className={stockStatus.color}>
                              {stockStatus.label}
                            </Badge>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {new Date(item.lastUpdated).toLocaleDateString()}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                            {isEditing ? (
                              <div className="flex space-x-2">
                                <Button
                                  size="sm"
                                  onClick={() => handleEditSave(item.id)}
                                  disabled={updateInventoryMutation.isPending}
                                  className="bg-success hover:bg-green-600 text-white"
                                >
                                  Save
                                </Button>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={handleEditCancel}
                                  disabled={updateInventoryMutation.isPending}
                                >
                                  Cancel
                                </Button>
                              </div>
                            ) : (
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleEditStart(item)}
                                className="text-primary hover:text-primary-dark"
                              >
                                <Edit size={16} />
                              </Button>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      </main>
    </>
  );
}
