# Règles de l'Agent

## Frontend (Angular)
- Standalone components UNIQUEMENT (pas de NgModule)
- Syntaxe Angular 17 : @if / @for / @switch
- inject() au lieu du constructeur
- Signals : signal(), computed(), effect()
- Tailwind CSS uniquement (pas de styleUrls)
- Reactive Forms (FormBuilder, Validators)
- Tout le texte en français, commentaires en français
- Montants toujours formatés : "295 000 XOF", Pipe XOF : {{ amount | number:'1.0-0' }} XOF
- États complets générés (loading, error, empty, success)

## Backend (NestJS)
- Framework : NestJS 10+ (TypeScript strict)
- ORM : Prisma 5+
- Base de données : PostgreSQL 15+
- Auth : JWT (@nestjs/jwt) + Passport (@nestjs/passport)
- Validation : class-validator + class-transformer
- Upload : Multer + AWS S3 (ou MinIO en dev)
- Email : SendGrid (@sendgrid/mail)
- Jobs : @nestjs/schedule
- Sécurité : @nestjs/throttler, helmet, bcrypt
- Config : @nestjs/config (.env)
- Tests : Jest + Supertest
- Modules feature-based (un dossier par domaine)
- DTOs avec class-validator pour toute entrée
- Services séparés des controllers
- Prisma injecté via PrismaService (injectable)
- Toujours utiliser async/await
- Erreurs : HttpException ou exceptions NestJS natives
- Responses : toujours typer avec des interfaces ou classes DTO
- Pas de any TypeScript, Commentaires en français
- Logs : Logger NestJS natif (pas console.log)
- DEVISE : XOF (Franc CFA) — stocker en nombre entier
- LOCALE : Français pour tous les messages d'erreur et emails
