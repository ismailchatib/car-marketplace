const express = require('express');
const Car = require('../models/Car');
const auth = require('../middleware/auth');
const router = express.Router();

router.get('/', async (req, res) => {
  const cars = await Car.find().populate('owner', 'name email').sort({ createdAt: -1 });
  res.json(cars);
});
router.get('/:id', async (req, res) => {
  const car = await Car.findById(req.params.id).populate('owner', 'name email');
  if (!car) return res.status(404).json({ message: 'Car not found' });
  res.json(car);
});
router.post('/', auth, async (req, res) => {
  try {
    const car = await Car.create({ ...req.body, owner: req.user._id });
    const fullCar = await car.populate('owner', 'name email');
    req.io.emit('car:created', fullCar);
    req.io.emit('notification:new', { message: `Nouvelle voiture ajoutee: ${car.title}` });
    res.status(201).json(fullCar);
  } catch (error) { res.status(400).json({ message: error.message }); }
});
router.put('/:id', auth, async (req, res) => {
  const car = await Car.findOneAndUpdate({ _id: req.params.id, owner: req.user._id }, req.body, { new: true }).populate('owner', 'name email');
  if (!car) return res.status(404).json({ message: 'Car not found or not yours' });
  req.io.emit('car:updated', car);
  res.json(car);
});
router.delete('/:id', auth, async (req, res) => {
  const car = await Car.findOneAndDelete({ _id: req.params.id, owner: req.user._id });
  if (!car) return res.status(404).json({ message: 'Car not found or not yours' });
  req.io.emit('car:deleted', { id: req.params.id });
  res.json({ message: 'Car deleted' });
});
module.exports = router;
