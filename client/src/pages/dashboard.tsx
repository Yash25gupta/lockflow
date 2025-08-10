import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  ShoppingCart, 
  Clock, 
  CheckCircle, 
  AlertTriangle,
  Eye,
  Edit,
  Search,
  Plus,
  User
} from "lucide-react";
import { Link } from "wouter";
import WorkflowStage from "@/components/workflow-stage";
import OrderDetailModal from "@/components/order-detail-modal";
import { useState } from "react";
import type { Order, Design } from "@shared/schema";

export default function Dashboard() {
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [stageFilter, setStageFilter] = useState("all");

  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ["/api/dashboard/stats"],
  });

  const { data: workflow, isLoading: workflowLoading } = useQuery({
    queryKey: ["/api/dashboard/workflow"],
  });

  const { data: orders = [], isLoading: ordersLoading } = useQuery<Order[]>({
    queryKey: ["/api/orders"],
  });

  const { data: designs = [] } = useQuery<Design[]>({
    queryKey: ["/api/designs"],
  });

  const filteredOrders = orders.filter(order => {
    const matchesSearch = order.orderNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         order.customerName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStage = stageFilter === "all" || order.currentStage === stageFilter;
    const isActive = order.currentStage !== "completed";
    return matchesSearch && matchesStage && isActive;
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
    return currentIndex >= 0 ? ((currentIndex + 1) / stages.length) * 100 : 0;
  };

  return (
    <>
      {/* Header */}
      <header className="bg-surface shadow-sm border-b border-gray-200 px-4 sm:px-6 py-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-3 sm:space-y-0">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-secondary">Production Dashboard</h2>
            <p className="text-gray-600 mt-1 text-sm sm:text-base">Monitor your mortice lock manufacturing workflow</p>
          </div>
          <div className="flex items-center justify-between sm:justify-end space-x-4">
            <Link href="/new-order">
              <Button className="bg-primary hover:bg-primary-dark text-white">
                <Plus className="mr-2" size={16} />
                <span className="hidden sm:inline">New Order</span>
                <span className="sm:hidden">New</span>
              </Button>
            </Link>
            <div className="hidden sm:flex items-center space-x-2 text-gray-600">
              <User size={20} />
              <span>Admin User</span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto p-4 sm:p-6">
        {/* Stats Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-6 sm:mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="p-3 bg-blue-100 rounded-lg">
                  <ShoppingCart className="text-primary" size={20} />
                </div>
                <div className="ml-4">
                  <p className="text-sm text-gray-600">Active Orders</p>
                  <p className="text-2xl font-bold text-secondary">
                    {statsLoading ? "..." : stats?.activeOrders || 0}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="p-3 bg-orange-100 rounded-lg">
                  <Clock className="text-warning" size={20} />
                </div>
                <div className="ml-4">
                  <p className="text-sm text-gray-600">In Production</p>
                  <p className="text-2xl font-bold text-secondary">
                    {statsLoading ? "..." : stats?.inProduction || 0}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="p-3 bg-green-100 rounded-lg">
                  <CheckCircle className="text-success" size={20} />
                </div>
                <div className="ml-4">
                  <p className="text-sm text-gray-600">Completed Today</p>
                  <p className="text-2xl font-bold text-secondary">
                    {statsLoading ? "..." : stats?.completedToday || 0}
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
                  <p className="text-sm text-gray-600">Rejection Rate</p>
                  <p className="text-2xl font-bold text-secondary">
                    {statsLoading ? "..." : stats?.rejectionRate || "0.0%"}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
          {/* Workflow Visualization */}
          <div className="lg:col-span-2">
            <Card>
              <CardContent className="p-6">
                <h3 className="text-lg font-semibold text-secondary mb-6">Production Workflow Overview</h3>
                
                <div className="space-y-4">
                  <WorkflowStage
                    step={1}
                    title="Casting Check"
                    description="Verify casting availability in stock"
                    count={workflowLoading ? 0 : workflow?.casting?.queue || 0}
                    countLabel="Current Queue"
                    color="bg-primary"
                  />
                  
                  <WorkflowStage
                    step={2}
                    title="Polishing"
                    description="Surface preparation and polishing"
                    count={workflowLoading ? 0 : workflow?.polishing?.inProgress || 0}
                    countLabel="In Progress"
                    color="bg-warning"
                  />
                  
                  <WorkflowStage
                    step={3}
                    title="Electroplating"
                    description="Metal coating application"
                    count={workflowLoading ? 0 : workflow?.electroplating?.inProgress || 0}
                    countLabel="In Progress"
                    color="bg-warning"
                  />
                  
                  <WorkflowStage
                    step={4}
                    title="Lacquer"
                    description="Protective coating application"
                    count={workflowLoading ? 0 : workflow?.lacquer?.inProgress || 0}
                    countLabel="In Progress"
                    color="bg-warning"
                  />
                  
                  <WorkflowStage
                    step={5}
                    title="Assembly"
                    description="Final component assembly"
                    count={workflowLoading ? 0 : workflow?.assembly?.inProgress || 0}
                    countLabel="In Progress"
                    color="bg-warning"
                  />
                  
                  <WorkflowStage
                    step={6}
                    title="Dispatch"
                    description="Quality check and shipping"
                    count={workflowLoading ? 0 : workflow?.dispatch?.ready || 0}
                    countLabel="Ready to Ship"
                    color="bg-success"
                  />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Recent Orders */}
          <div>
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-lg font-semibold text-secondary">Recent Orders</h3>
                  <Link href="/orders">
                    <Button variant="ghost" size="sm" className="text-primary hover:text-primary-dark">
                      View All
                    </Button>
                  </Link>
                </div>
                
                <div className="space-y-4">
                  {ordersLoading ? (
                    <div className="text-gray-500">Loading orders...</div>
                  ) : orders.slice(0, 3).map((order) => (
                    <div key={order.id} className="border border-gray-200 rounded-lg p-4">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-medium text-secondary">{order.orderNumber}</span>
                        <Badge className={getStageColor(order.currentStage)}>
                          {getStageDisplay(order.currentStage)}
                        </Badge>
                      </div>
                      <p className="text-sm text-gray-600 mb-1">{order.customerName}</p>
                      <p className="text-sm text-gray-600 mb-2">{getDesignName(order.designId)}</p>
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Qty: {order.currentQuantity} sets</span>
                        <span className="text-gray-600">Stage: {getStageDisplay(order.currentStage)}</span>
                      </div>
                    </div>
                  ))}
                  
                  {orders.length === 0 && !ordersLoading && (
                    <div className="text-gray-500 text-center py-4">
                      No orders found. <Link href="/new-order" className="text-primary hover:underline">Create your first order</Link>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Orders Table */}
        <Card className="mt-6 sm:mt-8">
          <div className="p-4 sm:p-6 border-b border-gray-200">
            <div className="flex flex-col space-y-4 sm:space-y-0 sm:flex-row sm:items-center sm:justify-between">
              <h3 className="text-lg font-semibold text-secondary">Active Production Orders</h3>
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center space-y-2 sm:space-y-0 sm:space-x-4">
                <div className="relative">
                  <Input
                    type="text"
                    placeholder="Search orders..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 pr-4 py-2 w-full sm:w-auto"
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
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
          
          {/* Mobile View - Cards */}
          <div className="block sm:hidden">
            <div className="space-y-4 p-4">
              {filteredOrders.map((order) => (
                <div key={order.id} className="border border-gray-200 rounded-lg p-4 bg-white">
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
                </div>
              ))}
            </div>
          </div>

          {/* Desktop View - Table */}
          <div className="hidden sm:block overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Order ID</th>
                  <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Customer</th>
                  <th className="hidden lg:table-cell px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Design</th>
                  <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Quantity</th>
                  <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Stage</th>
                  <th className="hidden lg:table-cell px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Progress</th>
                  <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredOrders.map((order) => (
                  <tr key={order.id}>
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
                ))}
              </tbody>
            </table>
            
            {filteredOrders.length === 0 && !ordersLoading && (
              <div className="text-center py-8 text-gray-500">
                No active orders match your search criteria.
              </div>
            )}
          </div>
        </Card>
      </main>

      {/* Order Detail Modal */}
      {selectedOrderId && (
        <OrderDetailModal
          orderId={selectedOrderId}
          onClose={() => setSelectedOrderId(null)}
        />
      )}
    </>
  );
}
