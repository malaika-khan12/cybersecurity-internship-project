const { verifySignUp } = require("../middlewares");
const controller = require("../controllers/auth.controller");
const validator = require("validator");

module.exports = function(app) {
  app.use(function(req, res, next) {
    res.header(
      "Access-Control-Allow-Headers",
      "x-access-token, Origin, Content-Type, Accept"
    );
    next();
  });

  // Signup route with validation & sanitization
  app.post(
    "/api/auth/signup",
    [
      verifySignUp.checkDuplicateUsernameOrEmail,
      verifySignUp.checkRolesExisted
    ],
    (req, res, next) => {
      // Validate email
      if (!validator.isEmail(req.body.email)) {
        return res.status(400).send({ message: "Invalid email format." });
      }

      // Validate username length
      if (!validator.isLength(req.body.username, { min: 3 })) {
        return res.status(400).send({ message: "Username must be at least 3 characters long." });
      }

      // Validate password strength
      if (!validator.isStrongPassword(req.body.password, { minLength: 6 })) {
        return res.status(400).send({ message: "Password must be stronger (min 6 characters, include numbers and letters)." });
      }

      // Sanitize inputs
      req.body.username = validator.escape(req.body.username);
      req.body.email = validator.normalizeEmail(req.body.email);

      next();
    },
    controller.signup
  );

  // Signin route (no validation needed, only login)
  app.post("/api/auth/signin", controller.signin);
};
