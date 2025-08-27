// server.js
import express from "express";
import axios from "axios";
import nodemailer from "nodemailer";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(express.json());

// Nodemailer config (Gmail)
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

// Test route
app.get("/", (req, res) => {
  res.send("✅ Server is working");
});

// Endpoint to update product after payment
app.post("/update-product", async (req, res) => {
  const { orderId, productData, buyerEmail } = req.body;

  try {
    // Example API call to Kinguin
    await axios.post(
      "https://api.kinguin.net/update-product", // fake placeholder
      {
        orderId,
        ...productData,
      },
      {
        headers: { Authorization: `Bearer ${process.env.KINGUIN_API_KEY}` },
      }
    );

    // Send email to buyer
    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: buyerEmail,
      subject: "✅ تم تحديث منتجك بنجاح",
      html: `<p>تم تحديث المنتج الخاص بك. الرابط الجديد: 
             <a href="${productData.link}">${productData.link}</a></p>`,
    });

    res.json({ success: true, message: "Product updated and email sent!" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: "حدث خطأ أثناء التحديث" });
  }
});

app.listen(3000, () => console.log("🚀 Server running on port 3000"));
