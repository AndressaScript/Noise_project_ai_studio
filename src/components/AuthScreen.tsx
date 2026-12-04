import { useState, type FormEvent } from 'react';
import { ArrowLeft, Eye, EyeOff, Loader2, Sparkles } from 'lucide-react';
import { motion } from 'motion/react';
import { LOGIN_RAPPER_ARTWORK } from '../data/catalog';
import { validateLoginInput, validateRegisterInput } from '../utils/authValidation';
import type { UserProfile } from '../types/music';
import { StarburstLogo } from './StarburstLogo';

interface AuthScreenProps {
  initialMode?: 'login' | 'register';
  notice?: string | null;
  onSuccess: (user: UserProfile) => void;
  onBack: () => void;
}

export function AuthScreen({
  initialMode = 'login',
  notice = null,
  onSuccess,
  onBack,
}: AuthScreenProps) {
  const [mode, setMode] = useState<'login' | 'register'>(initialMode);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const switchMode = (nextMode: 'login' | 'register') => {
    setMode(nextMode);
    setFieldErrors({});
    setServerError(null);
  };

  const fillDemoCredentials = () => {
    setMode('login');
    setEmail('demo@noise.br');
    setPassword('Noise2026!');
    setFieldErrors({});
    setServerError(null);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setServerError(null);

    const check =
      mode === 'login'
        ? validateLoginInput(email, password)
        : validateRegisterInput(name, email, password);

    if (!check.valid) {
      setFieldErrors(check.errors);
      return;
    }

    setFieldErrors({});
    setSubmitting(true);

    try {
      const endpoint = mode === 'login' ? '/api/auth/login' : '/api/auth/register';
      const payload =
        mode === 'login'
          ? { email: email.trim(), password }
          : { name: name.trim(), email: email.trim(), password };

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = (await res.json()) as { user?: UserProfile; error?: string };
      if (!res.ok || !data.user) {
        setServerError(data.error || 'Não foi possível concluir a autenticação.');
        setSubmitting(false);
        return;
      }

      onSuccess(data.user);
    } catch {
      setServerError('Erro de conexão com o servidor NOISE. Tente novamente.');
      setSubmitting(false);
    }
  };

  const tickerText = 'o rap é compromisso';

  return (
    <div className="min-h-screen bg-black text-white flex flex-col justify-between relative overflow-hidden">
      {/* SVG color matrix filter to convert white background of halftone artwork to pure black while keeping crimson red */}
      <svg className="sr-only" width="0" height="0" aria-hidden="true">
        <defs>
          <filter id="noise-red-halftone" colorInterpolationFilters="sRGB">
            <feColorMatrix
              type="matrix"
              values="1.15 -0.6 -0.6 0 0
                      0    0    0    0 0
                      0    0    0    0 0
                      0    0    0    1 0"
            />
          </filter>
        </defs>
      </svg>

      {/* Top return navigation */}
      <div className="relative z-20 flex items-center justify-between px-6 md:px-10 pt-5">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-sm font-medium text-neutral-300 hover:text-white transition-colors min-h-[44px] whitespace-nowrap shrink-0 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4 text-[#E10600]" />
          <span>Voltar para o NOISE</span>
        </button>

        <div className="flex items-center gap-2 text-white">
          <StarburstLogo className="w-6 h-6 text-[#E10600]" />
          <span className="font-display text-xl tracking-wider">NOISE</span>
        </div>
      </div>

      {/* Main Split Layout matching Frame_3 */}
      <main className="relative z-10 flex-1 grid grid-cols-1 lg:grid-cols-12 items-center max-w-7xl w-full mx-auto px-4 sm:px-8 py-6 gap-8">
        {/* Left Side: Red Halftone Rapper Portrait on Pure Black */}
        <motion.div
          initial={{ opacity: 0, x: -24 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="lg:col-span-6 flex items-end justify-center relative min-h-[280px] sm:min-h-[380px] lg:min-h-[560px]"
        >
          <div
            className="absolute inset-0 bg-[radial-gradient(circle_at_45%_55%,rgba(225,6,0,0.22),transparent_65%)] pointer-events-none"
            aria-hidden="true"
          />
          <img
            src={LOGIN_RAPPER_ARTWORK}
            alt="Ilustração halftone vermelha de rapper com fones de ouvido"
            referrerPolicy="no-referrer"
            style={{ filter: 'url(#noise-red-halftone) contrast(1.12)' }}
            className="w-full max-w-[480px] lg:max-w-[540px] max-h-[540px] object-contain select-none pointer-events-none"
          />
        </motion.div>

        {/* Right Side: Rounded Dark Charcoal Auth Card */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          className="lg:col-span-6 flex justify-center lg:justify-end"
        >
          <div className="w-full max-w-[460px] bg-[#161616] border border-white/15 rounded-2xl p-6 sm:p-8 shadow-2xl">
            <div className="mb-6">
              <h1 className="font-display text-3xl sm:text-4xl tracking-tight text-white uppercase">
                {mode === 'login' ? 'Acesse sua conta' : 'Crie sua conta'}
              </h1>
              <p className="mt-1.5 text-sm text-neutral-400">
                {mode === 'login'
                  ? 'Entre para curtir faixas, montar playlists e ouvir Rap & Trap sem limites.'
                  : 'Cadastre-se no NOISE para salvar seus sons nacionais e internacionais.'}
              </p>
            </div>

            {notice && (
              <div
                role="status"
                className="mb-5 rounded-lg border border-[#E10600]/40 bg-[#E10600]/10 px-4 py-3 text-xs sm:text-sm text-red-200"
              >
                {notice}
              </div>
            )}

            {/* Mode Segmented Control */}
            <div
              role="tablist"
              aria-label="Modo de autenticação"
              className="grid grid-cols-2 gap-1.5 p-1 bg-black rounded-lg border border-white/10 mb-6"
            >
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'login'}
                onClick={() => switchMode('login')}
                className={`py-2.5 px-4 text-sm font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                  mode === 'login'
                    ? 'bg-[#E10600] text-white'
                    : 'text-neutral-400 hover:text-white'
                }`}
              >
                Entrar
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'register'}
                onClick={() => switchMode('register')}
                className={`py-2.5 px-4 text-sm font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                  mode === 'register'
                    ? 'bg-[#E10600] text-white'
                    : 'text-neutral-400 hover:text-white'
                }`}
              >
                Cadastrar
              </button>
            </div>

            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              {mode === 'register' && (
                <div>
                  <label
                    htmlFor="auth-name"
                    className="block text-xs font-semibold uppercase tracking-wider text-neutral-300 mb-1.5"
                  >
                    Nome ou Vulgo
                  </label>
                  <input
                    id="auth-name"
                    type="text"
                    autoComplete="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Ex: MC Killa Z"
                    className="w-full h-11 px-3.5 rounded-lg bg-[#0B0B0B] border border-white/15 text-white placeholder:text-neutral-600 focus:outline-none focus:border-[#E10600] text-sm"
                  />
                  {fieldErrors.name && (
                    <p className="mt-1 text-xs text-red-400" role="alert">
                      {fieldErrors.name}
                    </p>
                  )}
                </div>
              )}

              <div>
                <label
                  htmlFor="auth-email"
                  className="block text-xs font-semibold uppercase tracking-wider text-neutral-300 mb-1.5"
                >
                  E-mail
                </label>
                <input
                  id="auth-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="voce@noise.br"
                  className="w-full h-11 px-3.5 rounded-lg bg-[#0B0B0B] border border-white/15 text-white placeholder:text-neutral-600 focus:outline-none focus:border-[#E10600] text-sm"
                />
                {fieldErrors.email && (
                  <p className="mt-1 text-xs text-red-400" role="alert">
                    {fieldErrors.email}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="auth-password"
                  className="block text-xs font-semibold uppercase tracking-wider text-neutral-300 mb-1.5"
                >
                  Senha
                </label>
                <div className="relative">
                  <input
                    id="auth-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Mínimo 6 caracteres"
                    className="w-full h-11 pl-3.5 pr-11 rounded-lg bg-[#0B0B0B] border border-white/15 text-white placeholder:text-neutral-600 focus:outline-none focus:border-[#E10600] text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
                    className="absolute right-1.5 top-1/2 -translate-y-1/2 w-9 h-9 flex items-center justify-center text-neutral-400 hover:text-white cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {fieldErrors.password && (
                  <p className="mt-1 text-xs text-red-400" role="alert">
                    {fieldErrors.password}
                  </p>
                )}
              </div>

              {serverError && (
                <div
                  role="alert"
                  className="rounded-lg border border-red-500/40 bg-red-950/60 px-3.5 py-2.5 text-xs sm:text-sm text-red-200"
                >
                  {serverError}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full h-12 rounded-lg bg-[#E10600] hover:bg-[#ff160f] disabled:opacity-60 text-white font-bold text-sm uppercase tracking-wider transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>{mode === 'login' ? 'Entrar no NOISE' : 'Criar minha conta'}</span>
              </button>
            </form>

            {/* Quick demo account helper */}
            <div className="mt-5 pt-5 border-t border-white/10 flex items-center justify-between gap-3">
              <span className="text-xs text-neutral-400">
                Quer testar rápido?
              </span>
              <button
                type="button"
                onClick={fillDemoCredentials}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-white hover:text-[#E10600] transition-colors py-1.5 px-2.5 rounded border border-white/15 hover:border-[#E10600] cursor-pointer whitespace-nowrap"
              >
                <Sparkles className="w-3.5 h-3.5 text-[#E10600]" />
                <span>Usar conta demo</span>
              </button>
            </div>
          </div>
        </motion.div>
      </main>

      {/* Bottom Crimson Marquee Bar matching Frame_3 */}
      <footer className="relative z-20 bg-[#E10600] text-white py-2 overflow-hidden border-t border-black/30">
        <div className="animate-noise-marquee flex items-center gap-8">
          {Array.from({ length: 16 }).map((_, idx) => (
            <span
              key={idx}
              className="font-display text-sm sm:text-base tracking-wide lowercase whitespace-nowrap"
            >
              {tickerText}
            </span>
          ))}
        </div>
      </footer>
    </div>
  );
}
