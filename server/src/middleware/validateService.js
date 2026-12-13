import { body, param, validationResult } from "express-validator";

export const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const error = new Error(errors.array().map((e) => e.msg).join(", "));
    error.status = 400;
    return next(error);
  }
  next();
};

// Validation for POST /api/services - create
export const createServiceValidator = [
  body("name")
    .not()
    .isEmpty()
    .withMessage("Name is required"),

  body("url")
    .isURL({ protocols: ["http", "https"], require_protocol: true, require_tld: false })
    .withMessage("URL must be http or https"),

    body("intervalSeconds")
    .optional()
    .isInt({ min: 10, max: 3600 })
    .withMessage("IntervalSeconds must be between 10 and 3600")
    .toInt(),
  
  body("failureThreshold")
    .optional()
    .isInt({ min: 1, max: 10 })
    .withMessage("FailureThreshold must be between 1 and 10")
    .toInt(),

  body("isActive")
    .optional()
    .isBoolean()
    .withMessage("isActive must be a boolean"),

  handleValidationErrors,
];

// Validation for PUT /api/services/:id - update
export const updateServiceValidator = [
  param("id")
    .isMongoId()
    .withMessage("Invalid ID"),

  body("name")
    .optional()
    .not()
    .isEmpty()
    .withMessage("Name cannot be empty"),

  body("url")
    .optional()
    .isURL({ protocols: ["http", "https"], require_protocol: true, require_tld: false })
    .withMessage("URL must be http or https"),

  body("intervalSeconds")
    .optional()
    .isInt({ min: 10, max: 3600 })
    .withMessage("IntervalSeconds must be between 10 and 3600"),

  body("failureThreshold")
    .optional()
    .isInt({ min: 1, max: 10 })
    .withMessage("FailureThreshold must be between 1 and 10"),

  body("isActive")
    .optional()
    .isBoolean()
    .withMessage("isActive must be a boolean"),

  handleValidationErrors,
];

// Validation for GET /api/services/:id and DELETE /api/services/:id
export const idParamValidator = [
  param("id")
    .isMongoId()
    .withMessage("Invalid ID"),

  handleValidationErrors,
];
