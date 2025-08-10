import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { CheckCircle, Clock, AlertTriangle, Printer } from "lucide-react";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import type { Order, Design, UpdateOrderStage, WORKFLOW_STAGES } from "@shared/schema";

interface OrderDetailModalProps {
  orderId: string;
  onClose: () => void;
}

const WORKFLOW_STAGES_ARRAY = [
  "casting_check",
  "polishing", 
  "electroplating",
  "lacquer",
  "assembly",
  "dispatch",
  "completed"
] as const;

export default function OrderDetailModal({ orderId, onClose }: OrderDetailModalProps) {
  const [quantityToProcess, setQuantityToProcess] = useState("");
  const [rejectedQuantity, setRejectedQuantity] = useState("");
  const [notes, setNotes] = useState("");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: order, isLoading } = useQuery<Order>({
    queryKey: ["/api/orders", orderId],
  });

  const { data: designs = [] } = useQuery<Design[]>({
    queryKey: ["/api/designs"],
  });

  const updateStageMutation = useMutation({
    mutationFn: async (data: UpdateOrderStage) => {
      return apiRequest("POST", "/api/orders/update-stage", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/orders"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard"] });
      toast({
        title: "Order Updated",
        description: "Order stage has been updated successfully.",
      });
      onClose();
    },
    onError: () => {
      toast({
        title: "Update Failed",
        description: "Failed to update order stage. Please try again.",
        variant: "destructive",
      });
    },
  });

  if (isLoading || !order) {
    return (
      <Dialog open={true} onOpenChange={onClose}>
        <DialogContent className="max-w-4xl max-h-screen overflow-y-auto">
          <div className="p-6">Loading order details...</div>
        </DialogContent>
      </Dialog>
    );
  }

  const design = designs.find(d => d.id === order.designId);
  const currentStageIndex = WORKFLOW_STAGES_ARRAY.indexOf(order.currentStage as any);
  const nextStage = currentStageIndex < WORKFLOW_STAGES_ARRAY.length - 1 
    ? WORKFLOW_STAGES_ARRAY[currentStageIndex + 1] 
    : "completed";

  const getStageDisplay = (stage: string) => {
    const stageMap: Record<string, string> = {
      casting_check: "Casting Check",
      polishing: "Polishing",
      electroplating: "Electroplating",
      lacquer: "Lacquer",
      assembly: "Assembly",
      dispatch: "Dispatch",
      completed: "Completed"
    };
    return stageMap[stage] || stage;
  };

  const getStageStatus = (stage: string) => {
    const currentIndex = WORKFLOW_STAGES_ARRAY.indexOf(order.currentStage as any);
    const stageIndex = WORKFLOW_STAGES_ARRAY.indexOf(stage as any);
    
    if (stageIndex < currentIndex) return "completed";
    if (stageIndex === currentIndex) return "in-progress";
    return "pending";
  };

  const handleStageUpdate = () => {
    const quantityToProcessNum = parseInt(quantityToProcess) || 0;
    const rejectedNum = parseInt(rejectedQuantity) || 0;

    if (quantityToProcessNum <= 0) {
      toast({
        title: "Invalid Quantity",
        description: "Please specify a quantity to process.",
        variant: "destructive",
      });
      return;
    }

    if (quantityToProcessNum > order.currentQuantity) {
      toast({
        title: "Invalid Quantity",
        description: "Quantity to process cannot exceed current available quantity.",
        variant: "destructive",
      });
      return;
    }

    updateStageMutation.mutate({
      orderId: order.id,
      newStage: nextStage,
      quantityToProcess: quantityToProcessNum,
      rejectedQuantity: rejectedNum,
      notes,
    });
  };

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-screen overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Order Details: {order.orderNumber}</DialogTitle>
        </DialogHeader>
        
        <div className="p-6 space-y-6">
          {/* Order Info */}
          <div className="grid grid-cols-2 gap-6">
            <div>
              <h4 className="font-medium text-secondary mb-3">Customer Information</h4>
              <div className="space-y-2 text-sm">
                <p><span className="text-gray-600">Name:</span> {order.customerName}</p>
                <p><span className="text-gray-600">Location:</span> {order.customerLocation}</p>
                <p><span className="text-gray-600">Contact:</span> {order.customerContact}</p>
                <p><span className="text-gray-600">Order Date:</span> {new Date(order.orderDate).toLocaleDateString()}</p>
              </div>
            </div>
            
            <div>
              <h4 className="font-medium text-secondary mb-3">Product Information</h4>
              <div className="space-y-2 text-sm">
                <p><span className="text-gray-600">Design:</span> {design?.name || "Unknown Design"}</p>
                <p><span className="text-gray-600">Original Quantity:</span> {order.originalQuantity} sets</p>
                <p><span className="text-gray-600">Current Quantity:</span> {order.currentQuantity} sets</p>
                <p><span className="text-gray-600">Rejected:</span> <span className="text-red-600">{order.rejectedQuantity} sets</span></p>
              </div>
            </div>
          </div>
          
          {/* Stage Progress */}
          <div>
            <h4 className="font-medium text-secondary mb-4">Production Progress</h4>
            <div className="space-y-4">
              {WORKFLOW_STAGES_ARRAY.slice(0, -1).map((stage) => {
                const status = getStageStatus(stage);
                const stageHistory = order.stageHistory?.find(h => h.stage === stage);
                
                return (
                  <div key={stage} className={`flex items-center p-3 rounded-lg border ${
                    status === "completed" ? "bg-green-50 border-green-200" :
                    status === "in-progress" ? "bg-orange-50 border-orange-200" :
                    "bg-gray-50 border-gray-200 opacity-60"
                  }`}>
                    {status === "completed" && <CheckCircle className="text-success mr-3" size={20} />}
                    {status === "in-progress" && <Clock className="text-warning mr-3" size={20} />}
                    {status === "pending" && <Clock className="text-gray-400 mr-3" size={20} />}
                    
                    <div className="flex-1">
                      <div className="flex justify-between">
                        <span className="font-medium text-secondary">{getStageDisplay(stage)}</span>
                        <Badge variant={status === "completed" ? "default" : status === "in-progress" ? "secondary" : "outline"}>
                          {status === "completed" ? "Completed" : status === "in-progress" ? "In Progress" : "Pending"}
                        </Badge>
                      </div>
                      {stageHistory && (
                        <p className="text-sm text-gray-600">
                          {status === "completed" 
                            ? `Completed on ${new Date(stageHistory.endDate!).toLocaleDateString()}`
                            : `Started on ${new Date(stageHistory.startDate).toLocaleDateString()}`
                          }
                          {stageHistory.quantityOut && `, ${stageHistory.quantityOut} sets processed`}
                          {stageHistory.rejectedQuantity && stageHistory.rejectedQuantity > 0 && 
                            `, ${stageHistory.rejectedQuantity} rejected`
                          }
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
          
          {/* Stage Update Form */}
          {order.currentStage !== "completed" && (
            <div className="border-t pt-6">
              <h4 className="font-medium text-secondary mb-4">
                Move to Next Stage: {getStageDisplay(nextStage)}
              </h4>
              
              <div className="bg-blue-50 p-4 rounded-lg mb-4">
                <p className="text-sm text-blue-800 mb-2">
                  <strong>Available Quantity:</strong> {order.currentQuantity} sets
                </p>
                <p className="text-xs text-blue-600">
                  You can process any quantity up to the available amount. This allows for partial processing and buffer quantities.
                </p>
              </div>
              
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <Label htmlFor="quantityToProcess">Quantity to Process *</Label>
                  <Input
                    id="quantityToProcess"
                    type="number"
                    value={quantityToProcess}
                    onChange={(e) => setQuantityToProcess(e.target.value)}
                    placeholder="Enter quantity to move forward"
                    max={order.currentQuantity}
                    min="1"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    This quantity will move to the next stage
                  </p>
                </div>
                <div>
                  <Label htmlFor="rejectedQuantity">Rejected Quantity</Label>
                  <Input
                    id="rejectedQuantity"
                    type="number"
                    value={rejectedQuantity}
                    onChange={(e) => setRejectedQuantity(e.target.value)}
                    placeholder="0"
                    max={order.currentQuantity}
                    min="0"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Rejected items will be sent back to casting
                  </p>
                </div>
              </div>
              
              <div className="mb-4">
                <Label htmlFor="notes">Notes (Optional)</Label>
                <Textarea
                  id="notes"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Add any notes about this stage..."
                  rows={3}
                />
              </div>
            </div>
          )}
          
          {/* Action Buttons */}
          <div className="flex justify-end space-x-3 pt-4 border-t border-gray-200">
            <Button variant="outline" onClick={() => window.print()}>
              <Printer className="mr-2" size={16} />
              Print Details
            </Button>
            
            {order.currentStage !== "completed" && (
              <Button 
                onClick={handleStageUpdate}
                disabled={updateStageMutation.isPending}
                className="bg-primary hover:bg-primary-dark"
              >
                {updateStageMutation.isPending ? "Updating..." : `Move to ${getStageDisplay(nextStage)}`}
              </Button>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
