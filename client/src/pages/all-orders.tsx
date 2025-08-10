import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Eye, Edit, Search, Plus, List, PackageCheck } from "lucide-react";
import { useState } from "react";
import { Link } from "wouter";
import OrderDetailModal from "@/components/order-detail-modal";
import BatchUpdateModal from "@/components/batch-update-modal";
import type { Order, Design } from "@shared/schema";

export default function AllOrders() {
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [batchUpdateModal, setBatchUpdateModal] = useState<{designId: string, currentStage: string} | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [stageFilter, setStageFilter] = useState("all");
  const [activeTab, setActiveTab] = useState("active");

  const { data: orders = [], isLoading: ordersLoading } = useQuery<Order[]>({
    queryKey: ["/api/orders"],
  });

  const { data: designs = [] } = useQuery<Design[]>({
    queryKey: ["/api/designs"],
  });

  const getDesignName = (designId: string) => {
    const design = designs.find(d => d.id === designId);
    return design?.name || "Unknown Design";
  };

  const getStageDisplay = (stage: string) => {
    const stageMap: Record<string, string> = {
      casting_check: "Casting",
      polishing: "Polishing",
      electroplating: "Electroplating",
      lacquer: "Lacquer",
      assembly: "Assembly",
      dispatch: "Dispatch",
      completed: "Completed"
    };
    return stageMap[stage] || stage;
  };

  const getStageColor = (stage: string) => {
    const colorMap: Record<string, string> = {
      casting_check: "stage-casting",
      polishing: "stage-polishing",
      electroplating: "stage-electroplating",
      lacquer: "stage-lacquer",
      assembly: "stage-assembly",
      dispatch: "stage-dispatch",
      completed: "stage-completed"
    };
    return colorMap[stage] || "bg-gray-100 text-gray-800";
  };

  const calculateProgress = (stage: string) => {
    const stages = ["casting_check", "polishing", "electroplating", "lacquer", "assembly", "dispatch"];
    const currentIndex = stages.indexOf(stage);
    return currentIndex >= 0 ? ((currentIndex + 1) / stages.length) * 100 : stage === "completed" ? 100 : 0;
  };

  const filteredOrders = orders.filter(order => {
    const matchesSearch = order.orderNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         order.customerName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStage = stageFilter === "all" || order.currentStage === stageFilter;
    const matchesTab = activeTab === "active" ? order.currentStage !== "completed" : order.currentStage === "completed";
    
    return matchesSearch && matchesStage && matchesTab;
  });

  const activeOrders = orders.filter(o => o.currentStage !== "completed");
  const completedOrders = orders.filter(o => o.currentStage === "completed");

  // Group orders by design and stage for batch processing
  const getBatchEligibleGroups = () => {
    const groups = new Map<string, {design: Design, stage: string, orders: Order[], totalQuantity: number}>();
    
    activeOrders.forEach(order => {
      const design = designs.find(d => d.id === order.designId);
      if (!design) return;
      
      const key = `${order.designId}-${order.currentStage}`;
      if (!groups.has(key)) {
        groups.set(key, {
          design,
          stage: order.currentStage,
          orders: [],
          totalQuantity: 0
        });
      }
      
      const group = groups.get(key)!;
      group.orders.push(order);
      group.totalQuantity += order.currentQuantity;
    });
    
    // Only return groups with more than 1 order or significant quantity
    return Array.from(groups.values()).filter(group => group.orders.length > 1 || group.totalQuantity >= 10);
  };

  return (
    <>
      {/* Header */}
      <header className="bg-surface shadow-sm border-b border-gray-200 px-4 sm:px-6 py-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-3 sm:space-y-0">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-secondary">All Orders</h2>
            <p className="text-gray-600 mt-1 text-sm sm:text-base">Manage and track all manufacturing orders</p>
          </div>
          <Link href="/new-order">
            <Button className="bg-primary hover:bg-primary-dark text-white w-full sm:w-auto">
              <Plus className="mr-2" size={16} />
              New Order
            </Button>
          </Link>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto p-4 sm:p-6">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4 sm:space-y-6">
          <div className="flex flex-col space-y-4 sm:space-y-0 sm:flex-row sm:items-center sm:justify-between">
            <TabsList className="w-full sm:w-auto">
              <TabsTrigger value="active" className="flex items-center text-xs sm:text-sm">
                <List className="mr-1 sm:mr-2" size={14} />
                Active ({activeOrders.length})
              </TabsTrigger>
              <TabsTrigger value="completed" className="flex items-center text-xs sm:text-sm">
                Completed ({completedOrders.length})
              </TabsTrigger>
            </TabsList>

            {/* Filters */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center space-y-2 sm:space-y-0 sm:space-x-4">
              <div className="relative">
                <Input
                  type="text"
                  placeholder="Search orders..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 pr-4 py-2 w-full sm:w-64"
                />
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
              </div>
              <Select value={stageFilter} onValueChange={setStageFilter}>
                <SelectTrigger className="w-full sm:w-40">
                  <SelectValue placeholder="All Stages" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Stages</SelectItem>
                  <SelectItem value="casting_check">Casting</SelectItem>
                  <SelectItem value="polishing">Polishing</SelectItem>
                  <SelectItem value="electroplating">Electroplating</SelectItem>
                  <SelectItem value="lacquer">Lacquer</SelectItem>
                  <SelectItem value="assembly">Assembly</SelectItem>
                  <SelectItem value="dispatch">Dispatch</SelectItem>
                  {activeTab === "completed" && <SelectItem value="completed">Completed</SelectItem>}
                </SelectContent>
              </Select>
            </div>
          </div>

          <TabsContent value="active" className="space-y-4 sm:space-y-6">
            {/* Batch Processing Section */}
            {getBatchEligibleGroups().length > 0 && (
              <Card className="bg-green-50 border-green-200">
                <CardContent className="p-6">
                  <div className="flex items-center gap-2 mb-4">
                    <PackageCheck className="h-5 w-5 text-green-600" />
                    <h3 className="font-medium text-green-900">Batch Processing Available</h3>
                  </div>
                  <p className="text-green-700 text-sm mb-4">
                    Multiple orders for the same product can be processed together for efficiency.
                  </p>
                  <div className="space-y-3">
                    {getBatchEligibleGroups().map((group, index) => (
                      <div key={index} className="flex items-center justify-between p-3 bg-white rounded-lg border border-green-200">
                        <div>
                          <div className="font-medium">{group.design.name} ({group.design.finish})</div>
                          <div className="text-sm text-gray-600">
                            {group.orders.length} orders in {getStageDisplay(group.stage)} • {group.totalQuantity} total sets
                          </div>
                        </div>
                        <Button
                          size="sm"
                          onClick={() => setBatchUpdateModal({designId: group.design.id, currentStage: group.stage})}
                          className="bg-green-600 hover:bg-green-700"
                        >
                          <PackageCheck size={14} className="mr-1" />
                          Batch Update
                        </Button>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Mobile View - Cards */}
            <div className="block sm:hidden space-y-4">
              {filteredOrders.map((order) => (
                <Card key={order.id} className="p-4">
                  <div className="flex justify-between items-start mb-2">
                    <span className="font-medium text-secondary">{order.orderNumber}</span>
                    <Badge className={getStageColor(order.currentStage)}>
                      {getStageDisplay(order.currentStage)}
                    </Badge>
                  </div>
                  <div className="space-y-1 text-sm">
                    <div className="text-secondary font-medium">{order.customerName}</div>
                    <div className="text-gray-500">{order.customerLocation}</div>
                    <div className="text-gray-600">{getDesignName(order.designId)}</div>
                    <div className="text-gray-600">
                      {order.currentQuantity} / {order.originalQuantity} sets
                      {order.rejectedQuantity > 0 && (
                        <span className="text-red-600 ml-2">({order.rejectedQuantity} rejected)</span>
                      )}
                    </div>
                  </div>
                  <div className="flex justify-end mt-3 space-x-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setSelectedOrderId(order.id)}
                    >
                      <Eye size={14} className="mr-1" />
                      View
                    </Button>
                  </div>
                </Card>
              ))}
            </div>

            {/* Desktop View - Table */}
            <Card className="hidden sm:block">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Order ID</th>
                      <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Customer</th>
                      <th className="hidden lg:table-cell px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Design</th>
                      <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Quantity</th>
                      <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Stage</th>
                      <th className="hidden xl:table-cell px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Progress</th>
                      <th className="hidden lg:table-cell px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Order Date</th>
                      <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {ordersLoading ? (
                      <tr>
                        <td colSpan={8} className="px-6 py-4 text-center text-gray-500">
                          Loading orders...
                        </td>
                      </tr>
                    ) : filteredOrders.length === 0 ? (
                      <tr>
                        <td colSpan={8} className="px-6 py-8 text-center text-gray-500">
                          No orders found matching your criteria.
                        </td>
                      </tr>
                    ) : (
                      filteredOrders.map((order) => (
                        <tr key={order.id} className="hover:bg-gray-50">
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className="text-sm font-medium text-secondary">{order.orderNumber}</span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm text-secondary">{order.customerName}</div>
                            <div className="text-sm text-gray-500">{order.customerLocation}</div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className="text-sm text-secondary">{getDesignName(order.designId)}</span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm text-secondary">
                              {order.currentQuantity} / {order.originalQuantity} sets
                            </div>
                            {order.rejectedQuantity > 0 && (
                              <div className="text-xs text-red-600">{order.rejectedQuantity} rejected</div>
                            )}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <Badge className={getStageColor(order.currentStage)}>
                              {getStageDisplay(order.currentStage)}
                            </Badge>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="w-full bg-gray-200 rounded-full h-2">
                              <div 
                                className="bg-primary h-2 rounded-full" 
                                style={{ width: `${calculateProgress(order.currentStage)}%` }}
                              />
                            </div>
                            <span className="text-xs text-gray-500 mt-1">
                              {order.stageHistory.filter(h => h.endDate).length}/6 stages
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {new Date(order.orderDate).toLocaleDateString()}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => setSelectedOrderId(order.id)}
                              className="text-primary hover:text-primary-dark mr-2"
                            >
                              <Eye size={16} />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="text-warning hover:text-orange-600"
                            >
                              <Edit size={16} />
                            </Button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </Card>
          </TabsContent>

          <TabsContent value="completed" className="space-y-6">
            <Card>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Order ID</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Customer</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Design</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Final Quantity</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Order Date</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Completed Date</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {ordersLoading ? (
                      <tr>
                        <td colSpan={7} className="px-6 py-4 text-center text-gray-500">
                          Loading orders...
                        </td>
                      </tr>
                    ) : filteredOrders.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="px-6 py-8 text-center text-gray-500">
                          No completed orders found.
                        </td>
                      </tr>
                    ) : (
                      filteredOrders.map((order) => (
                        <tr key={order.id} className="hover:bg-gray-50">
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className="text-sm font-medium text-secondary">{order.orderNumber}</span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm text-secondary">{order.customerName}</div>
                            <div className="text-sm text-gray-500">{order.customerLocation}</div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className="text-sm text-secondary">{getDesignName(order.designId)}</span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm text-secondary">
                              {order.currentQuantity} sets delivered
                            </div>
                            {order.rejectedQuantity > 0 && (
                              <div className="text-xs text-red-600">
                                {order.rejectedQuantity} rejected from {order.originalQuantity} original
                              </div>
                            )}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {new Date(order.orderDate).toLocaleDateString()}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {order.completedDate ? new Date(order.completedDate).toLocaleDateString() : "-"}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => setSelectedOrderId(order.id)}
                              className="text-primary hover:text-primary-dark"
                            >
                              <Eye size={16} />
                            </Button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </Card>
          </TabsContent>
        </Tabs>
      </main>

      {/* Order Detail Modal */}
      {selectedOrderId && (
        <OrderDetailModal
          orderId={selectedOrderId}
          onClose={() => setSelectedOrderId(null)}
        />
      )}

      {/* Batch Update Modal */}
      {batchUpdateModal && (
        <BatchUpdateModal
          designId={batchUpdateModal.designId}
          currentStage={batchUpdateModal.currentStage}
          open={!!batchUpdateModal}
          onOpenChange={(open) => !open && setBatchUpdateModal(null)}
        />
      )}
    </>
  );
}
