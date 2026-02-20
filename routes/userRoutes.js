const express = require('express');
const router = express.Router();
const userController = require('../controllers/userControllers');
const { protect } = require('../middlewares/auth');

router.get('/name/:username', userController.getUserByName);
router.get('/:id', userController.getUserById);
router.put('/:id', protect, userController.updateUserProfile);
router.delete('/:id', protect, userController.deleteUser);

module.exports = router;
