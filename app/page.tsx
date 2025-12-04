"use client";

import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Car,
  CheckCircle,
  DollarSign,
  MapPin,
  Navigation,
  Shield,
  Smartphone,
  Star,
  UserCheck,
} from "lucide-react";
import Link from "next/link";

const fadeInUp = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.5 },
};

const staggerContainer = {
  animate: {
    transition: {
      staggerChildren: 0.1,
    },
  },
};

export default function Home() {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-50 overflow-x-hidden selection:bg-blue-500/30">
      {/* Hero Section */}
      <section className="relative overflow-hidden min-h-screen flex items-center pt-20">
        {/* Background Effects */}
        <div className="absolute inset-0 z-0">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full z-0 pointer-events-none">
            <div className="absolute top-[-20%] left-[-10%] w-[800px] h-[800px] bg-blue-600/20 rounded-full blur-[120px] animate-pulse-glow"></div>
            <div
              className="absolute bottom-[-20%] right-[-10%] w-[800px] h-[800px] bg-cyan-500/10 rounded-full blur-[120px] animate-pulse-glow"
              style={{ animationDelay: "2s" }}
            ></div>
            <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-[0.05]"></div>
          </div>
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-20 items-center">
            {/* Hero Content */}
            <motion.div
              initial="initial"
              animate="animate"
              variants={staggerContainer}
              className="flex flex-col text-center lg:text-left"
            >
              <motion.div
                variants={fadeInUp}
                className="inline-flex items-center justify-center lg:justify-start gap-2 mb-8"
              >
                <div className="px-4 py-2 rounded-full bg-blue-900/20 border border-blue-800/50 backdrop-blur-sm flex items-center gap-2 shadow-[0_0_15px_rgba(37,99,235,0.2)]">
                  <Shield className="w-4 h-4 text-cyan-400" />
                  <span className="text-sm font-medium text-blue-200">
                    Plataforma Verificada
                  </span>
                </div>
              </motion.div>

              <motion.h1
                variants={fadeInUp}
                className="text-5xl md:text-7xl font-bold tracking-tight mb-6 leading-[1.1] text-white"
              >
                Dirija o seu <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-cyan-400 to-teal-400 animate-gradient-x">
                  próprio destino
                </span>
                .
              </motion.h1>

              <motion.p
                variants={fadeInUp}
                className="text-lg md:text-xl text-slate-400 mb-10 max-w-2xl mx-auto lg:mx-0 leading-relaxed"
              >
                A revolução das autoescolas chegou. Conecte-se diretamente aos
                melhores instrutores.
                <span className="text-slate-200 font-medium">
                  {" "}
                  Sem burocracia
                </span>
                , pagamento seguro e total liberdade de escolha.
              </motion.p>

              <motion.div
                variants={fadeInUp}
                className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4"
              >
                <Link href="/signup?role=student" className="w-full sm:w-auto">
                  <Button
                    size="xl"
                    className="w-full group bg-blue-600 hover:bg-blue-500 text-white border-0 shadow-[0_0_20px_rgba(37,99,235,0.4)] hover:shadow-[0_0_30px_rgba(37,99,235,0.6)] transition-all duration-300"
                  >
                    Quero Aprender
                    <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
                  </Button>
                </Link>
                <Link
                  href="/signup?role=instructor"
                  className="w-full sm:w-auto"
                >
                  <Button
                    size="xl"
                    variant="outline"
                    className="w-full border-slate-800 bg-slate-900/50 hover:bg-slate-800 text-slate-200 backdrop-blur-sm"
                  >
                    Sou Instrutor
                  </Button>
                </Link>
              </motion.div>

              <motion.div
                variants={fadeInUp}
                className="mt-12 flex items-center justify-center lg:justify-start gap-8 text-slate-500 text-sm border-t border-slate-800/50 pt-8"
              >
                <div className="flex flex-col items-center lg:items-start gap-1">
                  <span className="text-2xl font-bold text-white">500+</span>
                  <span>Instrutores</span>
                </div>
                <div className="w-px h-10 bg-slate-800"></div>
                <div className="flex flex-col items-center lg:items-start gap-1">
                  <span className="text-2xl font-bold text-white">4.9/5</span>
                  <div className="flex text-yellow-400">
                    <Star className="w-4 h-4 fill-current" />
                    <Star className="w-4 h-4 fill-current" />
                    <Star className="w-4 h-4 fill-current" />
                    <Star className="w-4 h-4 fill-current" />
                    <Star className="w-4 h-4 fill-current" />
                  </div>
                </div>
              </motion.div>
            </motion.div>

            {/* Hero Visual - Interactive Map Animation */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, rotateY: 10 }}
              animate={{ opacity: 1, scale: 1, rotateY: 0 }}
              transition={{ duration: 1, delay: 0.2 }}
              className="relative w-full max-w-md lg:max-w-full mx-auto perspective-1000"
            >
              <div className="relative z-10 bg-slate-900/90 backdrop-blur-xl border border-slate-800/60 rounded-[2rem] overflow-hidden shadow-2xl shadow-blue-900/20 transform hover:scale-[1.02] transition-transform duration-500">
                {/* Map UI Header */}
                <div className="absolute top-0 left-0 right-0 p-6 z-20 bg-gradient-to-b from-slate-950/90 to-transparent pointer-events-none">
                  <div className="flex items-center justify-between">
                    <div className="bg-slate-950/60 backdrop-blur-md border border-slate-800 rounded-full px-4 py-2 flex items-center gap-2 shadow-lg">
                      <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                      <span className="text-xs font-bold text-blue-100 tracking-wide">
                        INSTRUTOR À CAMINHO
                      </span>
                    </div>
                    <div className="bg-slate-950/60 backdrop-blur-md border border-slate-800 rounded-full p-2 shadow-lg">
                      <Navigation className="w-4 h-4 text-blue-400" />
                    </div>
                  </div>
                </div>

                {/* The Map Canvas */}
                <div className="relative w-full h-[450px] bg-[#0B1120]">
                  {/* Dark Map Grid Style */}
                  <div className="absolute inset-0 opacity-30">
                    {/* Vertical Blocks */}
                    <div className="absolute left-[20%] h-full w-[15%] bg-slate-800/50"></div>
                    <div className="absolute left-[55%] h-full w-[10%] bg-slate-800/50"></div>
                    <div className="absolute right-[10%] h-full w-[15%] bg-slate-800/50"></div>

                    {/* Horizontal Blocks */}
                    <div className="absolute top-[15%] w-full h-[10%] bg-slate-800/50"></div>
                    <div className="absolute top-[50%] w-full h-[15%] bg-slate-800/50"></div>
                    <div className="absolute bottom-[10%] w-full h-[10%] bg-slate-800/50"></div>
                  </div>

                  {/* Animated Path SVG */}
                  <svg className="absolute inset-0 w-full h-full pointer-events-none overflow-visible">
                    <defs>
                      <linearGradient
                        id="pathGradient"
                        x1="0%"
                        y1="0%"
                        x2="100%"
                        y2="0%"
                      >
                        <stop offset="0%" stopColor="#3b82f6" stopOpacity="0" />
                        <stop
                          offset="50%"
                          stopColor="#3b82f6"
                          stopOpacity="1"
                        />
                        <stop
                          offset="100%"
                          stopColor="#06b6d4"
                          stopOpacity="1"
                        />
                      </linearGradient>
                      <filter id="glow">
                        <feGaussianBlur
                          stdDeviation="2.5"
                          result="coloredBlur"
                        />
                        <feMerge>
                          <feMergeNode in="coloredBlur" />
                          <feMergeNode in="SourceGraphic" />
                        </feMerge>
                      </filter>
                    </defs>

                    {/* The Path Line */}
                    <motion.path
                      d="M -50 150 C 100 150, 150 150, 200 250 S 400 250, 600 300"
                      fill="transparent"
                      stroke="url(#pathGradient)"
                      strokeWidth="4"
                      strokeLinecap="round"
                      filter="url(#glow)"
                      initial={{ pathLength: 0, opacity: 0 }}
                      animate={{ pathLength: 1, opacity: 1 }}
                      transition={{
                        duration: 3,
                        ease: "easeInOut",
                        repeat: Infinity,
                        repeatDelay: 1,
                      }}
                    />
                  </svg>

                  {/* Moving Car Element */}
                  <motion.div
                    className="absolute top-0 left-0 z-10"
                    initial={{ offsetDistance: "0%" }}
                    animate={{ offsetDistance: "100%" }}
                    style={{
                      offsetPath:
                        'path("M -50 150 C 100 150, 150 150, 200 250 S 400 250, 600 300")',
                      offsetRotate: "auto",
                    }}
                    transition={{
                      duration: 3,
                      ease: "easeInOut",
                      repeat: Infinity,
                      repeatDelay: 1,
                    }}
                  >
                    {/* Car Icon Wrapper */}
                    <div className="relative transform -rotate-90">
                      {/* Note: rotate-90 because icon points up usually, needs to align with path tangent */}
                      <div className="absolute -inset-4 bg-blue-500/40 rounded-full blur-md animate-pulse"></div>
                      <div className="w-8 h-8 bg-white rounded-full shadow-[0_0_20px_rgba(59,130,246,0.8)] flex items-center justify-center relative z-10">
                        <Car className="w-4 h-4 text-blue-600 fill-blue-600" />
                      </div>
                    </div>
                  </motion.div>

                  {/* Destination Marker */}
                  <div
                    className="absolute top-[150px] left-[10%] z-0 animate-ping"
                    style={{ animationDuration: "3s" }}
                  >
                    <div className="w-3 h-3 bg-blue-500 rounded-full opacity-50"></div>
                  </div>
                </div>

                {/* Driver Card Overlay */}
                <div className="absolute bottom-0 left-0 right-0 p-6 bg-slate-900/80 backdrop-blur-lg border-t border-slate-800">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-600 to-blue-400 flex items-center justify-center shadow-lg shadow-blue-500/20">
                      <UserCheck className="w-6 h-6 text-white" />
                    </div>
                    <div className="flex-1">
                      <div className="flex justify-between items-start">
                        <div>
                          <h3 className="text-white font-bold">Carlos Silva</h3>
                          <p className="text-slate-400 text-xs mt-0.5">
                            VW Polo • 2024 • ABC-1234
                          </p>
                        </div>
                        <div className="flex items-center bg-slate-800 rounded-lg px-2 py-1 text-yellow-400 text-xs font-bold border border-slate-700">
                          <Star className="w-3 h-3 fill-current mr-1" />
                          4.98
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="mt-4 flex gap-3">
                    <Button
                      size="sm"
                      className="flex-1 bg-blue-600 text-white hover:bg-blue-500 shadow-lg shadow-blue-600/20 border-0"
                    >
                      Ver Perfil
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      className="border-slate-700 hover:bg-slate-800 text-slate-400"
                    >
                      <Navigation className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </div>

              {/* Decorative Glows */}
              <div className="absolute -top-20 -right-20 w-64 h-64 bg-blue-600/30 rounded-full blur-[80px] -z-10 animate-pulse-glow"></div>
              <div
                className="absolute -bottom-20 -left-20 w-64 h-64 bg-cyan-500/20 rounded-full blur-[80px] -z-10 animate-pulse-glow"
                style={{ animationDelay: "1s" }}
              ></div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Features Grid (Bento) */}
      <section className="py-32 bg-slate-950 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-16 text-center max-w-3xl mx-auto">
            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-3xl md:text-4xl font-bold text-white mb-4"
            >
              Tecnologia a favor da sua CNH
            </motion.h2>
            <p className="text-slate-400 text-lg">
              Uma experiência completa, do agendamento à aprovação.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 md:grid-rows-2 gap-6 h-auto md:h-[600px]">
            {/* Large Card - Search */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              whileHover={{ scale: 1.01 }}
              className="col-span-1 md:col-span-2 md:row-span-2 bg-gradient-to-br from-slate-900 to-slate-950 rounded-[2rem] p-8 border border-slate-800 relative overflow-hidden group"
            >
              <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-[0.05]"></div>
              <div className="relative z-10 flex flex-col h-full">
                <div className="w-12 h-12 bg-blue-500/10 rounded-2xl flex items-center justify-center mb-6 border border-blue-500/20 shadow-[0_0_15px_rgba(59,130,246,0.1)]">
                  <MapPin className="w-6 h-6 text-blue-400" />
                </div>
                <h3 className="text-2xl font-bold text-white mb-2">
                  Encontre no seu bairro
                </h3>
                <p className="text-slate-400 mb-8 max-w-md text-sm leading-relaxed">
                  Algoritmo inteligente que localiza os melhores instrutores
                  próximos a você. Filtre por avaliações, modelo do veículo e
                  disponibilidade.
                </p>

                <div className="mt-auto relative h-48 bg-slate-900 rounded-2xl border border-slate-800 overflow-hidden shadow-2xl group-hover:border-slate-700 transition-colors">
                  {/* Abstract UI Elements */}
                  <div className="absolute top-4 left-4 right-4 flex gap-2">
                    <div className="h-8 w-2/3 bg-slate-800 rounded-lg animate-pulse"></div>
                    <div className="h-8 w-1/3 bg-blue-600/20 rounded-lg border border-blue-500/20"></div>
                  </div>
                  {/* Pins */}
                  <div className="absolute top-1/2 left-1/3 transform -translate-x-1/2 -translate-y-1/2">
                    <div className="w-8 h-8 bg-blue-500/20 rounded-full flex items-center justify-center animate-bounce">
                      <div className="w-2 h-2 bg-blue-400 rounded-full shadow-[0_0_10px_#60a5fa]"></div>
                    </div>
                  </div>
                  <div className="absolute bottom-1/3 right-1/4 transform">
                    <div className="w-2 h-2 bg-slate-600 rounded-full"></div>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Card - Economy */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
              whileHover={{ scale: 1.02 }}
              className="bg-slate-900 rounded-[2rem] p-8 border border-slate-800 relative overflow-hidden group"
            >
              <div className="relative z-10">
                <div className="w-12 h-12 bg-emerald-500/10 rounded-2xl flex items-center justify-center mb-6 border border-emerald-500/20">
                  <DollarSign className="w-6 h-6 text-emerald-400" />
                </div>
                <h3 className="text-xl font-bold text-white mb-2">
                  Economia Real
                </h3>
                <p className="text-slate-400 text-sm">
                  Sem taxas de matrícula ou mensalidades. Pague apenas por aula.
                </p>
              </div>
              <div className="absolute -right-8 -bottom-8 w-32 h-32 bg-emerald-500/10 rounded-full blur-3xl group-hover:bg-emerald-500/20 transition-colors"></div>
            </motion.div>

            {/* Card - Verified */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2 }}
              whileHover={{ scale: 1.02 }}
              className="bg-slate-900 rounded-[2rem] p-8 border border-slate-800 relative overflow-hidden group"
            >
              <div className="relative z-10">
                <div className="w-12 h-12 bg-purple-500/10 rounded-2xl flex items-center justify-center mb-6 border border-purple-500/20">
                  <CheckCircle className="w-6 h-6 text-purple-400" />
                </div>
                <h3 className="text-xl font-bold text-white mb-2">
                  100% Verificado
                </h3>
                <p className="text-slate-400 text-sm">
                  Instrutores credenciados e com antecedentes checados
                  rigorosamente.
                </p>
              </div>
              <div className="absolute -right-8 -bottom-8 w-32 h-32 bg-purple-500/10 rounded-full blur-3xl group-hover:bg-purple-500/20 transition-colors"></div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-32 relative overflow-hidden">
        <div className="absolute inset-0">
          <div className="absolute inset-0 bg-gradient-to-b from-slate-950 to-blue-950"></div>
          <div className="absolute bottom-0 left-0 w-full h-full bg-[url('/grid.svg')] opacity-10"></div>
        </div>

        <div className="max-w-4xl mx-auto px-4 relative z-10 text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-300 text-sm mb-8">
            <Smartphone className="w-4 h-4" />
            <span>Disponível em todo o Brasil</span>
          </div>

          <h2 className="text-4xl md:text-6xl font-bold text-white mb-8 tracking-tight">
            Pronto para assumir o volante?
          </h2>
          <p className="text-xl text-slate-400 mb-12 max-w-2xl mx-auto">
            Junte-se a milhares de alunos que conquistaram sua liberdade.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/signup?role=student" className="w-full sm:w-auto">
              <Button
                size="xl"
                className="w-full bg-white text-blue-600 hover:bg-blue-50 hover:text-blue-700 font-bold shadow-[0_0_30px_rgba(255,255,255,0.2)]"
              >
                Começar Gratuitamente
              </Button>
            </Link>
            <Link href="/login" className="w-full sm:w-auto">
              <Button
                size="xl"
                variant="outline"
                className="w-full border-slate-700 text-slate-300 hover:bg-slate-800 hover:text-white bg-transparent"
              >
                Já tenho conta
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
