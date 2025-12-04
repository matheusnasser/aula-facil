"use client";

import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { cn } from "@/lib/utils";
import { motion, useMotionValueEvent, useScroll } from "framer-motion";
import { Car, ChevronRight, LogOut, Menu, X } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

export const Navbar = () => {
  const { user, signOut, profile } = useAuth();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { scrollY } = useScroll();

  useMotionValueEvent(scrollY, "change", (latest) => {
    setScrolled(latest > 50);
  });

  return (
    <motion.nav
      className={cn(
        "fixed top-0 w-full z-50 transition-all duration-300 border-b border-transparent",
        scrolled
          ? "bg-slate-950/80 backdrop-blur-md border-slate-800 py-3"
          : "bg-transparent py-5"
      )}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center">
          <div className="flex items-center">
            <Link href="/" className="flex items-center group">
              <div className="relative w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center mr-3 shadow-lg shadow-blue-600/20 group-hover:shadow-blue-600/40 transition-all duration-300">
                <Car className="h-6 w-6 text-white transform -rotate-12 group-hover:rotate-0 transition-transform duration-300" />
              </div>
              <span className="text-white text-xl font-bold tracking-tight">
                Aula <span className="text-blue-400">Fácil</span>
              </span>
            </Link>
          </div>

          <div className="hidden md:flex items-center space-x-8">
            <Link
              href="#"
              className="text-slate-300 hover:text-white text-sm font-medium transition-colors"
            >
              Como funciona
            </Link>
            <Link
              href="#"
              className="text-slate-300 hover:text-white text-sm font-medium transition-colors"
            >
              Instrutores
            </Link>
            <Link
              href="#"
              className="text-slate-300 hover:text-white text-sm font-medium transition-colors"
            >
              Segurança
            </Link>

            <div className="h-6 w-px bg-slate-800"></div>

            {user ? (
              <div className="flex items-center gap-4">
                <span className="text-slate-300 text-sm">
                  Olá,{" "}
                  <span className="text-white font-medium">
                    {profile?.full_name?.split(" ")[0] || "Usuário"}
                  </span>
                </span>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => signOut()}
                  className="text-slate-400 hover:text-white hover:bg-slate-800"
                >
                  <LogOut className="h-4 w-4 mr-2" />
                  Sair
                </Button>
                <Link
                  href={
                    profile?.role === "instructor"
                      ? "/instructor/dashboard"
                      : "/student"
                  }
                >
                  <Button
                    size="sm"
                    className="bg-blue-600 hover:bg-blue-500 text-white border-0"
                  >
                    Painel
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <Link href="/login">
                  <Button
                    variant="ghost"
                    className="text-slate-300 hover:text-white hover:bg-slate-800"
                  >
                    Entrar
                  </Button>
                </Link>
                <Link href="/signup">
                  <Button className="bg-white text-blue-600 hover:bg-blue-50 font-semibold shadow-lg shadow-white/10 hover:shadow-white/20 transition-all duration-300">
                    Começar Agora
                    <ChevronRight className="w-4 h-4 ml-1" />
                  </Button>
                </Link>
              </div>
            )}
          </div>

          <div className="md:hidden">
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="text-slate-300 hover:text-white p-2"
            >
              {isMenuOpen ? (
                <X className="h-6 w-6" />
              ) : (
                <Menu className="h-6 w-6" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMenuOpen && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="md:hidden bg-slate-950 border-t border-slate-800 p-4 absolute w-full"
        >
          {user ? (
            <div className="flex flex-col space-y-4">
              <span className="text-slate-300 font-medium px-4 pt-2">
                {profile?.full_name || user.email}
              </span>
              <Link
                href={
                  profile?.role === "instructor"
                    ? "/instructor/dashboard"
                    : "/student"
                }
                onClick={() => setIsMenuOpen(false)}
              >
                <Button className="w-full justify-start" variant="secondary">
                  Meu Painel
                </Button>
              </Link>
              <Button
                variant="ghost"
                onClick={() => {
                  signOut();
                  setIsMenuOpen(false);
                }}
                className="w-full justify-start text-red-400 hover:text-red-300 hover:bg-red-950/30"
              >
                <LogOut className="h-4 w-4 mr-2" />
                Sair
              </Button>
            </div>
          ) : (
            <div className="flex flex-col space-y-3">
              <Link href="/login" onClick={() => setIsMenuOpen(false)}>
                <Button
                  variant="ghost"
                  className="w-full justify-start text-slate-300"
                >
                  Entrar
                </Button>
              </Link>
              <Link href="/signup" onClick={() => setIsMenuOpen(false)}>
                <Button className="w-full bg-blue-600 text-white">
                  Cadastre-se
                </Button>
              </Link>
            </div>
          )}
        </motion.div>
      )}
    </motion.nav>
  );
};
