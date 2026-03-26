import fastifyCookie from '@fastify/cookie';

export async function registerCookies(app) {
  await app.register(fastifyCookie, {
    parseOptions: {
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
    },
  });
}
