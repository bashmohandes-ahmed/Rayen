const express = require('express');
const mongoose = require('mongoose');
const path = require('path');
const crypto = require('crypto');

// Configuration comes from the environment — never commit real credentials.
// See project/.env.example for the variable names.
const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/rayen-simple';

// --- Password hashing (Node built-in scrypt, no extra dependency) ---
function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}
function verifyPassword(password, stored) {
  if (!stored || !stored.includes(':')) {
    // Legacy plaintext record from before hashing was introduced.
    return { ok: password === stored, legacy: true };
  }
  const [salt, hash] = stored.split(':');
  const candidate = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(hash, 'hex');
  const ok = candidate.length === expected.length && crypto.timingSafeEqual(candidate, expected);
  return { ok, legacy: false };
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
function validateSignup({ username, email, password, role }) {
  if (!username || String(username).trim().length < 2) return 'اسم المستخدم قصير جدًا';
  if (!EMAIL_RE.test(String(email || '').trim())) return 'بريد إلكتروني غير صالح';
  if (!password || String(password).length < 8) return 'كلمة المرور يجب أن تكون 8 أحرف على الأقل';
  if (role && !['customer', 'seller'].includes(role)) return 'نوع حساب غير صالح';
  return null;
}

const userSchema = new mongoose.Schema({
  username: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true }, // scrypt hash, never plaintext
  role: { type: String, enum: ['customer', 'seller'], default: 'customer' },
  status: { type: String, enum: ['pending', 'approved'], default: 'pending' }
});
const User = mongoose.models.User || mongoose.model('User', userSchema);

const productSchema = new mongoose.Schema({
  name: String,
  price: Number,
  images: [String],
  video: String,
  seller: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
});
const Product = mongoose.models.Product || mongoose.model('Product', productSchema);

const orderSchema = new mongoose.Schema({
  product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
  buyer: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
});
const Order = mongoose.models.Order || mongoose.model('Order', orderSchema);

const app = express();
app.use(express.json({ limit: '100kb' }));
// public/ lives at the repository root, one level above project/.
app.use(express.static(path.join(__dirname, '..', 'public')));

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected' });
});

// API لتسجيل مستخدم جديد
app.post('/api/signup', async (req, res) => {
  const { username, email, password, role } = req.body || {};
  const error = validateSignup({ username, email, password, role });
  if (error) return res.status(400).json({ message: error });
  try {
    const user = new User({
      username: String(username).trim(),
      email: String(email).trim().toLowerCase(),
      password: hashPassword(String(password)),
      role: role || 'customer'
    });
    await user.save();
    return res.status(201).json({ message: 'تم إنشاء الحساب بنجاح' });
  } catch (err) {
    if (err && err.code === 11000) return res.status(409).json({ message: 'هذا البريد مسجل بالفعل' });
    console.error('signup failed:', err.message);
    return res.status(500).json({ message: 'حدث خطأ في الخادم' });
  }
});

// API لتسجيل الدخول
app.post('/api/login', async (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) return res.status(400).json({ message: 'أدخل البريد وكلمة المرور' });
  try {
    const user = await User.findOne({ email: String(email).trim().toLowerCase() });
    if (!user) return res.status(401).json({ message: 'بيانات خاطئة' });
    const { ok, legacy } = verifyPassword(String(password), user.password);
    if (!ok) return res.status(401).json({ message: 'بيانات خاطئة' });
    if (legacy) { // transparently upgrade old plaintext records
      user.password = hashPassword(String(password));
      await user.save();
    }
    // Never return the password hash to the client.
    return res.json({
      message: 'تم تسجيل الدخول',
      user: { id: user._id, username: user.username, email: user.email, role: user.role, status: user.status }
    });
  } catch (err) {
    console.error('login failed:', err.message);
    return res.status(500).json({ message: 'حدث خطأ في الخادم' });
  }
});

app.use('/api', (req, res) => res.status(404).json({ message: 'غير موجود' }));

if (require.main === module) {
  mongoose.connect(MONGODB_URI)
    .then(() => console.log('Connected to MongoDB'))
    .catch((err) => console.error('MongoDB connection failed:', err.message));
  app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
}

module.exports = { app, hashPassword, verifyPassword, validateSignup };
