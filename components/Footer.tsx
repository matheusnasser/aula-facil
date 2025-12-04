import Link from 'next/link';
import { Car, Facebook, Instagram, Twitter, Youtube, Mail } from 'lucide-react';
import { Button } from './ui/button';

export const Footer = () => {
  return (
    <footer className="bg-slate-950 border-t border-slate-800 pt-16 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-12">
          {/* Brand Column */}
          <div>
            <Link href="/" className="flex items-center group mb-6">
              <div className="relative w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center mr-3 shadow-lg shadow-blue-600/20">
                <Car className="h-6 w-6 text-white" />
              </div>
              <span className="text-white text-xl font-bold tracking-tight">Aula <span className="text-blue-400">Fácil</span></span>
            </Link>
            <p className="text-slate-400 text-sm leading-relaxed mb-6">
              Revolucionando a forma de aprender a dirigir. Conectamos alunos e instrutores com segurança, tecnologia e liberdade.
            </p>
            <div className="flex space-x-4">
              <a href="#" className="text-slate-400 hover:text-blue-400 transition-colors">
                <Instagram className="h-5 w-5" />
              </a>
              <a href="#" className="text-slate-400 hover:text-blue-400 transition-colors">
                <Twitter className="h-5 w-5" />
              </a>
              <a href="#" className="text-slate-400 hover:text-blue-400 transition-colors">
                <Facebook className="h-5 w-5" />
              </a>
              <a href="#" className="text-slate-400 hover:text-blue-400 transition-colors">
                <Youtube className="h-5 w-5" />
              </a>
            </div>
          </div>

          {/* Links Column 1 */}
          <div>
            <h3 className="text-white font-semibold mb-6">Plataforma</h3>
            <ul className="space-y-4">
              <li>
                <Link href="#" className="text-slate-400 hover:text-blue-400 text-sm transition-colors">Como Funciona</Link>
              </li>
              <li>
                <Link href="#" className="text-slate-400 hover:text-blue-400 text-sm transition-colors">Para Instrutores</Link>
              </li>
              <li>
                <Link href="#" className="text-slate-400 hover:text-blue-400 text-sm transition-colors">Para Alunos</Link>
              </li>
              <li>
                <Link href="#" className="text-slate-400 hover:text-blue-400 text-sm transition-colors">Preços e Planos</Link>
              </li>
            </ul>
          </div>

          {/* Links Column 2 */}
          <div>
            <h3 className="text-white font-semibold mb-6">Suporte</h3>
            <ul className="space-y-4">
              <li>
                <Link href="#" className="text-slate-400 hover:text-blue-400 text-sm transition-colors">Central de Ajuda</Link>
              </li>
              <li>
                <Link href="#" className="text-slate-400 hover:text-blue-400 text-sm transition-colors">Fale Conosco</Link>
              </li>
              <li>
                <Link href="#" className="text-slate-400 hover:text-blue-400 text-sm transition-colors">Segurança</Link>
              </li>
              <li>
                <Link href="#" className="text-slate-400 hover:text-blue-400 text-sm transition-colors">Termos de Uso</Link>
              </li>
            </ul>
          </div>

          {/* Newsletter Column */}
          <div>
            <h3 className="text-white font-semibold mb-6">Fique por dentro</h3>
            <p className="text-slate-400 text-sm mb-4">Receba novidades e dicas para sua habilitação.</p>
            <div className="flex flex-col gap-3">
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                <input 
                  type="email" 
                  placeholder="Seu melhor e-mail" 
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg py-2 pl-10 pr-4 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                />
              </div>
              <Button className="w-full bg-blue-600 hover:bg-blue-500 text-white">
                Inscrever-se
              </Button>
            </div>
          </div>
        </div>

        <div className="border-t border-slate-800 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-slate-500 text-sm">
            &copy; {new Date().getFullYear()} Aula Fácil Tecnologia Ltda. Todos os direitos reservados.
          </p>
          <div className="flex space-x-6">
            <Link href="#" className="text-slate-500 hover:text-white text-sm transition-colors">Privacidade</Link>
            <Link href="#" className="text-slate-500 hover:text-white text-sm transition-colors">Cookies</Link>
            <Link href="#" className="text-slate-500 hover:text-white text-sm transition-colors">Legal</Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

