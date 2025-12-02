import express from "express";
import cors from "cors";
import workflowRoutes from "./routes/workflow";
import documentRoutes from "./routes/documents";

const app = express();

app.use(cors());
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true }));

app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});


app.use("/api", workflowRoutes);
app.use("/api", documentRoutes);

export default app;
