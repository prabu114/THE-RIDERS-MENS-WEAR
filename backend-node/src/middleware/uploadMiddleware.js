import multer from 'multer';

// Memory storage ensures Vercel / serverless compatibility (no local disk dependency)
export const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 20 * 1024 * 1024, // 20 MB
  },
});
