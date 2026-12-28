const jwt = require('jsonwebtoken');

function authenticated(req, res, next) {
  try {
    const token = req.get('Authorization')?.match(/^Bearer (.+)$/)?.[1];
    req.account = jwt.verify(token, process.env.JWT_SECRET);
    if (!req.account.username) throw new Error('Invalid account');
  } catch {
    return res.status(401).json({ message: '다시 로그인해주세요.' });
  }
  next();
}

function admin(req, res, next) {
  if (req.account.role !== 1) return res.sendStatus(403);
  next();
}

module.exports = { authenticated, admin };
