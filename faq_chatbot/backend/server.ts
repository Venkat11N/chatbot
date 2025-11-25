import express from 'express';
import cors from 'cors';
import { PORT } from './config';
import chatRoutes from './routes/chat';

const app = express();

app.use(cors());
app.use(express.json());

app.use('/api/chat', chatRoutes);

app.get('/', (req, res) => {
  res.send('FAQ Chatbot Backend is running');
});

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
