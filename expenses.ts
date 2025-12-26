import express from 'express';
import prisma from '../prisma';

export const expensesRouter = express.Router();

expensesRouter.get('/', async (req, res) => {
  const { companyId } = req.query;
  try {
    const expenses = await prisma.expense.findMany({
      where: { companyId: String(companyId) }
    });
    res.json(expenses);
  } catch (error) {
    res.status(500).json({ error: 'Error fetching expenses' });
  }
});

expensesRouter.post('/', async (req, res) => {
  try {
    const created = await prisma.expense.create({ data: req.body });
    res.status(201).json(created);
  } catch (error) {
    res.status(500).json({ error: 'Error creating expense' });
  }
});
