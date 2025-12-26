import express from 'express';
import prisma from '../prisma';

export const contactsRouter = express.Router();

contactsRouter.get('/', async (req, res) => {
  const { companyId } = req.query;
  try {
    const contacts = await prisma.contact.findMany({
      where: { companyId: String(companyId) }
    });
    res.json(contacts);
  } catch (error) {
    res.status(500).json({ error: 'Error fetching contacts' });
  }
});

contactsRouter.post('/', async (req, res) => {
  try {
    const created = await prisma.contact.create({ data: req.body });
    res.status(201).json(created);
  } catch (error) {
    res.status(500).json({ error: 'Error creating contact' });
  }
});

contactsRouter.get('/:id', async (req, res) => {
    try {
      const contact = await prisma.contact.findUnique({ where: { id: req.params.id } });
      res.json(contact);
    } catch (error) {
      res.status(500).json({ error: 'Error fetching contact' });
    }
});
