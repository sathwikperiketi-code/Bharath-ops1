import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { useTheme } from '../providers/ThemeProvider';
import { Button } from '../components/ui/Button';
import { Card, CardContent } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Sparkles, ArrowRight, ShieldCheck, PieChart, Landmark, Layers, Users, Zap, CheckCircle2, ChevronDown, HelpCircle, Mail, MapPin, Phone, Sun, Moon } from 'lucide-react';
import { motion } from 'motion/react';

export const LandingView: React.FC = () => {
  const { setCurrentView } = useApp();
  const { resolvedTheme, setTheme } = useTheme();
  const [faqOpen, setFaqOpen] = useState<Record<number, boolean>>({});

  const toggleFaq = (index: number) => {
    setFaqOpen(prev => ({ ...prev, [index]: !prev[index] }));
  };

  const modules = [
    { icon: <Layers className="w-5 h-5 text-blue-600" />, title: 'Advanced Stock Control', desc: 'Real-time multi-warehouse tracking with automated HSN/SAC grouping and reorder triggers.' },
    { icon: <Landmark className="w-5 h-5 text-purple-600" />, title: 'Smart Finance & GST', desc: 'Automated ledger tracking with direct GSTN sandbox portal synchronization and e-way billing.' },
    { icon: <Users className="w-5 h-5 text-emerald-600" />, title: 'Unified Customer CRM', desc: 'Manage vendor databases, dealer pipelines, outstanding invoice balances, and automatic interest penalties.' },
    { icon: <Sparkles className="w-5 h-5 text-amber-500" />, title: 'Continuous AI Analytics', desc: 'Our embedded models predict demand spikes, detect tax audit risks, and optimize supply-chain routing.' },
  ];

  const pricingPlans = [
    { name: 'Free Trial', price: '₹0', period: '14 Days', desc: 'Best for exploring features and evaluating core system workflows.', features: ['Full Module Access', '1 Warehouse', '2 Active Sessions', 'Local Analytics Dashboard', 'GST Compliance Sandbox'] },
    { name: 'Growth', price: '₹2,499', period: 'month', desc: 'Tailored for expanding small-to-medium businesses in India.', features: ['Unlimited Warehouses', 'Up to 15 User Seats', 'AI-Driven Demand Forecasting', 'GSTR Sandbox Automated Matching', '24/7 Premium Whatsapp Support'], popular: true },
    { name: 'Enterprise', price: '₹8,999', period: 'month', desc: 'Fully redundant continuous ledger for scale industrial operations.', features: ['Custom ERP Integrations', 'Unlimited Seats & Logs', 'Dedicated Compliance Manager', 'Custom AI Model Training', 'Multi-State Branch Consolidations'] }
  ];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 font-sans text-slate-905 overflow-x-hidden transition-colors selection:bg-blue-100 selection:text-blue-800">
      {/* Sticky Top Bar */}
      <header className="sticky top-0 z-40 w-full border-b border-slate-200/50 bg-white/70 dark:bg-slate-950/70 backdrop-blur-md transition-colors">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
              <div className="w-4 h-4 bg-white rounded-xs"></div>
            </div>
            <span className="font-bold text-lg tracking-tight text-slate-900 dark:text-white">Bharat ERP</span>
          </div>

          <nav className="hidden md:flex items-center gap-6">
            <a href="#features" className="text-xs font-medium text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white transition-colors">Features</a>
            <a href="#modules" className="text-xs font-medium text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white transition-colors">ERP Modules</a>
            <a href="#pricing" className="text-xs font-medium text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white transition-colors">Pricing</a>
            <a href="#faq" className="text-xs font-medium text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white transition-colors">FAQ</a>
          </nav>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')}
              className="p-2 text-slate-500 hover:bg-slate-100 dark:text-slate-450 dark:hover:bg-slate-900 rounded-full cursor-pointer transition-colors"
              aria-label="Toggle Theme"
            >
              {resolvedTheme === 'dark' ? <Sun className="w-4 h-4 text-amber-500" /> : <Moon className="w-4 h-4 text-purple-600" />}
            </button>
            <Button variant="outline" size="sm" onClick={() => setCurrentView('login')}>Sign In</Button>
            <Button variant="primary" size="sm" onClick={() => setCurrentView('signup')}>Get Started</Button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative pt-20 pb-16 max-w-7xl mx-auto px-6 text-center">
        {/* Soft Background Gradients */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-blue-500/10 dark:bg-blue-600/5 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute top-1/3 left-1/4 w-[350px] h-[350px] bg-purple-500/10 dark:bg-purple-600/5 rounded-full blur-3xl pointer-events-none" />

        <div className="space-y-6 max-w-3xl mx-auto relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-blue-50 dark:bg-blue-900/20 border border-blue-100/60 dark:border-blue-900/30 rounded-full text-blue-700 dark:text-blue-300 text-xs font-medium">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Next-Gen Compliance-First AI ERP Platform</span>
          </div>

          <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-[1.1] font-sans">
            Scale Indian operations with <span className="bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-indigo-600 dark:from-blue-400 dark:to-indigo-400">Continuous AI Intelligence</span>
          </h1>

          <p className="text-sm md:text-base text-slate-500 dark:text-slate-400 max-w-2xl mx-auto leading-relaxed">
            Eliminate operational friction. Integrate inventory control, dynamic GST filing audits, real-time multi-warehouse dispatch tracking, and predictive margins in one unified commercial SaaS interface.
          </p>

          <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Button variant="primary" size="lg" className="w-full sm:w-auto" onClick={() => setCurrentView('signup')}>
              Launch Free Sandbox <ArrowRight className="ml-2 w-4 h-4" />
            </Button>
            <Button variant="outline" size="lg" className="w-full sm:w-auto bg-white/40 backdrop-blur-md" onClick={() => setCurrentView('login')}>
              Book Architectural Demo
            </Button>
          </div>
        </div>

        {/* Animated Dashboard Preview Card */}
        <div className="mt-16 max-w-5xl mx-auto relative">
          <div className="absolute -inset-1 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-2xl blur-xl opacity-20 dark:opacity-10" />
          <div className="relative bg-white/40 dark:bg-slate-950/60 backdrop-blur-xl border border-white/60 dark:border-slate-900 rounded-2xl shadow-2xl overflow-hidden p-6 md:p-8">
            <div className="flex items-center justify-between pb-6 border-b border-slate-200/50 dark:border-slate-900">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-rose-400" />
                <div className="w-3 h-3 rounded-full bg-amber-400" />
                <div className="w-3 h-3 rounded-full bg-emerald-400" />
                <span className="text-xs font-mono text-slate-400 dark:text-slate-500 ml-4">bharaterp.io/sandbox/dashboard</span>
              </div>
              <Badge variant="success">GST Portal Sandbox Active</Badge>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 pt-6">
              {[
                { label: 'Real-time GST Balance', value: '₹4,28,400', desc: '+12.5% vs previous quarter' },
                { label: 'Pending Compliance', value: '₹18,250', desc: 'No active discrepancies found' },
                { label: 'Active Shipments', value: '42 Orders', desc: '34 tracked via e-Way bills' },
                { label: 'Inventory Health', value: 'Optimized', desc: 'AI continuous forecast active' },
              ].map((stat, i) => (
                <div key={i} className="bg-white/80 dark:bg-slate-900/60 p-5 rounded-xl border border-slate-100 dark:border-slate-900 text-left">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">{stat.label}</p>
                  <h3 className="text-xl font-bold text-slate-900 dark:text-white">{stat.value}</h3>
                  <p className="text-[10px] text-slate-400 mt-2">{stat.desc}</p>
                </div>
              ))}
            </div>

            <div className="mt-6 p-5 bg-slate-950 rounded-xl text-left border border-slate-800 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-48 h-48 bg-blue-600/10 rounded-full blur-2xl pointer-events-none" />
              <div className="flex items-start gap-4">
                <div className="p-2 bg-blue-500/10 rounded-lg shrink-0">
                  <Sparkles className="w-5 h-5 text-blue-400 animate-pulse" />
                </div>
                <div className="space-y-1">
                  <span className="text-[10px] font-bold text-blue-400 uppercase tracking-widest">Embedded AI Insights</span>
                  <h4 className="text-xs font-bold text-white">Suggested Restocking Plan: Warehouse Mumbai-4</h4>
                  <p className="text-xs text-slate-400 leading-relaxed max-w-3xl">
                    Historical analytics predict an demand surge for Industrial Poly-carbonate Plastics in Maharashtra region. Stock up to 1.5x buffer before seasonal price fluctuation on July 15.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Modules Grid */}
      <section id="modules" className="py-20 bg-white dark:bg-slate-900 transition-colors">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center max-w-2xl mx-auto space-y-3 mb-16">
            <Badge variant="default">All-In-One Enterprise Platform</Badge>
            <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white">Built for India's Industrial Growth</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Stop stitching legacy systems. Bharat ERP delivers standard compliance tools and automated processes tailored for high-volume trade.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {modules.map((m, idx) => (
              <Card key={idx} variant="default" className="p-6 space-y-4">
                <div className="p-2.5 bg-slate-50 dark:bg-slate-800/80 rounded-lg inline-block">{m.icon}</div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">{m.title}</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">{m.desc}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-20 bg-slate-50 dark:bg-slate-950 transition-colors">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center max-w-2xl mx-auto space-y-3 mb-16">
            <Badge variant="default">Subscription & Licensing</Badge>
            <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white">Transparent, predictable plans</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Begin in sandbox mode for free, or lock in advanced priority features for active state production.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {pricingPlans.map((plan, i) => (
              <Card key={i} className={`p-8 relative flex flex-col justify-between ${plan.popular ? 'border-2 border-blue-600 shadow-xl' : ''}`}>
                {plan.popular && (
                  <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-3 py-1 bg-blue-600 text-white text-[10px] font-bold rounded-full uppercase tracking-wider shadow-sm">
                    Most Popular
                  </span>
                )}
                <div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">{plan.name}</h3>
                  <div className="mt-4 flex items-baseline">
                    <span className="text-3xl font-extrabold text-slate-900 dark:text-white">{plan.price}</span>
                    <span className="text-slate-400 text-xs ml-1">/{plan.period}</span>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 leading-relaxed">{plan.desc}</p>

                  <ul className="mt-6 space-y-3 border-t border-slate-100 dark:border-slate-800 pt-6">
                    {plan.features.map((f, j) => (
                      <li key={j} className="flex items-center gap-2.5 text-xs text-slate-650 dark:text-slate-350">
                        <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="mt-8 pt-6 border-t border-slate-100 dark:border-slate-800">
                  <Button
                    variant={plan.popular ? 'primary' : 'outline'}
                    className="w-full text-xs font-semibold"
                    onClick={() => setCurrentView('signup')}
                  >
                    Select {plan.name}
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section id="faq" className="py-20 bg-white dark:bg-slate-900 transition-colors">
        <div className="max-w-4xl mx-auto px-6">
          <div className="text-center space-y-3 mb-16">
            <Badge variant="default">Frequently Asked Questions</Badge>
            <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white">Expert Product Clearance Answers</h2>
          </div>

          <div className="space-y-4">
            {[
              { q: "Is Bharat ERP integrated directly with GSTN and E-Way portals?", a: "Yes. We offer fully functional compliance sandboxes and active API bridges linking directly with standard Indian tax endpoints." },
              { q: "Can we migrate existing ledger data from legacy platforms like Tally or SAP?", a: "Absolutely. Our platform supports single-click CSV and JSON schema imports with intelligent column auto-matching." },
              { q: "Does the AI analytics engine work offline or require specific keys?", a: "Our system defaults to local analytics rules if internet or API keys are unavailable, ensuring continuous workflow availability with high performance." }
            ].map((faq, idx) => (
              <div key={idx} className="border border-slate-150 dark:border-slate-800 rounded-xl overflow-hidden bg-slate-50/50 dark:bg-slate-900/40">
                <button
                  onClick={() => toggleFaq(idx)}
                  className="w-full px-6 py-4 flex items-center justify-between text-left font-semibold text-sm text-slate-900 dark:text-white cursor-pointer"
                >
                  <span>{faq.q}</span>
                  <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform duration-250 ${faqOpen[idx] ? 'rotate-180' : ''}`} />
                </button>
                {faqOpen[idx] && (
                  <div className="px-6 pb-4 text-xs text-slate-500 dark:text-slate-400 leading-relaxed border-t border-slate-100 dark:border-slate-800 pt-3">
                    {faq.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 text-white py-16 px-6">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="space-y-4">
            <div className="flex items-center gap-3 text-blue-500">
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                <div className="w-4 h-4 bg-white rounded-xs"></div>
              </div>
              <span className="font-bold text-lg text-white">Bharat ERP</span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Premium digital operating system built explicitly for high volume Indian manufacturing, compliance, and commerce.
            </p>
          </div>

          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-4">Modules</h4>
            <ul className="space-y-2 text-xs text-slate-400">
              <li>Stock Control</li>
              <li>GST Filing Engine</li>
              <li>CRM Vendor Database</li>
              <li>Continuous Compliance</li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-4">Integrations</h4>
            <ul className="space-y-2 text-xs text-slate-400">
              <li>GSTN Sandbox</li>
              <li>E-Way Bill System</li>
              <li>NIC Sandbox Bridge</li>
              <li>Bank Ledger Sync</li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-4">Architectural Presence</h4>
            <div className="space-y-3 text-xs text-slate-400">
              <div className="flex items-center gap-2"><MapPin className="w-3.5 h-3.5" /> <span>BKC, Mumbai, Maharashtra 400051</span></div>
              <div className="flex items-center gap-2"><Mail className="w-3.5 h-3.5" /> <span>compliance@bharaterp.io</span></div>
              <div className="flex items-center gap-2"><Phone className="w-3.5 h-3.5" /> <span>+91 (022) 845-3000</span></div>
            </div>
          </div>
        </div>
        <div className="max-w-7xl mx-auto border-t border-slate-800 mt-12 pt-6 flex flex-col md:flex-row justify-between items-center gap-4 text-xs text-slate-500">
          <span>&copy; 2026 Bharat AI ERP. All rights reserved. GST Compliance certified.</span>
          <div className="flex gap-4">
            <a href="#" className="hover:underline">Privacy Policy</a>
            <a href="#" className="hover:underline">Terms of Service</a>
            <a href="#" className="hover:underline">NIC Guidelines</a>
          </div>
        </div>
      </footer>
    </div>
  );
};
