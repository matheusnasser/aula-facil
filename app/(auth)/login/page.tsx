"use client";

import { Button } from "@/components/ui/button";
import { supabase } from "@/lib/supabase";
import { Car } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const router = useRouter();

  // Check if user is already authenticated
  useEffect(() => {
    const checkAuth = async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (session) {
        // User is already logged in, redirect to feed
        router.push("/feed");
      } else {
        setCheckingAuth(false);
      }
    };
    checkAuth();
  }, [router]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) throw error;

      // Wait a moment for profile to be available
      await new Promise((resolve) => setTimeout(resolve, 500));

      // Check profile to redirect correctly
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (user) {
        const { data: profile, error: profileError } = await supabase
          .from("profiles")
          .select("role")
          .eq("id", user.id)
          .single();

        // If profile doesn't exist, create it
        if (profileError && profileError.code === "PGRST116") {
          const role = user.user_metadata?.role || "student";
          const profilePayload: Record<string, unknown> = {
            id: user.id,
            role: role as "student" | "instructor",
            full_name: user.user_metadata?.full_name || null,
            email: user.email || "",
            phone: user.user_metadata?.phone || null,
            city: user.user_metadata?.city || null,
            state: user.user_metadata?.state || null,
          };

          const { error: createError } = await (
            supabase.from("profiles") as unknown as {
              insert: (
                values: Record<string, unknown>
              ) => Promise<{ error: { code: string; message: string } | null }>;
            }
          ).insert(profilePayload);

          if (createError) {
            console.error("Error creating profile:", createError);
            setError("Erro ao criar perfil. Tente novamente.");
            return;
          }

          // If instructor, create instructor record
          if (role === "instructor") {
            const instructorPayload: Record<string, unknown> = { id: user.id };
            const { error: instructorError } = await (
              supabase.from("instructors") as unknown as {
                insert: (values: Record<string, unknown>) => Promise<{
                  error: { code: string; message: string } | null;
                }>;
              }
            ).insert(instructorPayload);

            if (instructorError) {
              console.error("Error creating instructor:", instructorError);
            }
          }

          // Fetch the newly created profile
          const { data: newProfile } = await supabase
            .from("profiles")
            .select("role")
            .eq("id", user.id)
            .single();

          if (
            newProfile &&
            (newProfile as { role: string }).role === "instructor"
          ) {
            router.push("/instructor/dashboard");
          } else {
            router.push("/feed");
          }
          return;
        } else if (profileError) {
          console.error("Profile error:", profileError);
          setError("Erro ao carregar perfil. Tente novamente.");
          return;
        }

        if (profile && (profile as { role: string }).role === "instructor") {
          router.push("/instructor/dashboard");
        } else {
          router.push("/feed");
        }
      } else {
        router.push("/");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao fazer login");
    } finally {
      setLoading(false);
    }
  };

  if (checkingAuth) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-950 py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      {/* Background Effects */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full z-0 pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[600px] h-[600px] bg-blue-600/10 rounded-full blur-[100px]"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[600px] h-[600px] bg-cyan-500/10 rounded-full blur-[100px]"></div>
        <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-[0.05]"></div>
      </div>

      <div className="max-w-md w-full space-y-8 bg-slate-900/50 backdrop-blur-xl p-8 rounded-3xl border border-slate-800 shadow-2xl relative z-10">
        <div className="text-center">
          <Link
            href="/"
            className="inline-flex items-center justify-center mb-6 group"
          >
            <div className="relative w-12 h-12 bg-blue-600 rounded-xl flex items-center justify-center mr-3 shadow-lg shadow-blue-600/20 group-hover:shadow-blue-600/40 transition-all duration-300">
              <Car className="h-7 w-7 text-white transform -rotate-12 group-hover:rotate-0 transition-transform duration-300" />
            </div>
          </Link>
          <h2 className="text-3xl font-bold text-white">Bem-vindo de volta</h2>
          <p className="mt-2 text-slate-400">
            Entre na sua conta para continuar
          </p>
        </div>

        <form className="mt-8 space-y-6" onSubmit={handleLogin}>
          <div className="space-y-4">
            <div>
              <label htmlFor="email-address" className="sr-only">
                Endereço de e-mail
              </label>
              <input
                id="email-address"
                name="email"
                type="email"
                autoComplete="email"
                required
                className="appearance-none relative block w-full px-4 py-3 border border-slate-700 placeholder-slate-500 text-white bg-slate-950/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:z-10 sm:text-sm transition-colors"
                placeholder="Endereço de e-mail"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div>
              <label htmlFor="password" className="sr-only">
                Senha
              </label>
              <input
                id="password"
                name="password"
                type="password"
                autoComplete="current-password"
                required
                className="appearance-none relative block w-full px-4 py-3 border border-slate-700 placeholder-slate-500 text-white bg-slate-950/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:z-10 sm:text-sm transition-colors"
                placeholder="Senha"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
          </div>

          {error && (
            <div className="text-red-400 text-sm text-center bg-red-950/20 py-2 rounded-lg border border-red-900/50">
              {error}
            </div>
          )}

          <div>
            <Button
              type="submit"
              disabled={loading}
              variant="glow"
              size="lg"
              className="w-full rounded-xl"
            >
              {loading ? "Entrando..." : "Entrar"}
            </Button>
          </div>

          <div className="text-sm text-center">
            <span className="text-slate-400">Não tem uma conta? </span>
            <Link
              href="/signup"
              className="font-medium text-blue-400 hover:text-blue-300 transition-colors"
            >
              Cadastre-se gratuitamente
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}
