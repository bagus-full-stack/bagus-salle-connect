import { Injectable, Logger, HttpException, HttpStatus } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../prisma/prisma.service';
import * as fs from 'fs';
import * as path from 'path';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class StorageService {
  private readonly logger = new Logger(StorageService.name);
  
  private uploadDir: string;
  private baseUrl: string;

  private readonly ALLOWED_MIME_TYPES = {
    'cheques': ['application/pdf', 'image/jpeg', 'image/png'],
    'ids': ['application/pdf', 'image/jpeg', 'image/png'],
    'room-images': ['image/jpeg', 'image/png', 'image/webp'],
    'invoices': ['application/pdf']
  };
  
  private readonly MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB

  // Magic bytes mapping (hex)
  private readonly MAGIC_BYTES: Record<string, string[]> = {
    'application/pdf': ['25504446'],
    'image/jpeg': ['ffd8ffe0', 'ffd8ffe1', 'ffd8ffe2'],
    'image/png': ['89504e47'],
    'image/webp': ['52494646'] // Actually RIFF, and WEBP is further down, but basic check is fine
  };

  constructor(
    private config: ConfigService,
    private prisma: PrismaService
  ) {
    this.uploadDir = this.config.get<string>('storage.uploadDir') || './uploads';
    this.baseUrl = this.config.get<string>('storage.baseUrl') || 'http://localhost:3000/uploads';
  }

  async validateAndUpload(
    file: Express.Multer.File,
    folder: 'cheques' | 'ids' | 'room-images' | 'invoices'
  ): Promise<{ key: string; url: string }> {
    
    // VALIDATION :
    // - taille max 5MB
    if (file.size > this.MAX_FILE_SIZE) {
      throw new HttpException('Fichier trop volumineux (max 5MB)', HttpStatus.BAD_REQUEST);
    }
    
    // - MIME type autorisé
    const allowedMimes = this.ALLOWED_MIME_TYPES[folder];
    if (!allowedMimes.includes(file.mimetype)) {
      throw new HttpException(`Format non autorisé. Attendus: ${allowedMimes.join(', ')}`, HttpStatus.BAD_REQUEST);
    }

    // - magic bytes validation (anti-spoofing)
    const fileHeader = file.buffer.toString('hex', 0, 4).toLowerCase();
    const validSignatures = this.MAGIC_BYTES[file.mimetype] || [];
    
    const isValidSignature = validSignatures.some(sig => fileHeader.startsWith(sig));
    if (validSignatures.length > 0 && !isValidSignature) {
      this.logger.warn(`Signature invalide pour le type ${file.mimetype}: ${fileHeader}`);
      throw new HttpException('Contenu du fichier invalide ou corrompu', HttpStatus.BAD_REQUEST);
    }
    
    // CRÉATION DOSSIER si inexistant :
    const folderPath = path.join(this.uploadDir, folder);
    if (!fs.existsSync(folderPath)) {
      fs.mkdirSync(folderPath, { recursive: true });
    }
    
    // NOM DE FICHIER SÉCURISÉ (UUID — pas de nom original) :
    const ext = path.extname(file.originalname).toLowerCase();
    const filename = `${uuidv4()}${ext}`;
    const filePath = path.join(folderPath, filename);
    const key = `${folder}/${filename}`;
    
    // ÉCRITURE FICHIER :
    fs.writeFileSync(filePath, file.buffer);
    
    // URL publique pour room-images, clé pour documents privés :
    const url = folder === 'room-images'
      ? `${this.baseUrl}/${key}`
      : key; // Documents privés : stocker uniquement la clé
    
    this.logger.log(`Fichier uploadé localement : ${filePath}`);
    return { key, url };
  }
  
  async generateSignedUrl(key: string, expiresIn = 3600): Promise<string> {
    // En local : générer un token temporaire simple
    const token = Buffer.from(`${key}:${Date.now() + expiresIn * 1000}`).toString('base64');
    return `${this.baseUrl}/${key}?token=${token}`;
  }
  
  async delete(key: string): Promise<void> {
    const filePath = path.join(this.uploadDir, key);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
      this.logger.log(`Fichier supprimé : ${filePath}`);
    } else {
      this.logger.warn(`Tentative de suppression d'un fichier inexistant : ${filePath}`);
    }
  }

  // Used for testing/serving private documents locally (in a real scenario, this would be a controller endpoint)
  // In development, the /uploads route can check the token for private docs if we wanted.
}
