const User = require('../models/User');
const { error } = require('../utils/response');

module.exports = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);

    if (!user) {
      return error(res, 'User not found', 404);
    }

    if (!user.isPasswordReset) {
      return error(
        res,
        'Please reset your password before accessing the site',
        403
      );
    }

    next();

  } catch (err) {
    return error(res, err.message);
  }
};