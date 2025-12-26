"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.companiesRouter = void 0;
const express_1 = __importDefault(require("express"));
const prisma_1 = __importDefault(require("../prisma"));
exports.companiesRouter = express_1.default.Router();
// Middleware placeholder for authentication
// In a real app, we'd verify JWT and attach companyId to req
exports.companiesRouter.get('/:id', async (req, res) => {
    try {
        const company = await prisma_1.default.company.findUnique({
            where: { id: req.params.id }
        });
        if (!company)
            return res.status(404).json({ error: 'Company not found' });
        res.json(company);
    }
    catch (error) {
        res.status(500).json({ error: 'Error fetching company' });
    }
});
exports.companiesRouter.patch('/:id', async (req, res) => {
    try {
        const updated = await prisma_1.default.company.update({
            where: { id: req.params.id },
            data: req.body
        });
        res.json(updated);
    }
    catch (error) {
        res.status(500).json({ error: 'Error updating company' });
    }
});
