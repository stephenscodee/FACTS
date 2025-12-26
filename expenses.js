"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.expensesRouter = void 0;
const express_1 = __importDefault(require("express"));
const prisma_1 = __importDefault(require("../prisma"));
exports.expensesRouter = express_1.default.Router();
exports.expensesRouter.get('/', async (req, res) => {
    const { companyId } = req.query;
    try {
        const expenses = await prisma_1.default.expense.findMany({
            where: { companyId: String(companyId) }
        });
        res.json(expenses);
    }
    catch (error) {
        res.status(500).json({ error: 'Error fetching expenses' });
    }
});
exports.expensesRouter.post('/', async (req, res) => {
    try {
        const created = await prisma_1.default.expense.create({ data: req.body });
        res.status(201).json(created);
    }
    catch (error) {
        res.status(500).json({ error: 'Error creating expense' });
    }
});
