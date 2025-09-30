const app = require('./app');
const winston = require('./config/winston');
const config = require('./config');

const PORT = config.port;

app.listen(PORT, () => {
  winston.info(`Server is running on port ${PORT}`)
})
