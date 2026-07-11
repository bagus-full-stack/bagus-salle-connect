export default () => ({
  app: {
    port: parseInt(process.env.PORT || '3000', 10),
    environment: process.env.NODE_ENV || 'development',
    allowedOrigins: process.env.ALLOWED_ORIGINS?.split(',') || [],
    enableSwagger: process.env.ENABLE_SWAGGER === 'true',
  },
  database: {
    url: process.env.DATABASE_URL,
  },
  jwt: {
    secret: process.env.JWT_SECRET,
    expiresIn: process.env.JWT_EXPIRES_IN || '24h',
    resetSecret: process.env.JWT_RESET_SECRET,
    resetExpiresIn: '1h',
  },
  bcrypt: {
    rounds: parseInt(process.env.BCRYPT_ROUNDS || '12', 10),
  },
  mailjet: {
    apiKey: process.env.MAILJET_API_KEY,
    secretKey: process.env.MAILJET_SECRET_KEY,
    fromEmail: process.env.MAILJET_FROM_EMAIL,
    fromName: process.env.MAILJET_FROM_NAME || 'SallesConnect',
  },
  storage: {
    uploadDir: process.env.UPLOAD_DIR || './uploads',
    baseUrl: process.env.UPLOAD_BASE_URL || 'http://localhost:3000/uploads',
  },
  sentry: {
    dsn: process.env.SENTRY_DSN,
  },
  businessRules: {
    approvalDeadlineDays: 7,
    freeCancellationHours: 24,
    penaltyRate: 0.10,
    penaltyExpiryMonths: 12,
    documentRetentionDays: 90,
    inactivityAnonymizationYears: 3,
    maxPaymentReminders: 2,
    firstReminderDaysAfterEvent: 1,
    secondReminderDaysAfterEvent: 7,
    tvaRate: 0.18,
  }
});
