import type { FastifyInstance } from 'fastify';
import { APP_CONSTANTS } from '@config/constants.js';
import { config } from '@config/index.js';
import { requestContext } from '@core/context/request-context.js';
import { newId } from '@core/utils/id.js';

export async function registerRequestIdPlugin(app: FastifyInstance): Promise<void> {
  app.addHook('onRequest', (request, reply, done) => {
    const incoming = request.headers[APP_CONSTANTS.REQUEST_ID_HEADER];
    const reqId = (Array.isArray(incoming) ? incoming[0] : incoming) || newId();
    request.id = reqId;
    reply.header(APP_CONSTANTS.REQUEST_ID_HEADER, reqId);

    const acceptLang = request.headers[APP_CONSTANTS.LOCALE_HEADER];
    const langStr = Array.isArray(acceptLang) ? acceptLang[0] : acceptLang;
    const locale = langStr?.toLowerCase().startsWith('tr') ? 'tr' : config.app.defaultLocale;

    requestContext.run({ requestId: reqId, locale }, () => {
      done();
    });
  });
}
