// routes/master/role.js
const express = require('express');
const router = express.Router();
const Role = require('../../models/Role');
const auth = require('../../middleware/authMiddleware');
const role = require('../../middleware/roleMiddleware');

router.use(auth, role('SuperAdmin'));

router.post('/', async (req, res) => {
  try {
    const r = new Role({ roleName: req.body.roleName });
    await r.save();
    res.status(201).json(r);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

router.get('/', async (req, res) => {
  const items = await Role.find();
  res.json(items);
});

router.put('/:id', async (req, res) => {
  const item = await Role.findByIdAndUpdate(req.params.id, req.body, { new: true });
  res.json(item);
});

router.delete('/:id', async (req, res) => {
  await Role.findByIdAndDelete(req.params.id);
  res.json({ message: 'Deleted' });
});

module.exports = router;
