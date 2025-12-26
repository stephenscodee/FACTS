"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.contactsRouter = void 0;
const express_1 = __importDefault(require("express"));
const prisma_1 = __importDefault(require("../prisma"));
exports.contactsRouter = express_1.default.Router();
exports.contactsRouter.get('/', async (req, res) => {
    const { companyId } = req.query;
    try {
        const contacts = await prisma_1.default.contact.findMany({
            where: { companyId: String(companyId) }
        });
        res.json(contacts);
    }
    catch (error) {
        res.status(500).json({ error: 'Error fetching contacts' });
    }
});
exports.contactsRouter.post('/', async (req, res) => {
    try {
        const created = await prisma_1.default.contact.create({ data: req.body });
        res.status(201).json(created);
    }
    catch (error) {
        res.status(500).json({ error: 'Error creating contact' });
    }
});
exports.contactsRouter.get('/:id', async (req, res) => {
    try {
        const contact = await prisma_1.default.contact.findUnique({ where: { id: req.params.id } });
        res.json(contact);
    }
    catch (error) {
        res.status(500).json({ error: 'Error fetching contact' });
    }
});
