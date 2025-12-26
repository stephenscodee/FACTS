"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.authRouter = void 0;
const express_1 = __importDefault(require("express"));
const bcrypt_1 = __importDefault(require("bcrypt"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const prisma_1 = __importDefault(require("../prisma"));
exports.authRouter = express_1.default.Router();
exports.authRouter.post('/register', async (req, res) => {
    try {
        const { name, email, password, companyName } = req.body;
        const existingUser = await prisma_1.default.user.findUnique({ where: { email } });
        if (existingUser) {
            return res.status(400).json({ error: 'User already exists' });
        }
        const hashedPassword = await bcrypt_1.default.hash(password, 10);
        const result = await prisma_1.default.$transaction(async (tx) => {
            const company = await tx.company.create({
                data: { name: companyName }
            });
            const user = await tx.user.create({
                data: {
                    name,
                    email,
                    password: hashedPassword,
                    companyId: company.id,
                    role: 'owner'
                }
            });
            return { user, company };
        });
        const token = jsonwebtoken_1.default.sign({ userId: result.user.id, companyId: result.company.id }, process.env.JWT_SECRET || 'dev_secret', { expiresIn: '7d' });
        res.status(201).json({ token, user: { id: result.user.id, email: result.user.email, name: result.user.name } });
    }
    catch (error) {
        res.status(500).json({ error: 'Error creating user' });
    }
});
exports.authRouter.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await prisma_1.default.user.findUnique({ where: { email } });
        if (!user) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }
        const isPasswordValid = await bcrypt_1.default.compare(password, user.password);
        if (!isPasswordValid) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }
        const token = jsonwebtoken_1.default.sign({ userId: user.id, companyId: user.companyId }, process.env.JWT_SECRET || 'dev_secret', { expiresIn: '7d' });
        res.json({ token, user: { id: user.id, email: user.email, name: user.name } });
    }
    catch (error) {
        res.status(500).json({ error: 'Error logging in' });
    }
});
