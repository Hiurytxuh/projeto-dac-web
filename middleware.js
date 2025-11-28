// middleware.js
import { NextResponse } from 'next/server';

// ALTERAÇÃO: Adicionamos 'default' aqui para satisfazer o erro
export default function middleware(request) {
  // 1. Verifica se o usuário tem o "crachá" (cookie auth_token)
  const token = request.cookies.get('auth_token');
  const isAuthenticated = !!token; // Transforma em verdadeiro ou falso
  
  // 2. Define quais rotas são proibidas para quem não logou
  const protectedRoutes = ['/users', '/projetos', '/tarefas'];
  
  // 3. Verifica se a pessoa está tentando entrar em uma rota proibida
  const isTargetingProtectedRoute = protectedRoutes.some(route => 
    request.nextUrl.pathname.startsWith(route)
  );

  // 4. A Regra de Segurança:
  // Se for rota protegida E não estiver autenticado -> Chuta para o Login (/)
  if (isTargetingProtectedRoute && !isAuthenticated) {
    return NextResponse.redirect(new URL('/', request.url));
  }

  // Se estiver tudo ok, deixa passar
  return NextResponse.next();
}

// Configuração: Onde o middleware deve ficar vigiando?
// Esta exportação continua sendo nomeada (const config)
export const config = {
  matcher: [
    '/users/:path*', 
    '/projetos/:path*', 
    '/tarefas/:path*'
  ],
};