const { Router } = require('express');

const authRouter = require('./auth.routes');
const router = Router();

// mount routers
router.use('/auth/', authRouter);

module.exports = router;
