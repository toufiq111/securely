import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Shield, Package } from 'lucide-react';
import { useMutation } from '@tanstack/react-query';
import { apiRequest, queryClient } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/AuthContext';

interface SampleRequestModalsProps {
  rfqId: string;
  sellerId?: string;
  open: boolean;
  onClose: () => void;
  type: 'free' | 'paid' | null;
}

export function SampleRequestModals({ rfqId, sellerId, open, onClose, type }: SampleRequestModalsProps) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [formData, setFormData] = useState({
    quantity: '',
    deliveryAddress: '',
    courierPreference: '',
    notes: '',
    sampleCost: '',
    courierCost: '',
  });

  const createSampleMutation = useMutation({
    mutationFn: async (data: any) => {
      return await apiRequest('POST', '/api/sample-requests', data);
    },
    onSuccess: () => {
      toast({
        title: type === 'free' ? 'Free Sample Request Sent' : 'Paid Sample Request Created',
        description: type === 'free' 
          ? 'The seller will review your request and ship the sample.' 
          : 'Escrow created. Seller will dispatch once ready.',
      });
      queryClient.invalidateQueries({ queryKey: ['/api/sample-requests'] });
      setFormData({
        quantity: '',
        deliveryAddress: '',
        courierPreference: '',
        notes: '',
        sampleCost: '',
        courierCost: '',
      });
      onClose();
    },
    onError: (error: any) => {
      toast({
        title: 'Error',
        description: error.message || 'Failed to create sample request',
        variant: 'destructive',
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.deliveryAddress) {
      toast({
        title: 'Missing Information',
        description: 'Please provide delivery address',
        variant: 'destructive',
      });
      return;
    }

    if (type === 'paid' && (!formData.sampleCost || !formData.courierCost)) {
      toast({
        title: 'Missing Information',
        description: 'Please provide sample cost and courier cost',
        variant: 'destructive',
      });
      return;
    }

    // Server derives buyerId from RFQ ownership for security
    const requestData = {
      rfqId,
      sellerId: sellerId || null,
      requestType: type,
      quantity: formData.quantity,
      deliveryAddress: formData.deliveryAddress,
      courierPreference: formData.courierPreference,
      notes: formData.notes,
      ...(type === 'paid' && {
        sampleCost: formData.sampleCost,
        courierCost: formData.courierCost,
      }),
    };

    createSampleMutation.mutate(requestData);
  };

  const totalAmount = type === 'paid' 
    ? (parseFloat(formData.sampleCost || '0') + parseFloat(formData.courierCost || '0') + 50).toFixed(2)
    : '0';

  return (
    <Dialog open={open && type !== null} onOpenChange={onClose}>
      <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto" data-testid="dialog-sample-request">
        <DialogHeader>
          <div className="flex items-center gap-2 mb-2">
            {type === 'free' ? (
              <Package className="h-5 w-5 text-chart-1" />
            ) : (
              <Shield className="h-5 w-5 text-chart-1" />
            )}
            <DialogTitle>
              {type === 'free' ? 'Request Free Sample' : 'Request Paid Sample'}
            </DialogTitle>
          </div>
          <DialogDescription>
            {type === 'free' 
              ? 'Request a free sample from the seller to evaluate product quality.'
              : 'Request a paid sample with escrow protection. Funds held until you confirm receipt.'}
          </DialogDescription>
        </DialogHeader>

        <Alert className="bg-chart-1/5 border-chart-1/20">
          <Shield className="h-4 w-4 text-chart-1" />
          <AlertDescription className="text-sm">
            <strong>Note:</strong> Securely protection applies when the final order is placed on Securely.
          </AlertDescription>
        </Alert>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="quantity">Quantity (Optional)</Label>
            <Input
              id="quantity"
              type="text"
              placeholder="e.g., 1 piece"
              value={formData.quantity}
              onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
              data-testid="input-sample-quantity"
            />
          </div>

          <div>
            <Label htmlFor="deliveryAddress">Delivery Address *</Label>
            <Textarea
              id="deliveryAddress"
              placeholder="Enter complete delivery address"
              value={formData.deliveryAddress}
              onChange={(e) => setFormData({ ...formData, deliveryAddress: e.target.value })}
              required
              data-testid="input-delivery-address"
            />
          </div>

          <div>
            <Label htmlFor="courierPreference">Courier Preference</Label>
            <Select
              value={formData.courierPreference}
              onValueChange={(value) => setFormData({ ...formData, courierPreference: value })}
            >
              <SelectTrigger data-testid="select-courier">
                <SelectValue placeholder="Select courier service" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="sundarban">Sundarban Courier</SelectItem>
                <SelectItem value="sa-paribahan">SA Paribahan</SelectItem>
                <SelectItem value="pathao">Pathao</SelectItem>
                <SelectItem value="redx">RedX</SelectItem>
                <SelectItem value="others">Others</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {type === 'paid' && (
            <>
              <div>
                <Label htmlFor="sampleCost">Sample Cost (৳) *</Label>
                <Input
                  id="sampleCost"
                  type="number"
                  placeholder="Enter sample cost"
                  value={formData.sampleCost}
                  onChange={(e) => setFormData({ ...formData, sampleCost: e.target.value })}
                  required
                  data-testid="input-sample-cost"
                />
              </div>

              <div>
                <Label htmlFor="courierCost">Courier Cost (৳) *</Label>
                <Input
                  id="courierCost"
                  type="number"
                  placeholder="Enter courier cost"
                  value={formData.courierCost}
                  onChange={(e) => setFormData({ ...formData, courierCost: e.target.value })}
                  required
                  data-testid="input-courier-cost"
                />
              </div>

              <div className="bg-muted p-3 rounded-md space-y-1">
                <div className="flex justify-between text-sm">
                  <span>Sample Cost:</span>
                  <span>৳ {formData.sampleCost || '0'}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Courier Cost:</span>
                  <span>৳ {formData.courierCost || '0'}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Service Fee:</span>
                  <span>৳ 50</span>
                </div>
                <div className="flex justify-between font-semibold border-t pt-1 mt-1">
                  <span>Total (Escrow):</span>
                  <span>৳ {totalAmount}</span>
                </div>
              </div>
            </>
          )}

          <div>
            <Label htmlFor="notes">Additional Notes</Label>
            <Textarea
              id="notes"
              placeholder="Any special instructions..."
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              data-testid="input-sample-notes"
            />
          </div>

          <div className="flex gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              className="flex-1"
              data-testid="button-cancel-sample"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              className="flex-1"
              disabled={createSampleMutation.isPending}
              data-testid="button-submit-sample"
            >
              {createSampleMutation.isPending ? 'Submitting...' : type === 'free' ? 'Request Sample' : 'Create Escrow & Request'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
