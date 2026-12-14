const express = require('express');
const { protect, authorizeRoles } = require('../middleware/auth');
const { generateJobAdvertisement } = require('../services/geminiService');

const router = express.Router();

router.use(protect, authorizeRoles('company'));

// Generate AI Job Advertisement (editable draft; never auto-published)
router.post('/generate-ad', async (req, res, next) => {
  try {
    const { prompt } = req.body;
    if (!prompt || String(prompt).trim().length < 15) {
      return res.status(400).json({
        message: 'Please enter a descriptive recruitment prompt (at least 15 characters).',
      });
    }

    const result = await generateJobAdvertisement(prompt.trim(), req.company);
    res.json(result);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
