import dotenv from "dotenv";
dotenv.config();

import express from "express";
import cors from "cors";

import llmRoutes from "./routes/llmRoutes.js";

const app = express();
app.use(cors());
app.use(express.json());

console.log("HF Key Loaded:", process.env.HF_API_KEY ? "Yes" : "No");

app.use("/api", llmRoutes);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
