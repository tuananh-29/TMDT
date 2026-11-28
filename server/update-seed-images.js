require('dotenv').config();
const mongoose = require('mongoose');
const fs = require('fs'), path = require('path');
const M = require('./models');

(async () => {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/chodocu');
  const dir = path.join(__dirname, 'uploads');
  let n = 0;
  for (const p of await M.Product.find({ 'images.0': { $exists: true } })) {
    const imgs = p.images.map(u => {
      const m = u.match(/^(.*\/uploads\/(seed-\d+-\d+))\.svg$/);
      return m && fs.existsSync(path.join(dir, m[2] + '.jpg')) ? m[1] + '.jpg' : u;
    });
    if (imgs.some((u, i) => u !== p.images[i])) {
      await M.Product.updateOne({ _id: p._id }, { $set: { images: imgs } });
      n++;
    }
  }
  console.log(`✅ Đã cập nhật ảnh cho ${n} sản phẩm`);
  process.exit(0);
})();
