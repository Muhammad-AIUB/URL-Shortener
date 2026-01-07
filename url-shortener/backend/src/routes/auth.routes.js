const express = require('express');
const { register, login } = require('../controller/auth.controller');
const validate = require('../middlewares/validate.middleware');
const {
  registerSchema,
  loginSchema,
} = require('../validator/auth.schema');

const router = express.Router();

router.post('/register', validate(registerSchema), register);
router.post('/login', validate(loginSchema), login);

module.exports = router;
