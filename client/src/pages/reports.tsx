import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { BarChart3, TrendingUp, Clock, AlertTriangle, CheckCircle, Package } from "lucide-react";
import type { Order, Design } from "@shared/schema";

export default function Reports() {
  const { data: orders = [], isLoading: ordersLoading } = useQuery<Order[]>({
    queryKey: ["/api/orders"],
  });

  const { data: designs = [] } = useQuery<Design[]>({
    queryKey: ["/api/designs"],
  });

  // Calculate production metrics
  const totalOrders = orders.length;
  const activeOrders = orders.filter(o => o.currentStage !== "completed");
  const completedOrders = orders.filter(o => o.currentStage === "completed");
  
  const totalOriginalQuantity = orders.reduce((sum, o) => sum + o.originalQuantity, 0);
  const totalRejectedQuantity = orders.reduce((sum, o) => sum + o.rejectedQuantity, 0);
  const totalDeliveredQuantity = completedOrders.reduce((sum, o) => sum + o.currentQuantity, 0);
  
  const overallRejectionRate = totalOriginalQuantity > 0 
    ? ((totalRejectedQuantity / totalOriginalQuantity) * 100).toFixed(1)
    : "0.0";

  const completionRate = totalOrders > 0 
    ? ((completedOrders.length / totalOrders) * 100).toFixed(1)
    : "0.0";

  // Stage distribution
  const stageDistribution = {
    casting_check: orders.filter(o => o.currentStage === "casting_check").length,
    polishing: orders.filter(o => o.currentStage === "polishing").length,
    electroplating: orders.filter(o => o.currentStage === "electroplating").length,
    lacquer: orders.filter(o => o.currentStage === "lacquer").length,
    assembly: orders.filter(o => o.currentStage === "assembly").length,
    dispatch: orders.filter(o => o.currentStage === "dispatch").length,
  };

  // Design performance
  const designPerformance = designs.map(design => {
    const designOrders = orders.filter(o => o.designId === design.id);
    const designCompleted = designOrders.filter(o => o.currentStage === "completed");
    const designRejected = designOrders.reduce((sum, o) => sum + o.rejectedQuantity, 0);
    const designOriginal = designOrders.reduce((sum, o) => sum + o.originalQuantity, 0);
    
    return {
      design,
      totalOrders: designOrders.length,
      completedOrders: designCompleted.length,
      rejectionRate: designOriginal > 0 ? ((designRejected / designOriginal) * 100).toFixed(1) : "0.0",
      averageDuration: designCompleted.length > 0 
        ? Math.round(
            designCompleted.reduce((sum, o) => {
              const start = new Date(o.orderDate);
              const end = new Date(o.completedDate!);
              return sum + (end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24);
            }, 0) / designCompleted.length
          )
        : 0,
    };
  }).filter(p => p.totalOrders > 0);

  // Recent completions (last 30 days)
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
  const recentCompletions = completedOrders.filter(o => 
    o.completedDate && new Date(o.completedDate) > thirtyDaysAgo
  );

  // Efficiency metrics
  const averageOrderDuration = completedOrders.length > 0 
    ? Math.round(
        completedOrders.reduce((sum, o) => {
          const start = new Date(o.orderDate);
          const end = new Date(o.completedDate!);
          return sum + (end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24);
        }, 0) / completedOrders.length
      )
    : 0;

  const getStageDisplay = (stage: string) => {
    const stageMap: Record<string, string> = {
      casting_check: "Casting Check",
      polishing: "Polishing",
      electroplating: "Electroplating",
      lacquer: "Lacquer",
      assembly: "Assembly",
      dispatch: "Dispatch"
    };
    return stageMap[stage] || stage;
  };

  return (
    <>
      {/* Header */}
      <header className="bg-surface shadow-sm border-b border-gray-200 px-6 py-4">
        <div>
          <h2 className="text-2xl font-bold text-secondary">Reports & Analytics</h2>
          <p className="text-gray-600 mt-1">Production metrics and performance insights</p>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto p-6">
        {ordersLoading ? (
          <div className="text-center py-8 text-gray-500">Loading reports...</div>
        ) : (
          <Tabs defaultValue="overview" className="space-y-6">
            <TabsList>
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="production">Production Analysis</TabsTrigger>
              <TabsTrigger value="designs">Design Performance</TabsTrigger>
              <TabsTrigger value="efficiency">Efficiency Metrics</TabsTrigger>
            </TabsList>

            <TabsContent value="overview" className="space-y-6">
              {/* Key Metrics */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <Card>
                  <CardContent className="p-6">
                    <div className="flex items-center">
                      <div className="p-3 bg-blue-100 rounded-lg">
                        <Package className="text-primary" size={20} />
                      </div>
                      <div className="ml-4">
                        <p className="text-sm text-gray-600">Total Orders</p>
                        <p className="text-2xl font-bold text-secondary">{totalOrders}</p>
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
                        <p className="text-sm text-gray-600">Completion Rate</p>
                        <p className="text-2xl font-bold text-secondary">{completionRate}%</p>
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
                        <p className="text-2xl font-bold text-secondary">{overallRejectionRate}%</p>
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
                        <p className="text-sm text-gray-600">Avg. Duration</p>
                        <p className="text-2xl font-bold text-secondary">{averageOrderDuration} days</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Production Summary */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Production Summary</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600">Total Units Ordered</span>
                      <span className="font-semibold">{totalOriginalQuantity.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600">Units Delivered</span>
                      <span className="font-semibold text-success">{totalDeliveredQuantity.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600">Units Rejected</span>
                      <span className="font-semibold text-error">{totalRejectedQuantity.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600">In Production</span>
                      <span className="font-semibold text-warning">
                        {activeOrders.reduce((sum, o) => sum + o.currentQuantity, 0).toLocaleString()}
                      </span>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Recent Activity (30 Days)</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600">Orders Completed</span>
                      <span className="font-semibold text-success">{recentCompletions.length}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600">Units Delivered</span>
                      <span className="font-semibold">
                        {recentCompletions.reduce((sum, o) => sum + o.currentQuantity, 0).toLocaleString()}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600">Average Completion Time</span>
                      <span className="font-semibold">
                        {recentCompletions.length > 0 
                          ? Math.round(
                              recentCompletions.reduce((sum, o) => {
                                const start = new Date(o.orderDate);
                                const end = new Date(o.completedDate!);
                                return sum + (end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24);
                              }, 0) / recentCompletions.length
                            )
                          : 0} days
                      </span>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="production" className="space-y-6">
              {/* Stage Distribution */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <BarChart3 className="mr-2" size={20} />
                    Current Stage Distribution
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {Object.entries(stageDistribution).map(([stage, count]) => {
                      const percentage = activeOrders.length > 0 ? (count / activeOrders.length) * 100 : 0;
                      return (
                        <div key={stage} className="space-y-2">
                          <div className="flex justify-between">
                            <span className="text-sm font-medium">{getStageDisplay(stage)}</span>
                            <span className="text-sm text-gray-600">{count} orders ({percentage.toFixed(1)}%)</span>
                          </div>
                          <Progress value={percentage} className="h-2" />
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>

              {/* Bottleneck Analysis */}
              <Card>
                <CardHeader>
                  <CardTitle>Bottleneck Analysis</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {Object.entries(stageDistribution)
                      .sort(([,a], [,b]) => b - a)
                      .slice(0, 3)
                      .map(([stage, count]) => (
                        <div key={stage} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                          <div>
                            <p className="font-medium">{getStageDisplay(stage)}</p>
                            <p className="text-sm text-gray-600">Highest queue with {count} orders</p>
                          </div>
                          <Badge variant={count > 5 ? "destructive" : count > 2 ? "secondary" : "default"}>
                            {count > 5 ? "High Priority" : count > 2 ? "Monitor" : "Normal"}
                          </Badge>
                        </div>
                      ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="designs" className="space-y-6">
              {/* Design Performance */}
              <Card>
                <CardHeader>
                  <CardTitle>Design Performance Analysis</CardTitle>
                </CardHeader>
                <CardContent>
                  {designPerformance.length === 0 ? (
                    <div className="text-center py-8 text-gray-500">
                      No design performance data available yet.
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full">
                        <thead className="bg-gray-50">
                          <tr>
                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Design</th>
                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total Orders</th>
                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Completed</th>
                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Rejection Rate</th>
                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Avg. Duration</th>
                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Performance</th>
                          </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                          {designPerformance
                            .sort((a, b) => b.totalOrders - a.totalOrders)
                            .map((performance) => {
                              const completionRate = performance.totalOrders > 0 
                                ? (performance.completedOrders / performance.totalOrders) * 100 
                                : 0;
                              
                              return (
                                <tr key={performance.design.id}>
                                  <td className="px-4 py-4 whitespace-nowrap">
                                    <div>
                                      <div className="text-sm font-medium text-secondary">
                                        {performance.design.name}
                                      </div>
                                      <div className="text-sm text-gray-500">
                                        {performance.design.category}
                                      </div>
                                    </div>
                                  </td>
                                  <td className="px-4 py-4 whitespace-nowrap text-sm text-secondary">
                                    {performance.totalOrders}
                                  </td>
                                  <td className="px-4 py-4 whitespace-nowrap text-sm text-secondary">
                                    {performance.completedOrders}
                                  </td>
                                  <td className="px-4 py-4 whitespace-nowrap">
                                    <span className={`text-sm font-medium ${
                                      parseFloat(performance.rejectionRate) > 5 
                                        ? 'text-red-600' 
                                        : parseFloat(performance.rejectionRate) > 2 
                                        ? 'text-yellow-600' 
                                        : 'text-green-600'
                                    }`}>
                                      {performance.rejectionRate}%
                                    </span>
                                  </td>
                                  <td className="px-4 py-4 whitespace-nowrap text-sm text-secondary">
                                    {performance.averageDuration} days
                                  </td>
                                  <td className="px-4 py-4 whitespace-nowrap">
                                    <Badge variant={
                                      completionRate > 80 && parseFloat(performance.rejectionRate) < 3
                                        ? "default"
                                        : completionRate > 60 || parseFloat(performance.rejectionRate) < 5
                                        ? "secondary"
                                        : "destructive"
                                    }>
                                      {completionRate > 80 && parseFloat(performance.rejectionRate) < 3
                                        ? "Excellent"
                                        : completionRate > 60 || parseFloat(performance.rejectionRate) < 5
                                        ? "Good"
                                        : "Needs Attention"}
                                    </Badge>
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
            </TabsContent>

            <TabsContent value="efficiency" className="space-y-6">
              {/* Efficiency Metrics */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <TrendingUp className="mr-2" size={20} />
                      Production Efficiency
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <div className="flex justify-between mb-2">
                        <span className="text-sm text-gray-600">Overall Completion Rate</span>
                        <span className="text-sm font-medium">{completionRate}%</span>
                      </div>
                      <Progress value={parseFloat(completionRate)} className="h-2" />
                    </div>
                    
                    <div>
                      <div className="flex justify-between mb-2">
                        <span className="text-sm text-gray-600">Quality Rate (100% - Rejection)</span>
                        <span className="text-sm font-medium">
                          {(100 - parseFloat(overallRejectionRate)).toFixed(1)}%
                        </span>
                      </div>
                      <Progress value={100 - parseFloat(overallRejectionRate)} className="h-2" />
                    </div>
                    
                    <div>
                      <div className="flex justify-between mb-2">
                        <span className="text-sm text-gray-600">Active Orders Processing</span>
                        <span className="text-sm font-medium">
                          {totalOrders > 0 ? ((activeOrders.length / totalOrders) * 100).toFixed(1) : 0}%
                        </span>
                      </div>
                      <Progress 
                        value={totalOrders > 0 ? (activeOrders.length / totalOrders) * 100 : 0} 
                        className="h-2" 
                      />
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Key Performance Indicators</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                      <span className="text-gray-600">Average Order Duration</span>
                      <span className="font-semibold">{averageOrderDuration} days</span>
                    </div>
                    
                    <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                      <span className="text-gray-600">Orders per Design</span>
                      <span className="font-semibold">
                        {designs.length > 0 ? (totalOrders / designs.length).toFixed(1) : "0"}
                      </span>
                    </div>
                    
                    <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                      <span className="text-gray-600">Monthly Completions</span>
                      <span className="font-semibold">{recentCompletions.length}</span>
                    </div>
                    
                    <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                      <span className="text-gray-600">Active Designs</span>
                      <span className="font-semibold">
                        {designs.filter(d => orders.some(o => o.designId === d.id)).length}
                      </span>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Recommendations */}
              <Card>
                <CardHeader>
                  <CardTitle>Recommendations</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {parseFloat(overallRejectionRate) > 5 && (
                      <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                        <div className="flex items-center">
                          <AlertTriangle className="text-red-600 mr-2" size={16} />
                          <span className="font-medium text-red-800">High Rejection Rate Alert</span>
                        </div>
                        <p className="text-sm text-red-700 mt-2">
                          Your rejection rate is {overallRejectionRate}%, which is above the recommended 5%. 
                          Consider reviewing quality control processes and training.
                        </p>
                      </div>
                    )}
                    
                    {Object.entries(stageDistribution).some(([,count]) => count > 5) && (
                      <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                        <div className="flex items-center">
                          <Clock className="text-yellow-600 mr-2" size={16} />
                          <span className="font-medium text-yellow-800">Bottleneck Detection</span>
                        </div>
                        <p className="text-sm text-yellow-700 mt-2">
                          Some production stages have high queue counts. Consider allocating more resources 
                          to bottleneck stages or optimizing workflows.
                        </p>
                      </div>
                    )}
                    
                    {averageOrderDuration > 10 && (
                      <div className="p-4 bg-orange-50 border border-orange-200 rounded-lg">
                        <div className="flex items-center">
                          <TrendingUp className="text-orange-600 mr-2" size={16} />
                          <span className="font-medium text-orange-800">Duration Optimization</span>
                        </div>
                        <p className="text-sm text-orange-700 mt-2">
                          Average order duration is {averageOrderDuration} days. Look for opportunities 
                          to streamline processes and reduce cycle time.
                        </p>
                      </div>
                    )}
                    
                    {parseFloat(overallRejectionRate) <= 3 && averageOrderDuration <= 7 && (
                      <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                        <div className="flex items-center">
                          <CheckCircle className="text-green-600 mr-2" size={16} />
                          <span className="font-medium text-green-800">Excellent Performance</span>
                        </div>
                        <p className="text-sm text-green-700 mt-2">
                          Your manufacturing process is performing well with low rejection rates 
                          and efficient cycle times. Keep up the good work!
                        </p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        )}
      </main>
    </>
  );
}
