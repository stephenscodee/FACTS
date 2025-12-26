"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const body_parser_1 = __importDefault(require("body-parser"));
const dotenv_1 = __importDefault(require("dotenv"));
const auth_1 = require("./routes/auth");
const companies_1 = require("./routes/companies");
const contacts_1 = require("./routes/contacts");
const invoices_1 = require("./routes/invoices");
const expenses_1 = require("./routes/expenses");
dotenv_1.default.config();
const app = (0, express_1.default)();
app.use((0, cors_1.default)());
app.use(body_parser_1.default.json());
// Routes
app.use("/auth", auth_1.authRouter);
app.use("/companies", companies_1.companiesRouter);
app.use("/contacts", contacts_1.contactsRouter);
app.use("/invoices", invoices_1.invoicesRouter);
app.use("/expenses", expenses_1.expensesRouter);
const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
