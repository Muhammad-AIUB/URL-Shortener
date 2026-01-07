const AppError = require('../utils/AppError');

function validate(schema) {
  return (req, res, next) => {
    try {
      schema.parse(req.body);
      next();
    } catch (error) {
      const message = error.errors[0].message;
      next(new AppError(message, 400));
    }
  };
}

module.exports = validate;
