import asyncHandler from "express-async-handler";
import crypto from "crypto";
import razorpay from "../config/razorpay.js";
import Payment from "../model/payment.model.js";
import Tag from "../model/tag.model.js";
import { createTagForUser, validateTagPayload } from "./tag.controller.js";

const getFrontendUrl = () => {
  let url = process.env.FRONTEND_URL || "";

  while (url.endsWith("/")) {
    url = url.slice(0, -1);
  }

  return url;
};

const getTagPrice = () => {
  const price = Number(
    process.env.FINDSATU_TAG_PRICE ??
      process.env.KAVACHTAG_TAG_PRICE ??
      process.env.RAKSHTAG_TAG_PRICE
  );
  if (!Number.isInteger(price) || price <= 0) {
    const error = new Error(
      "Tag price (FINDSATU_TAG_PRICE) must be configured as a positive whole number (INR)."
    );
    error.statusCode = 500;
    throw error;
  }
  return price;
};

export const createOrder = asyncHandler(async (req, res) => {
  const amount = getTagPrice();

  let tagData;
  try {
    tagData = validateTagPayload(req.body || {});
  } catch (validationError) {
    return res.status(validationError.statusCode || 400).json({
      success: false,
      message: validationError.message,
    });
  }

  try {
    const order = await razorpay.orders.create({
      amount: amount * 100,
      currency: "INR",
      receipt: `rak_${crypto.randomUUID().replace(/-/g, "").slice(0, 20)}`,
      notes: { userId: String(req.user._id), itemName: tagData.itemName },
    });

    const payment = await Payment.create({
      userId: req.user._id,
      orderId: order.id,
      amount,
      currency: "INR",
      status: "PENDING",
      tagData,
    });

    return res.status(201).json({
      success: true,
      message: "Payment order created.",
      key: process.env.RAZORPAY_KEY_ID,
      order: { id: order.id, amount: order.amount, currency: order.currency },
      amount,
      paymentId: payment._id,
    });
  } catch (error) {
    const status = error?.statusCode || 500;
    const message =
      error?.error?.description ||
      error?.message ||
      "Unable to initialize payment order.";
    console.error("Razorpay createOrder failed:", error);
    return res.status(status).json({
      success: false,
      message,
    });
  }
});

export const verifyPayment = asyncHandler(async (req, res) => {
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body || {};
  if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
    return res.status(400).json({ success: false, message: "Payment details are required." });
  }

  const payment = await Payment.findOne({ orderId: razorpay_order_id, userId: req.user._id });
  if (!payment) return res.status(404).json({ success: false, message: "Payment order not found." });

  if (payment.status === "SUCCESS" && payment.tag) {
    const existingTag = await Tag.findOne({ _id: payment.tag, userId: req.user._id }).select("+qrPdf");
    if (!existingTag) return res.status(409).json({ success: false, message: "Payment succeeded, but its tag needs support recovery." });
    const tagResponse = existingTag.toObject();
    const pdfBuffer = tagResponse.qrPdf;
    delete tagResponse.qrPdf;
    return res.status(200).json({
      success: true,
      message: "Payment already verified.",
      data: {
        tag: tagResponse,
        scanUrl: `${getFrontendUrl()}/scan/${existingTag.publicToken}`,
        pdf: pdfBuffer ? pdfBuffer.toString("base64") : null,
        pdfContentType: "application/pdf",
      },
    });
  }

  const generatedSignature = crypto.createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
    .update(`${razorpay_order_id}|${razorpay_payment_id}`).digest("hex");
  const received = Buffer.from(String(razorpay_signature), "hex");
  const generated = Buffer.from(generatedSignature, "hex");
  if (received.length !== generated.length || !crypto.timingSafeEqual(received, generated)) {
    return res.status(400).json({ success: false, message: "Invalid payment signature." });
  }

  const razorpayPayment = await razorpay.payments.fetch(razorpay_payment_id);
  if (
    razorpayPayment.order_id !== razorpay_order_id ||
    razorpayPayment.status !== "captured" ||
    razorpayPayment.amount !== payment.amount * 100 ||
    razorpayPayment.currency !== payment.currency
  ) {
    return res.status(400).json({ success: false, message: "Payment is not captured or details do not match." });
  }

  const claimed = await Payment.findOneAndUpdate(
    { _id: payment._id, status: "PENDING" },
    { $set: { status: "PROCESSING", paymentId: razorpay_payment_id } },
    { new: true }
  );
  if (!claimed) return res.status(409).json({ success: false, message: "Payment is already being processed. Refresh your tags shortly." });

  try {
    const created = await createTagForUser(req.user._id, payment.tagData);
    claimed.tag = created.tag._id;
    claimed.status = "SUCCESS";
    await claimed.save();

    return res.status(200).json({
      success: true,
      message: "Payment verified and Findsatu tag created successfully.",
      data: {
        tag: created.tag,
        scanUrl: created.scanUrl,
        pdf: created.pdfBuffer.toString("base64"),
        pdfContentType: "application/pdf",
      },
    });
  } catch (error) {
    console.error("Tag creation after successful payment failed:", error);
    return res.status(500).json({
      success: false,
      paymentCaptured: true,
      message: `Payment was received, but tag generation is delayed. Contact support with order ID: ${razorpay_order_id}`,
    });
  }
});
