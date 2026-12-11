// Runs a plain JS validator function against req (req.body, req.params, req.query)
// and forwards any validation errors to the centralized errorHandler.
function validate(validatorFn) {
  return (req, res, next) => {
    const errors = validatorFn(req);

    if (Array.isArray(errors) && errors.length > 0) {
      const err = new Error(errors[0].message || "Validation failed");
      err.status = 400;
      err.errors = errors;
      return next(err);
    }

    next();
  };
}

module.exports = validate;
