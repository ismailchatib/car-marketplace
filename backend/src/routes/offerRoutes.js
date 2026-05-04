const express = require('express');
const Offer = require('../models/Offer');
const auth = require('../middleware/auth');
const router = express.Router();

router.get('/', auth, async (req, res) => {
  const offers = await Offer.find({ buyer: req.user._id }).populate('car').populate('buyer', 'name email').sort({ createdAt: -1 });
  res.json(offers);
});
router.get('/:id', auth, async (req, res) => {
  const offer = await Offer.findById(req.params.id).populate('car').populate('buyer', 'name email');
  if (!offer) return res.status(404).json({ message: 'Offer not found' });
  res.json(offer);
});
router.post('/', auth, async (req, res) => {
  try {
    const offer = await Offer.create({ ...req.body, buyer: req.user._id });
    const fullOffer = await offer.populate(['car', { path: 'buyer', select: 'name email' }]);
    req.io.emit('offer:created', fullOffer);
    req.io.emit('notification:new', { message: `Nouvelle offre: ${offer.amount}$` });
    res.status(201).json(fullOffer);
  } catch (error) { res.status(400).json({ message: error.message }); }
});
router.put('/:id', auth, async (req, res) => {
  const offer = await Offer.findOneAndUpdate({ _id: req.params.id, buyer: req.user._id }, req.body, { new: true }).populate('car').populate('buyer', 'name email');
  if (!offer) return res.status(404).json({ message: 'Offer not found or not yours' });
  req.io.emit('offer:updated', offer);
  res.json(offer);
});
router.delete('/:id', auth, async (req, res) => {
  const offer = await Offer.findOneAndDelete({ _id: req.params.id, buyer: req.user._id });
  if (!offer) return res.status(404).json({ message: 'Offer not found or not yours' });
  req.io.emit('offer:deleted', { id: req.params.id });
  res.json({ message: 'Offer deleted' });
});
module.exports = router;
