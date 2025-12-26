"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.invoicesRouter = void 0;
const express_1 = __importDefault(require("express"));
const prisma_1 = __importDefault(require("../prisma"));
exports.invoicesRouter = express_1.default.Router();
exports.invoicesRouter.get('/', async (req, res) => {
    const { companyId } = req.query;
    try {
        const invoices = await prisma_1.default.invoice.findMany({
            where: { companyId: String(companyId) },
            include: { contact: true, items: true }
        });
        res.json(invoices);
    }
    catch (error) {
        res.status(500).json({ error: 'Error fetching invoices' });
    }
});
exports.invoicesRouter.post('/', async (req, res) => {
    try {
        const { items, ...invoiceData } = req.body;
        const created = await prisma_1.default.invoice.create({
            data: {
                ...invoiceData,
                items: {
                    create: items
                }
            },
            include: { items: true }
        });
        res.status(201).json(created);
    }
    catch (error) {
        res.status(500).json({ error: 'Error creating invoice' });
    }
});
exports.invoicesRouter.post('/:id/pay', async (req, res) => {
    try {
        const { id } = req.params;
        const { amount, method } = req.body;
        await prisma_1.default.$transaction([
            prisma_1.default.invoice.update({
                where: { id },
                data: { status: 'paid' }
            }),
            prisma_1.default.payment.create({
                data: { invoiceId: id, amount, method }
            })
        ]);
        res.json({ success: true });
    }
    catch (error) {
        res.status(500).json({ error: 'Error recording payment' });
    }
});
