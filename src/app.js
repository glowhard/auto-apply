const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const { errorHandler, notFound } = require('./middlewares/error.middleware');
const routes = require('./routes');

// initialize express app
const app = express();

const corsOptions = {
  // origin: 'http://localhost:5173',
  origin: '*',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
  allowedHeaders: ['Origin', 'X-Requested-With', 'Content-Type', 'Accept', 'Authorization', 'priority'],
  exposedHeaders: ['Authorization', 'BearerToken'],
};

// middlewares
app.set('trust proxy', 1);
app.use(cors(corsOptions));
app.use(helmet());
app.use(compression());
morgan.token('timestamp', () => new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }));
morgan.token('ip', (req) => req.ip);
app.use(morgan('[:timestamp] :ip - :method :url :status :res[content-length] - :response-time ms'));
app.use(express.json({ limit: '5mb' }));
app.use(express.urlencoded({ limit: '5mb', extended: true }));

if (process.env.NODE_ENV !== 'local') {
  app.set('trust proxy', 1);
}

// rate limiting
const limiter = rateLimit({
  windowMs: 1 * 60 * 1000, // 1 minute
  max: 100, // limit each IP to 100 requests per windowMs
});
app.use(limiter);

// default route
app.get('/', (req, res) => {
  res.send('career-flow in action');
});

// health check
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    message: 'career-flow is healthy',
  });
});

// api routes
app.use('/api/v1', routes);

// error handling
app.use(notFound);
app.use(errorHandler);

module.exports = app;
