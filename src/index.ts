import express from "express";
import healthRouter from "./routes/health.js";

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

app.use("/health", healthRouter);

app.get("/", (_req, res) => {
  res.json({ message: "Test Client App" });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

export default app;
