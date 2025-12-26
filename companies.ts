import express from 'express';
import prisma from '../prisma';

export const companiesRouter = express.Router();

// Middleware placeholder for authentication
// In a real app, we'd verify JWT and attach companyId to req

companiesRouter.get('/:id', async (req, res) => {
  try {
    const company = await prisma.company.findUnique({
      where: { id: req.params.id }
    });
    if (!company) return res.status(404).json({ error: 'Company not found' });
    res.json(company);
  } catch (error) {
    res.status(500).json({ error: 'Error fetching company' });
  }
});

companiesRouter.patch('/:id', async (req, res) => {
  try {
    const updated = await prisma.company.update({
      where: { id: req.params.id },
      data: req.body
    });
    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: 'Error updating company' });
  }
});
