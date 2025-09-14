import axios from "axios";

const HF_MODEL = "bigscience/bloomz-560m";


export const generateResume = async (req, res) => {
  try {
    const { userData, jobDescription } = req.body;
    if (!userData || !jobDescription) {
      return res
        .status(400)
        .json({ error: "Missing input data (userData or jobDescription)" });
    }

    const prompt = [
      "You are an expert resume writer who creates ATS-friendly resumes.",
      "Given the user details and the job description, produce a concise professional resume.",
      "Include sections: Name, Contact, Professional Summary, Skills, Experience, Education.",
      "Make the language action-oriented and tailored to the job description's keywords.",
      "",
      `User details: ${JSON.stringify(userData)}`,
      `Job description: ${jobDescription}`,
    ].join("\n");

    const payload = {
      inputs: prompt,
      parameters: {
        max_new_tokens: 512,
        temperature: 0.2,
        top_p: 0.95,
      },
      options: { wait_for_model: true },
    };

    const response = await axios.post(
      "https://api-inference.huggingface.co/models/google/flan-t5-base",
      {
        inputs: `Generate a resume for this job: ${jobDescription}. User: ${JSON.stringify(
          userData
        )}`,
      },
      {
        headers: {
          Authorization: `Bearer ${process.env.HF_API_KEY}`,
          "Content-Type": "application/json",
        },
        timeout: 120000,
      }
    );

    const generatedText = Array.isArray(response.data)
      ? response.data[0]?.generated_text
      : response.data?.generated_text;

    if (!generatedText) {
      console.error("Unexpected HF response:", response.data);
      return res.status(502).json({
        error: "Unexpected response from Hugging Face",
        raw: response.data,
      });
    }

    return res.json({ resume: generatedText.trim() });
  } catch (error) {
    console.error(
      "Error calling Hugging Face (generateResume):",
      error.response?.data || error.message
    );
    const details =
      error.response?.data?.error || error.response?.data || error.message;
    return res
      .status(500)
      .json({ error: "Failed to generate resume", details });
  }
};

export const generateQuestions = async (req, res) => {
  try {
    const { resume, jobDescription } = req.body;
    if (!resume || !jobDescription) {
      return res
        .status(400)
        .json({ error: "Missing input data (resume or jobDescription)" });
    }

    const prompt = [
      "You are an experienced technical interviewer who writes clear interview questions.",
      "Based on the resume and the job description, create 5 concise interview questions that test job-relevant skills.",
      "Return the questions as a numbered list or as plain text—one question per line.",
      "",
      `Resume: ${resume}`,
      `Job description: ${jobDescription}`,
    ].join("\n");

    const payload = {
      inputs: prompt,
      parameters: {
        max_new_tokens: 256,
        temperature: 0.3,
        top_p: 0.9,
      },
      options: { wait_for_model: true },
    };

    const response = await axios.post(
      `https://api-inference.huggingface.co/models/${HF_MODEL}`,
      payload,
      {
        headers: {
          Authorization: `Bearer ${process.env.HF_API_KEY}`,
          "Content-Type": "application/json",
        },
        timeout: 120000,
      }
    );

    // 4) extract generated text safely
    const generatedText = Array.isArray(response.data)
      ? response.data[0]?.generated_text
      : response.data?.generated_text;

    if (!generatedText) {
      console.error("Unexpected HF response (questions):", response.data);
      return res.status(502).json({
        error: "Unexpected response from Hugging Face",
        raw: response.data,
      });
    }

    // 5) return questions text
    return res.json({ questions: generatedText.trim() });
  } catch (error) {
    console.error(
      "Error calling Hugging Face (generateQuestions):",
      error.response?.data || error.message
    );
    const details =
      error.response?.data?.error || error.response?.data || error.message;
    return res
      .status(500)
      .json({ error: "Failed to generate questions", details });
  }
};
