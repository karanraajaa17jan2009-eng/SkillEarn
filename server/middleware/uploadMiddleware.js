import multer from 'multer';

const storage = multer.memoryStorage();
const imageOnly = (_req, file, callback) => callback(null, file.mimetype.startsWith('image/'));

export const uploadImage = multer({ storage, fileFilter: imageOnly, limits: { fileSize: 5 * 1024 * 1024 } });
