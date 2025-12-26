import express from "express";
import cors from "cors";
import bodyParser from "body-parser";
import dotenv from "dotenv";
import { authRouter } from "./routes/auth";
import { companiesRouter } from "./routes/companies";
import { contactsRouter } from "./routes/contacts";
import { invoicesRouter } from "./routes/invoices";
import { expensesRouter } from "./routes/expenses";

dotenv.config();

const app = express();
app.use(cors());
app.use(bodyParser.json());

// Routes
app.use("/auth", authRouter);
app.use("/companies", companiesRouter);
app.use("/contacts", contactsRouter);
app.use("/invoices", invoicesRouter);
app.use("/expenses", expensesRouter);

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
