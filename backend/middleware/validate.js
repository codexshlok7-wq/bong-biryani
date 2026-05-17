/**
 * Order Validation Middleware
 * Validates incoming order payloads before processing
 */

function validateOrder(req, res, next) {
  const { customer, items } = req.body;

  const errors = [];

  // Validate customer object
  if (!customer) {
    errors.push("Customer information is required.");
  } else {
    if (!customer.name || typeof customer.name !== "string" || customer.name.trim().length < 2) {
      errors.push("Customer name must be at least 2 characters.");
    }

    const phoneRegex = /^[6-9]\d{9}$/;
    if (!customer.phone || !phoneRegex.test(customer.phone.toString().trim())) {
      errors.push("A valid 10-digit Indian mobile number is required.");
    }

    if (!customer.address || typeof customer.address !== "string" || customer.address.trim().length < 10) {
      errors.push("Delivery address must be at least 10 characters.");
    }
  }

  // Validate items array
  if (!items || !Array.isArray(items) || items.length === 0) {
    errors.push("Order must contain at least one item.");
  } else {
    items.forEach((item, index) => {
      if (!item.id) errors.push(`Item at index ${index} is missing an ID.`);
      if (!item.name) errors.push(`Item at index ${index} is missing a name.`);
      if (typeof item.price !== "number" || item.price <= 0)
        errors.push(`Item at index ${index} has an invalid price.`);
      if (typeof item.quantity !== "number" || item.quantity < 1)
        errors.push(`Item at index ${index} has an invalid quantity.`);
    });
  }

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: "Validation failed",
      errors,
    });
  }

  next();
}

module.exports = { validateOrder };
