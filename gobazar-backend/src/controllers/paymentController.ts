import { Request, Response } from "express";
import { ResponseUtil } from "@/utils/response";
import { asyncHandler } from "@/middleware/errorHandler";
import payuService from "@/services/payuService";
import orderService from "@/services/orderService";
import { AuthenticatedRequest } from "@/types";

class PaymentController {

  initiatePayment = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {

    console.log("🚀 initiatePayment API called");

    const { orderId } = req.body;
    const userId = req.user?.userId;

    console.log("📦 orderId:", orderId);
    console.log("👤 userId:", userId);

    if (!userId) {
      console.log("❌ User not authenticated");
      return ResponseUtil.unauthorized(res, "User not authenticated");
    }

    console.log("🔎 Fetching order from DB...");

    const order = await orderService.getOrderById(orderId, userId);

    console.log("📦 Order fetched:", order);

    if (!order) {
      console.log("❌ Order not found");
      return ResponseUtil.notFound(res, "Order not found");
    }

    if (order.paymentStatus === "PAID") {
      console.log("⚠️ Order already paid");
      return ResponseUtil.error(res, "Order already paid", 400);
    }

    console.log("💳 Preparing payment request...");

    const paymentRequest = {
      orderId: order.id,
      amount: Number(order.total),
      productInfo: `Order #${order.id}`,
      firstName: order.user.name || "Customer",
      email: order.user.email,
      phone: order.user.phone
    };

    console.log("📤 Payment request:", paymentRequest);

    const paymentData = await payuService.initiatePayment(paymentRequest);

    console.log("✅ Payment data generated:", paymentData);

    console.log("🌍 PayU URL:", process.env.PAYU_API_URL);

    return ResponseUtil.success(
      res,
      {
        paymentData,
        payuUrl: process.env.PAYU_API_URL || "https://test.payu.in/_payment"
      },
      "Payment initiated"
    );
  });



  handleCallback = asyncHandler(async (req: Request, res: Response) => {

    console.log("====================================");
    console.log("📥 PayU CALLBACK RECEIVED");
    console.log("====================================");

    try {

      console.log("📥 Raw body:", req.body);
      console.log("📥 Raw query:", req.query);

      const callbackData = {
        ...(req.body || {}),
        ...(req.query || {})
      };

      console.log("📥 Normalized callback data:", callbackData);

      console.log("🔄 Calling payuService.processPaymentCallback...");

      const result = await payuService.processPaymentCallback(callbackData);

      console.log("✅ Callback processing result:", result);

      if (result.success) {

        console.log("🎉 Payment SUCCESS");
        console.log("➡️ Redirecting to success page");

        const successUrl =
          `${process.env.FRONTEND_URL}/payment/success?orderId=${result.orderId}&txnId=${result.transactionId}`;

        console.log("🌍 Redirect URL:", successUrl);

        return res.redirect(successUrl);

      }

      console.log("❌ Payment FAILED");

      const failureUrl =
        `${process.env.FRONTEND_URL}/payment/failure?orderId=${result.orderId}&message=${encodeURIComponent(result.message)}`;

      console.log("🌍 Redirect URL:", failureUrl);

      return res.redirect(failureUrl);

    } catch (err) {

      console.error("🚨 CALLBACK CRASH DETECTED");
      console.error(err);

      const errorUrl =
        `${process.env.FRONTEND_URL}/payment/failure?message=Payment processing error`;

      console.log("🌍 Redirecting to failure page:", errorUrl);

      return res.redirect(errorUrl);
    }
  });



  getPaymentStatus = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {

    console.log("📊 getPaymentStatus API called");

    const { transactionId } = req.params;

    console.log("🔎 transactionId:", transactionId);

    const payment = await payuService.getPaymentStatus(transactionId);

    console.log("📄 Payment record:", payment);

    return ResponseUtil.success(res, payment);
  });

}

export default new PaymentController();