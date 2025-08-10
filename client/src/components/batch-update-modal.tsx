import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { PackageCheck, Users, Calculator } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import type { Order, Design, BatchUpdateOrders, WORKFLOW_STAGES } from "@shared/schema";

interface BatchUpdateModalProps {
  designId: string;
  currentStage: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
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

export default function BatchUpdateModal({ designId, currentStage, open, onOpenChange }: BatchUpdateModalProps) {
  const [totalProcessedQuantity, setTotalProcessedQuantity] = useState("");
  const [rejectedQuantity, setRejectedQuantity] = useState("");
  const [notes, setNotes] = useState("");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: eligibleOrders = [], isLoading } = useQuery<Order[]>({
    queryKey: ["/api/orders/batch-preview", designId, currentStage],
    enabled: open && !!designId && !!currentStage,
  });

  const { data: designs = [] } = useQuery<Design[]>({
    queryKey: ["/api/designs"],
  });

  const batchUpdateMutation = useMutation({
    mutationFn: async (data: BatchUpdateOrders) => {
      return apiRequest("POST", "/api/orders/batch-update", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/orders"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard"] });
      toast({
        title: "Batch Update Successful",
        description: "Orders have been updated successfully.",
      });
      onOpenChange(false);
      resetForm();
    },
    onError: () => {
      toast({
        title: "Update Failed",
        description: "Failed to update orders. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Reset form when modal closes
  useEffect(() => {
    if (!open) {
      resetForm();
    }
  }, [open]);

  const resetForm = () => {
    setTotalProcessedQuantity("");
    setRejectedQuantity("");
    setNotes("");
  };

  if (!open) return null;

  const design = designs.find(d => d.id === designId);
  const currentStageIndex = WORKFLOW_STAGES_ARRAY.indexOf(currentStage as any);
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

  const totalAvailableQuantity = eligibleOrders.reduce((sum, order) => sum + order.currentQuantity, 0);
  const processedNum = parseInt(totalProcessedQuantity) || 0;
  const rejectedNum = parseInt(rejectedQuantity) || 0;
  const quantityOut = processedNum - rejectedNum;

  const handleBatchUpdate = () => {
    if (processedNum <= 0) {
      toast({
        title: "Invalid Quantity",
        description: "Please enter a valid processed quantity.",
        variant: "destructive",
      });
      return;
    }

    if (processedNum > totalAvailableQuantity) {
      toast({
        title: "Insufficient Quantity",
        description: `Total processed quantity (${processedNum}) cannot exceed available quantity (${totalAvailableQuantity}).`,
        variant: "destructive",
      });
      return;
    }

    if (rejectedNum > processedNum) {
      toast({
        title: "Invalid Rejection",
        description: "Rejected quantity cannot exceed processed quantity.",
        variant: "destructive",
      });
      return;
    }

    batchUpdateMutation.mutate({
      designId,
      newStage: nextStage,
      totalProcessedQuantity: processedNum,
      rejectedQuantity: rejectedNum,
      notes,
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-screen overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <PackageCheck className="h-5 w-5" />
            Batch Update: {design?.name} ({design?.finish})
          </DialogTitle>
        </DialogHeader>
        
        <div className="p-6 space-y-6">
          {/* Current Stage Info */}
          <div className="bg-blue-50 p-4 rounded-lg">
            <h4 className="font-medium text-blue-900 mb-2">
              Moving from {getStageDisplay(currentStage)} → {getStageDisplay(nextStage)}
            </h4>
            <p className="text-blue-700 text-sm">
              This will update all orders for this product currently in the {getStageDisplay(currentStage)} stage.
            </p>
          </div>

          {/* Eligible Orders */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <Users className="h-4 w-4" />
              <h4 className="font-medium">Eligible Orders ({eligibleOrders.length})</h4>
            </div>
            
            {isLoading ? (
              <div className="text-center py-4">Loading orders...</div>
            ) : eligibleOrders.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                No orders found for this product in {getStageDisplay(currentStage)} stage.
              </div>
            ) : (
              <div className="grid gap-3 max-h-60 overflow-y-auto">
                {eligibleOrders.map((order) => (
                  <div key={order.id} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                    <div>
                      <div className="font-medium">{order.customerName}</div>
                      <div className="text-sm text-gray-600">{order.orderNumber}</div>
                    </div>
                    <Badge variant="outline">
                      {order.currentQuantity} sets
                    </Badge>
                  </div>
                ))}
                
                <Separator />
                <div className="flex justify-between items-center p-3 bg-green-50 rounded-lg font-medium">
                  <span>Total Available Quantity</span>
                  <Badge className="bg-green-600">
                    {totalAvailableQuantity} sets
                  </Badge>
                </div>
              </div>
            )}
          </div>

          {/* Batch Update Form */}
          {eligibleOrders.length > 0 && (
            <div className="border-t pt-6">
              <div className="flex items-center gap-2 mb-4">
                <Calculator className="h-4 w-4" />
                <h4 className="font-medium">Batch Processing Details</h4>
              </div>
              
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <Label htmlFor="totalProcessed">Total Processed Quantity</Label>
                  <Input
                    id="totalProcessed"
                    type="number"
                    value={totalProcessedQuantity}
                    onChange={(e) => setTotalProcessedQuantity(e.target.value)}
                    placeholder="Enter total quantity processed"
                    min="1"
                    max={totalAvailableQuantity}
                  />
                  <p className="text-sm text-gray-600 mt-1">
                    Maximum: {totalAvailableQuantity} sets available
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
                    min="0"
                    max={processedNum}
                  />
                </div>
              </div>

              {/* Calculation Display */}
              {processedNum > 0 && (
                <div className="bg-yellow-50 p-4 rounded-lg mb-4">
                  <h5 className="font-medium text-yellow-900 mb-2">Calculation Preview</h5>
                  <div className="text-sm text-yellow-800">
                    <p>Total Processed: {processedNum} sets</p>
                    <p>Rejected: {rejectedNum} sets</p>
                    <p className="font-medium">Moving to {getStageDisplay(nextStage)}: {quantityOut} sets</p>
                  </div>
                </div>
              )}
              
              <div className="mb-4">
                <Label htmlFor="notes">Notes (Optional)</Label>
                <Textarea
                  id="notes"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Add batch processing notes..."
                  rows={3}
                />
              </div>
            </div>
          )}
          
          {/* Action Buttons */}
          <div className="flex justify-end space-x-3 pt-4 border-t">
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            
            {eligibleOrders.length > 0 && (
              <Button 
                onClick={handleBatchUpdate}
                disabled={batchUpdateMutation.isPending || processedNum <= 0}
                className="bg-green-600 hover:bg-green-700"
              >
                {batchUpdateMutation.isPending ? "Processing..." : `Update ${eligibleOrders.length} Orders`}
              </Button>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}