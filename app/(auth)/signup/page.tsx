'use client';

import { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { Database } from '@/types/supabase';
import { User, Car, ArrowRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import citiesData from '@/cities.json';

type Estado = {
  sigla: string;
  nome: string;
  cidades: string[];
};

function SignupForm() {
  const searchParams = useSearchParams();
  const router = useRouter();
  
  const [role, setRole] = useState<'student' | 'instructor' | null>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [availableCities, setAvailableCities] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const estados = (citiesData as { estados: Estado[] }).estados;

  useEffect(() => {
    if (state) {
      const selectedEstado = estados.find(e => e.sigla === state);
      if (selectedEstado) {
        setAvailableCities(selectedEstado.cidades.sort());
        // Reset city when state changes
        setCity('');
      } else {
        setAvailableCities([]);
        setCity('');
      }
    } else {
      setAvailableCities([]);
      setCity('');
    }
  }, [state]);

  useEffect(() => {
    const roleParam = searchParams.get('role');
    if (roleParam === 'student' || roleParam === 'instructor') {
      setRole(roleParam);
    }
  }, [searchParams]);

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!role) {
      setError('Por favor, selecione se você é Aluno ou Instrutor.');
      return;
    }
    
    setLoading(true);
    setError(null);

    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            role,
            full_name: fullName,
            phone: role === 'instructor' ? phone : null,
            city,
            state
          },
        },
      });

      if (error) throw error;
      
      if (data.user) {
        // Create profile immediately after signup
        const { error: profileError } = await supabase
          .from('profiles')
          .insert({
            id: data.user.id,
            role: role as 'student' | 'instructor',
            full_name: fullName,
            email,
            phone: role === 'instructor' ? phone : null,
            city,
            state
          } as Database['public']['Tables']['profiles']['Insert']);
        
        if (profileError) {
          // If profile already exists (from trigger), that's okay - ignore conflict errors
          const isConflict = profileError.code === '23505' || // duplicate key
                            profileError.code === 'PGRST116' || // not found (shouldn't happen here)
                            profileError.message?.toLowerCase().includes('duplicate') ||
                            profileError.message?.toLowerCase().includes('already exists') ||
                            (profileError as any).status === 409 ||
                            (profileError as any).statusCode === 409;
          
          if (!isConflict) {
            console.error('Profile creation error:', profileError);
            throw profileError;
          }
          // If conflict, profile was already created by trigger - that's fine
        }
        
        // If instructor, create instructor record
        if (role === 'instructor') {
          const { error: instructorError } = await supabase
            .from('instructors')
            .insert({ 
              id: data.user.id,
              full_name: fullName,
              email,
              phone,
              city,
              state
            } as any);
          
          if (instructorError) {
            // If instructor already exists (from trigger), that's okay - ignore conflict errors
            const isConflict = instructorError.code === '23505' || // duplicate key
                              instructorError.code === 'PGRST116' || // not found (shouldn't happen here)
                              instructorError.message?.toLowerCase().includes('duplicate') ||
                              instructorError.message?.toLowerCase().includes('already exists') ||
                              (instructorError as any).status === 409 ||
                              (instructorError as any).statusCode === 409;
            
            if (!isConflict) {
              console.error('Instructor creation error:', instructorError);
              throw instructorError;
            }
            // If conflict, instructor was already created by trigger - that's fine
          }
        }
      }
      
      // Wait for session to be established (Supabase needs time to set cookies)
      let sessionEstablished = false;
      let attempts = 0;
      const maxAttempts = 10;
      
      while (!sessionEstablished && attempts < maxAttempts) {
        await new Promise((resolve) => setTimeout(resolve, 500));
        const { data: { session } } = await supabase.auth.getSession();
        if (session) {
          sessionEstablished = true;
        }
        attempts++;
      }
      
      if (!sessionEstablished) {
        console.warn('Session not established after signup, redirecting anyway');
      }
      
      // Redirect based on role - use window.location for immediate redirect
      // This bypasses Next.js router and middleware
      const redirectUrl = role === 'instructor' ? '/instructor/onboarding' : '/feed';
      window.location.href = redirectUrl;
      
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao criar conta');
    } finally {
      setLoading(false);
    }
  };

  if (!role) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950 px-4 relative overflow-hidden">
        {/* Background Effects */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full z-0 pointer-events-none">
          <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-[0.05]"></div>
        </div>

        <div className="max-w-4xl w-full text-center relative z-10">
          <h2 className="text-3xl md:text-5xl font-bold text-white mb-12">Como você quer usar o Aula Fácil?</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <button
              onClick={() => setRole('student')}
              className="group flex flex-col items-center p-12 bg-slate-900/50 backdrop-blur-xl rounded-3xl border border-slate-800 hover:border-green-500/50 transition-all hover:shadow-[0_0_30px_rgba(34,197,94,0.1)] hover:-translate-y-1"
            >
              <div className="bg-green-500/10 p-6 rounded-2xl mb-6 group-hover:scale-110 transition-transform duration-300 border border-green-500/20">
                <User className="h-16 w-16 text-green-400" />
              </div>
              <h3 className="text-2xl font-bold text-white mb-2">Quero Aprender</h3>
              <p className="text-slate-400">Encontre instrutores perto de você</p>
            </button>

            <button
              onClick={() => setRole('instructor')}
              className="group flex flex-col items-center p-12 bg-slate-900/50 backdrop-blur-xl rounded-3xl border border-slate-800 hover:border-blue-500/50 transition-all hover:shadow-[0_0_30px_rgba(59,130,246,0.1)] hover:-translate-y-1"
            >
              <div className="bg-blue-500/10 p-6 rounded-2xl mb-6 group-hover:scale-110 transition-transform duration-300 border border-blue-500/20">
                <Car className="h-16 w-16 text-blue-400" />
              </div>
              <h3 className="text-2xl font-bold text-white mb-2">Sou Instrutor</h3>
              <p className="text-slate-400">Dê aulas e aumente sua renda</p>
            </button>
          </div>
          <div className="mt-12">
            <Link href="/login" className="text-blue-400 hover:text-blue-300 font-medium flex items-center justify-center gap-2">
              Já tem uma conta? Faça login <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-950 py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      {/* Background Effects */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full z-0 pointer-events-none">
        <div className="absolute top-[-10%] right-[-10%] w-[600px] h-[600px] bg-blue-600/10 rounded-full blur-[100px]"></div>
        <div className="absolute bottom-[-10%] left-[-10%] w-[600px] h-[600px] bg-purple-500/10 rounded-full blur-[100px]"></div>
        <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-[0.05]"></div>
      </div>

      <div className="max-w-md w-full space-y-8 bg-slate-900/50 backdrop-blur-xl p-8 rounded-3xl border border-slate-800 shadow-2xl relative z-10">
        <div>
          <div className="flex justify-center mb-6">
            <button 
              onClick={() => setRole(null)} 
              className="text-sm text-slate-400 hover:text-white transition-colors underline decoration-slate-700 hover:decoration-white"
            >
              Mudar tipo de conta
            </button>
          </div>
          <h2 className="text-center text-3xl font-bold text-white">
            Criar conta de <span className={role === 'student' ? "text-green-400" : "text-blue-400"}>{role === 'student' ? 'Aluno' : 'Instrutor'}</span>
          </h2>
        </div>
        
        <form className="mt-8 space-y-6" onSubmit={handleSignup}>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1">Nome Completo</label>
              <input
                type="text"
                required
                className="appearance-none block w-full px-4 py-3 border border-slate-700 placeholder-slate-500 text-white bg-slate-950/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 sm:text-sm transition-colors"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1">E-mail</label>
              <input
                type="email"
                required
                className="appearance-none block w-full px-4 py-3 border border-slate-700 placeholder-slate-500 text-white bg-slate-950/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 sm:text-sm transition-colors"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            {role === 'instructor' && (
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">Telefone</label>
                <input
                  type="tel"
                  required
                  className="appearance-none block w-full px-4 py-3 border border-slate-700 placeholder-slate-500 text-white bg-slate-950/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 sm:text-sm transition-colors"
                  placeholder="(XX) XXXXX-XXXX"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>
            )}
            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">Estado</label>
                <select
                  required
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  className="appearance-none block w-full px-4 py-3 border border-slate-700 text-white bg-slate-950/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 sm:text-sm transition-colors cursor-pointer"
                >
                  <option value="" className="bg-slate-950">Selecione o estado</option>
                  {estados.map((estado) => (
                    <option key={estado.sigla} value={estado.sigla} className="bg-slate-950">
                      {estado.sigla} - {estado.nome}
                    </option>
                  ))}
                </select>
              </div>
              <div className="col-span-2">
                <label className="block text-sm font-medium text-slate-300 mb-1">Cidade</label>
                <select
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  disabled={!state || availableCities.length === 0}
                  className="appearance-none block w-full px-4 py-3 border border-slate-700 text-white bg-slate-950/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 sm:text-sm transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <option value="" className="bg-slate-950">
                    {!state ? 'Selecione o estado primeiro' : availableCities.length === 0 ? 'Carregando...' : 'Selecione a cidade'}
                  </option>
                  {availableCities.map((cidade) => (
                    <option key={cidade} value={cidade} className="bg-slate-950">
                      {cidade}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1">Senha</label>
              <input
                type="password"
                required
                minLength={6}
                className="appearance-none block w-full px-4 py-3 border border-slate-700 placeholder-slate-500 text-white bg-slate-950/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 sm:text-sm transition-colors"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
          </div>

          {error && (
            <div className="text-red-400 text-sm text-center bg-red-950/20 py-2 rounded-lg border border-red-900/50">{error}</div>
          )}

          <div>
            <Button
              type="submit"
              disabled={loading}
              size="lg"
              className={cn(
                "w-full rounded-xl font-bold text-white shadow-lg transition-all duration-300",
                role === 'student' 
                  ? "bg-green-600 hover:bg-green-500 shadow-green-900/20 hover:shadow-green-600/30" 
                  : "bg-blue-600 hover:bg-blue-500 shadow-blue-900/20 hover:shadow-blue-600/30"
              )}
            >
              {loading ? 'Criando conta...' : 'Cadastrar'}
            </Button>
          </div>

          <div className="text-sm text-center">
            <Link href="/login" className="font-medium text-slate-400 hover:text-white transition-colors">
              Já tem uma conta? <span className="text-blue-400 hover:text-blue-300">Faça login</span>
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function Signup() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-slate-950 flex items-center justify-center text-white">Carregando...</div>}>
      <SignupForm />
    </Suspense>
  );
}
