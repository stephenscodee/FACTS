import express from 'express';
import prisma from '../prisma';

export const invoicesRouter = express.Router();

invoicesRouter.get('/', async (req, res) => {
  const { companyId } = req.query;
  try {
    const invoices = await prisma.invoice.findMany({
      where: { companyId: String(companyId) },
      include: { contact: true, items: true }
    });
    res.json(invoices);
  } catch (error) {
    res.status(500).json({ error: 'Error fetching invoices' });
  }
});

invoicesRouter.post('/', async (req, res) => {
  try {
    const { items, ...invoiceData } = req.body;
    
    const created = await prisma.invoice.create({
      data: {
        ...invoiceData,
        items: {
          create: items
        }
      },
      include: { items: true }
    });
    res.status(201).json(created);
  } catch (error) {
    res.status(500).json({ error: 'Error creating invoice' });
  }
});

invoicesRouter.post('/:id/pay', async (req, res) => {
  try {
    const { id } = req.params;
    const { amount, method } = req.body;
    
    await prisma.$transaction([
      prisma.invoice.update({
        where: { id },
        data: { status: 'paid' }
      }),
      prisma.payment.create({
        data: { invoiceId: id, amount, method }
      })
    ]);
    
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Error recording payment' });
  }
});
