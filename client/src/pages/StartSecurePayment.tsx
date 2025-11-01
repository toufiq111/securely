import { useAuth } from "@/contexts/AuthContext";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { FileText, DollarSign, User, Mail, Phone, Calendar, Shield, ArrowLeft } from "lucide-react";

const securePaymentSchema = z.object({
  dealTitle: z.string().min(5, "Deal title must be at least 5 characters"),
  amount: z.string().min(1, "Amount is required"),
  receiverName: z.string().min(2, "Seller name is required"),
  receiverEmail: z.string().email("Valid email is required").optional().or(z.literal('')),
  receiverPhone: z.string().min(10, "Valid phone number is required").optional().or(z.literal('')),
  deliveryDate: z.string().min(1, "Delivery date is required"),
  paymentCondition: z.string().min(1, "Payment condition is required"),
  notes: z.string().optional(),
}).refine((data) => data.receiverEmail || data.receiverPhone, {
  message: "Either email or phone number is required",
  path: ["receiverEmail"],
});

type SecurePaymentForm = z.infer<typeof securePaymentSchema>;

export default function StartSecurePayment() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const form = useForm<SecurePaymentForm>({
    resolver: zodResolver(securePaymentSchema),
    defaultValues: {
      dealTitle: "",
      amount: "",
      receiverName: "",
      receiverEmail: "",
      receiverPhone: "",
      deliveryDate: "",
      paymentCondition: "",
      notes: "",
    },
  });

  const createInviteMutation = useMutation({
    mutationFn: async (data: SecurePaymentForm) => {
      if (!user) throw new Error("User not found");
      
      return await apiRequest("POST", "/api/invites", {
        initiatorId: user.id,
        initiatorType: "buyer",
        dealTitle: data.dealTitle,
        amount: data.amount,
        receiverName: data.receiverName,
        receiverEmail: data.receiverEmail || null,
        receiverPhone: data.receiverPhone || null,
        deliveryDate: data.deliveryDate,
        paymentCondition: data.paymentCondition,
        notes: data.notes || null,
      });
    },
    onSuccess: (invite: any) => {
      queryClient.invalidateQueries({ queryKey: ["/api/invites"] });
      toast({
        title: "Secure Payment Invite Created!",
        description: `Invite ${invite.inviteCode} has been sent to ${invite.receiverName}. They will receive the invitation link via ${invite.receiverEmail ? 'email' : 'WhatsApp'}.`,
      });
      setLocation("/buyer/dashboard");
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to create invite",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: SecurePaymentForm) => {
    createInviteMutation.mutate(data);
  };

  if (!user || user.role !== "buyer") {
    return (
      <div className="container mx-auto px-4 py-8">
        <Card>
          <CardContent className="p-6">
            <p className="text-center text-muted-foreground">
              You must be logged in as a buyer to create secure payment invites.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8 max-w-3xl">
        <Button
          variant="ghost"
          onClick={() => setLocation("/buyer/dashboard")}
          className="mb-4"
          data-testid="button-back-dashboard"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Dashboard
        </Button>

        <Card className="shadow-lg">
          <CardHeader className="bg-gradient-to-r from-primary to-secondary text-white">
            <div className="flex items-center gap-3">
              <Shield className="h-8 w-8" />
              <div>
                <CardTitle className="text-2xl">Start a Secure Payment</CardTitle>
                <CardDescription className="text-gray-100">
                  Invite a seller to complete your transaction securely through Securely
                </CardDescription>
              </div>
            </div>
          </CardHeader>

          <CardContent className="p-6">
            <div className="mb-6 p-4 bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-800 rounded-md">
              <p className="text-sm text-blue-900 dark:text-blue-100">
                <strong>How it works:</strong> Enter the deal details and seller contact information. 
                We'll send them a secure invite link to complete the transaction. Payment will be held 
                in escrow until both parties confirm delivery.
              </p>
            </div>

            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <FormField
                  control={form.control}
                  name="dealTitle"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Deal Title</FormLabel>
                      <FormControl>
                        <div className="relative">
                          <FileText className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                          <Input
                            {...field}
                            placeholder="e.g., Sand Delivery from Sylhet to Dhaka"
                            className="pl-10"
                            data-testid="input-deal-title"
                          />
                        </div>
                      </FormControl>
                      <FormDescription>
                        A clear description of what you're purchasing
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="amount"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Amount (৳)</FormLabel>
                      <FormControl>
                        <div className="relative">
                          <DollarSign className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                          <Input
                            {...field}
                            type="number"
                            placeholder="150000"
                            className="pl-10"
                            data-testid="input-amount"
                          />
                        </div>
                      </FormControl>
                      <FormDescription>
                        Total transaction amount in Bangladeshi Taka
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="receiverName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Seller Name</FormLabel>
                        <FormControl>
                          <div className="relative">
                            <User className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                            <Input
                              {...field}
                              placeholder="Seller's full name"
                              className="pl-10"
                              data-testid="input-seller-name"
                            />
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="deliveryDate"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Delivery Date</FormLabel>
                        <FormControl>
                          <div className="relative">
                            <Calendar className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                            <Input
                              {...field}
                              type="date"
                              className="pl-10"
                              data-testid="input-delivery-date"
                            />
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="receiverEmail"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Seller Email (Optional)</FormLabel>
                        <FormControl>
                          <div className="relative">
                            <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                            <Input
                              {...field}
                              type="email"
                              placeholder="seller@example.com"
                              className="pl-10"
                              data-testid="input-seller-email"
                            />
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="receiverPhone"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Seller Phone (Optional)</FormLabel>
                        <FormControl>
                          <div className="relative">
                            <Phone className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                            <Input
                              {...field}
                              type="tel"
                              placeholder="+8801712345678"
                              className="pl-10"
                              data-testid="input-seller-phone"
                            />
                          </div>
                        </FormControl>
                        <FormDescription className="text-xs">
                          Provide email or phone for invitation
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="paymentCondition"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Payment Condition</FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                        data-testid="select-payment-condition"
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select payment condition" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="On Delivery" data-testid="option-on-delivery">On Delivery</SelectItem>
                          <SelectItem value="After Inspection" data-testid="option-after-inspection">After Inspection</SelectItem>
                          <SelectItem value="Partial Advance" data-testid="option-partial-advance">Partial Advance</SelectItem>
                          <SelectItem value="Full Advance" data-testid="option-full-advance">Full Advance</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormDescription>
                        When the payment should be released from escrow
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="notes"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Additional Notes (Optional)</FormLabel>
                      <FormControl>
                        <Textarea
                          {...field}
                          placeholder="Any additional instructions or details about the deal..."
                          className="resize-none"
                          rows={4}
                          data-testid="input-notes"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="flex gap-3 pt-4">
                  <Button
                    type="submit"
                    className="flex-1"
                    disabled={createInviteMutation.isPending}
                    data-testid="button-send-invite"
                  >
                    {createInviteMutation.isPending ? "Sending Invite..." : "Send Secure Invite"}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setLocation("/buyer/dashboard")}
                    data-testid="button-cancel"
                  >
                    Cancel
                  </Button>
                </div>
              </form>
            </Form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
