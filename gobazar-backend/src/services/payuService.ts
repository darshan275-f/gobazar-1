import crypto from "crypto";
import config from "@/config";
import prisma from "@/config/database";

class PayUService {

  private merchantKey = config.paymentGateways.payu.merchantId;
  private merchantSalt = config.paymentGateways.payu.secretKey;

  private successUrl =
    `${process.env.BACKEND_URL || "http://localhost:5000"}/api/payments/callback`;

  private failureUrl =
    `${process.env.BACKEND_URL || "http://localhost:5000"}/api/payments/callback`;


  private generateHash(data: string): string {
    return crypto.createHash("sha512").update(data).digest("hex");
  }


  private generatePaymentHash(params: {
    key: string;
    txnid: string;
    amount: string;
    productinfo: string;
    firstname: string;
    email: string;
  }) {

    const { key, txnid, amount, productinfo, firstname, email } = params;

    const hashString =
      `${key}|${txnid}|${amount}|${productinfo}|${firstname}|${email}|||||||||||${this.merchantSalt}`;

    console.log("🔐 PayU hash string:", hashString);

    return this.generateHash(hashString);
  }


  private verifyResponseHash(params: {
    status: string;
    txnid: string;
    amount: string;
    productinfo: string;
    firstname: string;
    email: string;
    receivedHash: string;
  }) {

    const { status, txnid, amount, productinfo, firstname, email, receivedHash } = params;

    const hashString =
      `${this.merchantSalt}|${status}|||||||||||${email}|${firstname}|${productinfo}|${amount}|${txnid}|${this.merchantKey}`;

    const calculatedHash = this.generateHash(hashString);

    console.log("🔐 Calculated Hash:", calculatedHash);
    console.log("🔐 Received Hash:", receivedHash);

    return calculatedHash === receivedHash;
  }


  async initiatePayment(paymentRequest: any) {

    const txnid =
      "TXN" + Date.now() + Math.random().toString(36).substring(2, 8).toUpperCase();

    const amountStr = paymentRequest.amount.toString();

    const hash = this.generatePaymentHash({
      key: this.merchantKey,
      txnid,
      amount: amountStr,
      productinfo: paymentRequest.productInfo,
      firstname: paymentRequest.firstName,
      email: paymentRequest.email
    });


    await prisma.payment.create({
      data: {
        orderId: paymentRequest.orderId,
        transactionId: txnid,
        amount: paymentRequest.amount,
        status: "PENDING",
        paymentMethod: "PAYU",
        paymentGateway: "PayU"
      }
    });


    return {
      key: this.merchantKey,
      txnid,
      amount: amountStr,
      productinfo: paymentRequest.productInfo,
      firstname: paymentRequest.firstName,
      email: paymentRequest.email,
      phone: paymentRequest.phone,
      hash,
      surl: this.successUrl,
      furl: this.failureUrl,
      service_provider: "payu_paisa"
    };
  }



  async processPaymentCallback(data: any) {

    console.log("📥 PAYU CALLBACK FULL DATA:", data);

    // safer extraction
    const status = data.status;
    const txnid = data.txnid || data.transactionId;
    const amount = data.amount;
    const productinfo = data.productinfo;
    const firstname = data.firstname;
    const email = data.email;
    const hash = data.hash;
    const mihpayid = data.mihpayid;
    const errorMessage = data.error_Message;


    if (!txnid && !mihpayid) {
      console.log("❌ Invalid callback payload:", data);
      return {
        success: false,
        message: "Invalid callback data"
      };
    }


    const payment = await prisma.payment.findFirst({
      where: { transactionId: txnid }
    });

    if (!payment) {
      console.log("❌ Payment record not found for:", txnid);
      return {
        success: false,
        message: "Payment record not found"
      };
    }


    const validHash = this.verifyResponseHash({
      status,
      txnid,
      amount,
      productinfo,
      firstname,
      email,
      receivedHash: hash
    });

    if (!validHash) {
      console.log("❌ Hash mismatch");
      return {
        success: false,
        message: "Hash mismatch"
      };
    }


    if (status === "success") {

      console.log("✅ Payment successful:", txnid);

      await prisma.payment.update({
        where: { id: payment.id },
        data: {
          status: "PAID",
          gatewayTransactionId: mihpayid,
          gatewayResponse: data,
          completedAt: new Date()
        }
      });

      await prisma.order.update({
        where: { id: payment.orderId },
        data: {
          paymentStatus: "PAID",
          status: "RECEIVED"
        }
      });

      return {
        success: true,
        orderId: payment.orderId,
        transactionId: txnid,
        message: "Payment successful"
      };
    }


    console.log("❌ Payment failed:", errorMessage);

    await prisma.payment.update({
      where: { id: payment.id },
      data: {
        status: "FAILED",
        gatewayResponse: data
      }
    });

    await prisma.order.update({
      where: { id: payment.orderId },
      data: {
        paymentStatus: "FAILED",
        status: "CANCELED"
      }
    });

    return {
      success: false,
      orderId: payment.orderId,
      transactionId: txnid,
      message: errorMessage || "Payment failed"
    };
  }


  async getPaymentStatus(transactionId: string) {

    const payment = await prisma.payment.findFirst({
      where: { transactionId }
    });

    if (!payment) throw new Error("Payment not found");

    return payment;
  }

}

export default new PayUService();