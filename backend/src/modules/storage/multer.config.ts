import { memoryStorage } from 'multer';
import { BadRequestException } from '@nestjs/common';

// Types MIME autorisés pour tous les uploads
export const ALLOWED_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'application/pdf'
];

// Taille maximale : 5MB
export const MAX_FILE_SIZE = 5 * 1024 * 1024;

// Configuration Multer réutilisable
export const multerConfig = {
  storage: memoryStorage(),
  limits: {
    fileSize: MAX_FILE_SIZE,
    files: 2  // Max 2 fichiers par requête (chèque + pièce identité)
  },
  fileFilter: (
    req: any,
    file: Express.Multer.File,
    callback: (error: Error | null, acceptFile: boolean) => void
  ) => {
    if (ALLOWED_MIME_TYPES.includes(file.mimetype)) {
      callback(null, true);
    } else {
      callback(
        new BadRequestException(
          `Type de fichier non autorisé : ${file.mimetype}. ` +
          `Types acceptés : PDF, JPEG, PNG uniquement.`
        ),
        false
      );
    }
  }
};

// Configuration pour les images de salles (1 fichier max)
export const roomImageMulterConfig = {
  ...multerConfig,
  limits: {
    ...multerConfig.limits,
    files: 1
  }
};
