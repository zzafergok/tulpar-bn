import { asFunction, asValue, createContainer, InjectionMode, type AwilixContainer } from 'awilix';
import { CacheService } from '@core/cache/cache.service.js';
import { redis } from '@core/cache/redis.js';
import { db, type DatabaseClient } from '@core/database/client.js';
import { EventBus } from '@core/events/event-bus.js';
import { OutboxPublisher } from '@core/events/outbox/outbox.publisher.js';
import { OutboxRepository } from '@core/events/outbox/outbox.repository.js';
import { MailService } from '@core/mail/mail.service.js';
import { StorageService } from '@core/storage/storage.service.js';
import {
  AuditRepository,
  makeAuditController,
  makeAuditService,
  type AuditService,
} from '@modules/audit';
import {
  AuthRepository,
  makeAuthController,
  makeAuthService,
  type AuthService,
} from '@modules/auth';
import {
  FilesRepository,
  makeFilesController,
  makeFilesService,
  type FilesService,
} from '@modules/files';
import {
  makeNotificationsController,
  makeNotificationsService,
  NotificationsRepository,
  type NotificationsService,
} from '@modules/notifications';
import {
  makeUsersController,
  makeUsersService,
  registerUserEventListeners,
  UsersRepository,
  type UsersService,
} from '@modules/users';

export interface AppCradle {
  database: DatabaseClient;
  cacheService: CacheService;
  eventBus: EventBus;
  mailService: MailService;
  storageService: StorageService;
  outboxRepo: OutboxRepository;
  outboxPublisher: OutboxPublisher;
  usersRepo: UsersRepository;
  usersService: UsersService;
  usersController: ReturnType<typeof makeUsersController>;
  authRepo: AuthRepository;
  authService: AuthService;
  authController: ReturnType<typeof makeAuthController>;
  notificationsRepo: NotificationsRepository;
  notificationsService: NotificationsService;
  notificationsController: ReturnType<typeof makeNotificationsController>;
  filesRepo: FilesRepository;
  filesService: FilesService;
  filesController: ReturnType<typeof makeFilesController>;
  auditRepo: AuditRepository;
  auditService: AuditService;
  auditController: ReturnType<typeof makeAuditController>;
}

export function buildContainer(): AwilixContainer<AppCradle> {
  const container = createContainer<AppCradle>({
    injectionMode: InjectionMode.PROXY,
  });

  container.register({
    database: asValue(db),
    cacheService: asFunction(() => new CacheService(redis)).singleton(),
    eventBus: asFunction(() => new EventBus()).singleton(),
    mailService: asFunction(() => new MailService()).singleton(),
    storageService: asFunction(() => new StorageService()).singleton(),
    outboxRepo: asFunction(({ database }) => new OutboxRepository(database)).singleton(),
    outboxPublisher: asFunction(
      ({ outboxRepo, eventBus }) => new OutboxPublisher(outboxRepo, eventBus),
    ).singleton(),

    usersRepo: asFunction(({ database }) => new UsersRepository(database)).singleton(),
    usersService: asFunction(makeUsersService).singleton(),
    usersController: asFunction(({ usersService }) =>
      makeUsersController(usersService),
    ).singleton(),

    authRepo: asFunction(({ database }) => new AuthRepository(database)).singleton(),
    authService: asFunction(makeAuthService).singleton(),
    authController: asFunction(({ authService }) => makeAuthController(authService)).singleton(),

    notificationsRepo: asFunction(
      ({ database }) => new NotificationsRepository(database),
    ).singleton(),
    notificationsService: asFunction(makeNotificationsService).singleton(),
    notificationsController: asFunction(({ notificationsService }) =>
      makeNotificationsController(notificationsService),
    ).singleton(),

    filesRepo: asFunction(({ database }) => new FilesRepository(database)).singleton(),
    filesService: asFunction(makeFilesService).singleton(),
    filesController: asFunction(({ filesService }) =>
      makeFilesController(filesService),
    ).singleton(),

    auditRepo: asFunction(({ database }) => new AuditRepository(database)).singleton(),
    auditService: asFunction(makeAuditService).singleton(),
    auditController: asFunction(({ auditService }) =>
      makeAuditController(auditService),
    ).singleton(),
  });

  registerUserEventListeners(container.cradle.eventBus);

  return container;
}
