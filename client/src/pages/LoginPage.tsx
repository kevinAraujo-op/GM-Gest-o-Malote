import { Button } from "@/components/ui/button";
import { getLoginUrl } from "@/const";
import { Package, Truck, CheckCircle, BarChart3 } from "lucide-react";

export default function LoginPage() {
  const loginUrl = getLoginUrl();

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      {/* Navigation */}
      <nav className="border-b border-slate-700/50 backdrop-blur-md bg-slate-900/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-orange-400 to-orange-600 rounded-lg flex items-center justify-center">
              <Package className="w-6 h-6 text-white" />
            </div>
            <span className="text-xl font-bold text-white">Malote Interno</span>
          </div>
          <Button onClick={() => (window.location.href = loginUrl)} className="bg-orange-500 hover:bg-orange-600">
            Entrar
          </Button>
        </div>
      </nav>

      {/* Hero Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          {/* Left side - Content */}
          <div className="space-y-8">
            <div className="space-y-4">
              <h1 className="text-5xl lg:text-6xl font-bold text-white leading-tight">
                Gestão Inteligente de <span className="text-orange-400">Remessas</span>
              </h1>
              <p className="text-xl text-slate-300">
                Rastreamento em tempo real, assinatura digital e dashboards executivos para sua operação logística corporativa.
              </p>
            </div>

            <Button onClick={() => (window.location.href = loginUrl)} size="lg" className="bg-orange-500 hover:bg-orange-600 w-full sm:w-auto">
              Começar Agora
            </Button>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-4 pt-8">
              <div className="bg-slate-800/50 border border-slate-700/50 rounded-lg p-4">
                <div className="text-2xl font-bold text-orange-400">100%</div>
                <div className="text-sm text-slate-400">Digital</div>
              </div>
              <div className="bg-slate-800/50 border border-slate-700/50 rounded-lg p-4">
                <div className="text-2xl font-bold text-orange-400">Real-time</div>
                <div className="text-sm text-slate-400">Rastreamento</div>
              </div>
              <div className="bg-slate-800/50 border border-slate-700/50 rounded-lg p-4">
                <div className="text-2xl font-bold text-orange-400">24/7</div>
                <div className="text-sm text-slate-400">Disponível</div>
              </div>
            </div>
          </div>

          {/* Right side - Features */}
          <div className="space-y-6">
            <div className="bg-slate-800/50 border border-slate-700/50 rounded-xl p-6 hover:border-orange-500/30 transition-colors">
              <div className="flex gap-4">
                <div className="w-12 h-12 bg-orange-500/20 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Package className="w-6 h-6 text-orange-400" />
                </div>
                <div>
                  <h3 className="font-semibold text-white mb-1">Criação de Remessas</h3>
                  <p className="text-sm text-slate-400">Formulário intuitivo com geração automática de QR Code</p>
                </div>
              </div>
            </div>

            <div className="bg-slate-800/50 border border-slate-700/50 rounded-xl p-6 hover:border-orange-500/30 transition-colors">
              <div className="flex gap-4">
                <div className="w-12 h-12 bg-orange-500/20 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Truck className="w-6 h-6 text-orange-400" />
                </div>
                <div>
                  <h3 className="font-semibold text-white mb-1">Painel do Motorista</h3>
                  <p className="text-sm text-slate-400">Coleta, transporte e entrega com confirmação via QR Code</p>
                </div>
              </div>
            </div>

            <div className="bg-slate-800/50 border border-slate-700/50 rounded-xl p-6 hover:border-orange-500/30 transition-colors">
              <div className="flex gap-4">
                <div className="w-12 h-12 bg-orange-500/20 rounded-lg flex items-center justify-center flex-shrink-0">
                  <CheckCircle className="w-6 h-6 text-orange-400" />
                </div>
                <div>
                  <h3 className="font-semibold text-white mb-1">Assinatura Digital</h3>
                  <p className="text-sm text-slate-400">Confirmação de entrega com assinatura eletrônica</p>
                </div>
              </div>
            </div>

            <div className="bg-slate-800/50 border border-slate-700/50 rounded-xl p-6 hover:border-orange-500/30 transition-colors">
              <div className="flex gap-4">
                <div className="w-12 h-12 bg-orange-500/20 rounded-lg flex items-center justify-center flex-shrink-0">
                  <BarChart3 className="w-6 h-6 text-orange-400" />
                </div>
                <div>
                  <h3 className="font-semibold text-white mb-1">Dashboards Executivos</h3>
                  <p className="text-sm text-slate-400">Indicadores operacionais, gerenciais e financeiros</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="border-t border-slate-700/50 bg-slate-900/50 backdrop-blur-md mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 text-center text-slate-400">
          <p>&copy; 2026 Malote Interno. Todos os direitos reservados.</p>
        </div>
      </div>
    </div>
  );
}
