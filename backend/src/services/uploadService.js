const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const multer = require('multer');
const { v2: cloudinary } = require('cloudinary');

const PUBLIC_UPLOAD_DIR = path.join(__dirname, '../../uploads/public');
const PRIVATE_UPLOAD_DIR = path.join(__dirname, '../../uploads/private_verifications');

fs.mkdirSync(PUBLIC_UPLOAD_DIR, { recursive: true });
fs.mkdirSync(PRIVATE_UPLOAD_DIR, { recursive: true });

const isCloudinaryConfigured = () =>
  Boolean(
    process.env.CLOUDINARY_CLOUD_NAME &&
      process.env.CLOUDINARY_API_KEY &&
      process.env.CLOUDINARY_API_SECRET
  );

const initCloudinary = () => {
  if (isCloudinaryConfigured()) {
    cloudinary.config({
      cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
      api_key: process.env.CLOUDINARY_API_KEY,
      api_secret: process.env.CLOUDINARY_API_SECRET,
    });
  }
};

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB

const ALLOWED_EXTENSIONS = {
  resume: ['.pdf', '.doc', '.docx'],
  logo: ['.png', '.jpg', '.jpeg', '.webp'],
  verification: ['.pdf', '.png', '.jpg', '.jpeg'],
};

const ALLOWED_MIMES = {
  resume: [
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  ],
  logo: ['image/png', 'image/jpeg', 'image/jpg', 'image/webp'],
  verification: ['application/pdf', 'image/png', 'image/jpeg', 'image/jpg'],
};

const createUploadMiddleware = (category) =>
  multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: MAX_FILE_SIZE },
    fileFilter: (req, file, cb) => {
      const ext = path.extname(file.originalname || '').toLowerCase();
      const allowedExt = ALLOWED_EXTENSIONS[category] || [];
      const allowedMime = ALLOWED_MIMES[category] || [];

      if (!allowedExt.includes(ext) || !allowedMime.includes(file.mimetype)) {
        const err = new Error(
          `Invalid file type for ${category}. Allowed formats: ${allowedExt.join(', ')}`
        );
        err.statusCode = 400;
        return cb(err);
      }
      cb(null, true);
    },
  });

const uploadBufferToCloudinary = (buffer, options) =>
  new Promise((resolve, reject) => {
    initCloudinary();
    const stream = cloudinary.uploader.upload_stream(options, (error, result) => {
      if (error) return reject(error);
      resolve(result);
    });
    stream.end(buffer);
  });

const saveUploadedFile = async (file, { folder = 'general', isPrivate = false } = {}) => {
  const ext = path.extname(file.originalname || '').toLowerCase();
  const safeBase = path
    .basename(file.originalname || 'file', ext)
    .replace(/[^a-zA-Z0-9_-]/g, '_')
    .slice(0, 40);
  const uniqueName = `${Date.now()}_${crypto.randomBytes(4).toString('hex')}_${safeBase}${ext}`;

  if (isCloudinaryConfigured()) {
    const resourceType = ext === '.pdf' || ext === '.doc' || ext === '.docx' ? 'raw' : 'image';
    const result = await uploadBufferToCloudinary(file.buffer, {
      folder: isPrivate ? `skillmatch/private/${folder}` : `skillmatch/public/${folder}`,
      resource_type: resourceType,
      type: isPrivate ? 'authenticated' : 'upload',
      public_id: uniqueName.replace(ext, ''),
    });

    return {
      originalName: file.originalname,
      fileName: uniqueName,
      mimeType: file.mimetype,
      size: file.size,
      storageType: 'cloudinary',
      urlOrPath: result.secure_url,
      publicId: result.public_id,
    };
  }

  // Local storage fallback (public vs private_verifications directory)
  const baseDir = isPrivate ? PRIVATE_UPLOAD_DIR : PUBLIC_UPLOAD_DIR;
  const targetDir = path.join(baseDir, folder);
  fs.mkdirSync(targetDir, { recursive: true });
  const diskPath = path.join(targetDir, uniqueName);
  await fs.promises.writeFile(diskPath, file.buffer);

  return {
    originalName: file.originalname,
    fileName: uniqueName,
    mimeType: file.mimetype,
    size: file.size,
    storageType: 'local',
    urlOrPath: isPrivate
      ? path.join(folder, uniqueName)
      : `/uploads/public/${folder}/${uniqueName}`,
    publicId: '',
  };
};

const getPrivateFilePath = (relativePath) => {
  const normalized = path.normalize(relativePath).replace(/^(\.\.(\/|\\|$))+/, '');
  const fullPath = path.resolve(PRIVATE_UPLOAD_DIR, normalized);
  if (!fullPath.startsWith(path.resolve(PRIVATE_UPLOAD_DIR))) {
    throw new Error('Unauthorized file path');
  }
  return fullPath;
};

const getSignedCloudinaryUrl = (publicId, mimeType) => {
  initCloudinary();
  const resourceType = mimeType && mimeType.includes('pdf') ? 'raw' : 'image';
  return cloudinary.url(publicId, {
    resource_type: resourceType,
    type: 'authenticated',
    sign_url: true,
    expires_at: Math.floor(Date.now() / 1000) + 300,
  });
};

module.exports = {
  PUBLIC_UPLOAD_DIR,
  PRIVATE_UPLOAD_DIR,
  createUploadMiddleware,
  saveUploadedFile,
  getPrivateFilePath,
  getSignedCloudinaryUrl,
  isCloudinaryConfigured,
};
