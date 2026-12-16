// Builds the Express app. Does NOT start listening - server.js does that.
const express = require('express');
const morgan = require('morgan');
const helmet = require('helmet');
const cors = require('cors');
const env = require('./config/env');
const routes = require('./routes');
const notFound = require('./middlewares/not-found');
const errorHandler = require('./middlewares/error-handler');

const app = express();

app.set('trust proxy', 1);
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(cors({
  origin: (origin, done) => done(null, !origin || env.corsOrigins.includes(origin)),
}));

// Request logging and JSON parsing run before the routes.
if (env.nodeEnv !== 'test') app.use(morgan('dev'));
app.use(express.json());

// Hub Contract: every endpoint lives under /api/v1
app.use('/api/v1', routes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
