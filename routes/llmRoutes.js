import express from "express";
import { generateResume, generateQuestions } from "../controllers/llmController.js";

const router = express.Router();

router.post("/generate-resume", generateResume);
router.post("/generate-questions", generateQuestions);

export default router;
