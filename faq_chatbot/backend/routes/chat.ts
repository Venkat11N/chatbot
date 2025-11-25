import { Router, Request, Response } from 'express';
import multer from 'multer';
import { generateResponse } from '../services/llm';
import fs from 'fs';

const router = Router();
const upload = multer({ storage: multer.memoryStorage() }); // Store in memory for simple forwarding

router.post('/', upload.single('audio'), async (req: Request, res: Response) => {
  const { message } = req.body;
  const audioFile = req.file;

  if (!message && !audioFile) {
    res.status(400).json({ error: "Message or Audio is required" });
    return;
  }

  try {
    let result;
    if (audioFile) {
      result = await generateResponse(message, audioFile.buffer, audioFile.mimetype);
      res.json({ reply: result.reply, transcription: result.transcription });
    } else {
      result = await generateResponse(message);
      res.json({ reply: result.reply });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

export default router;
