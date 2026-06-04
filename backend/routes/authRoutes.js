import express from 'express';
import { signupUser, loginUser, listUsers, findUserByIdentifier } from '../controllers/authController.js';

const router = express.Router();

router.post('/signup', signupUser);
router.post('/login', loginUser);
// DEBUG routes (remove in production)
router.get('/debug/users', listUsers);
router.get('/debug/find', findUserByIdentifier);

export default router;
