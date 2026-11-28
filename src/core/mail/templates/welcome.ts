export function buildWelcomeEmail(name: string): { subject: string; html: string; text: string } {
  const safeName = name.replace(/[<>&"']/g, '');
  return {
    subject: 'Welcome to TULPAR-BN',
    html: `<h1>Welcome, ${safeName}</h1><p>Your account is ready.</p>`,
    text: `Welcome, ${safeName}. Your account is ready.`,
  };
}
