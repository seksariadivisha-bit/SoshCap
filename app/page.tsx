import Link from 'next/link'
import { Users, Zap, Shield } from 'lucide-react'

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Nav */}
      <nav className="border-b border-slate-100 px-6 py-4 flex items-center justify-between max-w-6xl mx-auto">
        <span className="text-xl font-bold text-indigo-600 tracking-tight">Happenstance</span>
        <div className="flex items-center gap-3">
          <Link href="/login" className="text-sm font-medium text-slate-600 hover:text-slate-900 px-4 py-2">
            Sign in
          </Link>
          <Link href="/register" className="text-sm font-semibold bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors">
            Get started
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="max-w-4xl mx-auto px-6 pt-24 pb-20 text-center">
        <div className="inline-flex items-center gap-2 bg-indigo-50 text-indigo-700 text-xs font-semibold px-3 py-1.5 rounded-full mb-6">
          <Zap className="w-3 h-3" /> Social capital, made explicit
        </div>
        <h1 className="text-5xl font-bold text-slate-900 leading-tight mb-6 text-balance">
          Your network knows more<br />than you think
        </h1>
        <p className="text-xl text-slate-500 max-w-2xl mx-auto mb-10 text-balance">
          Happenstance turns invisible social capital into real opportunities — job referrals, investor intros, supplier contacts, and more. Through people you actually trust.
        </p>
        <div className="flex items-center justify-center gap-4">
          <Link href="/register" className="bg-indigo-600 text-white font-semibold px-8 py-3 rounded-xl hover:bg-indigo-700 transition-colors text-base">
            Join the network
          </Link>
          <Link href="/login" className="text-slate-600 font-medium px-6 py-3 hover:text-slate-900">
            Sign in →
          </Link>
        </div>
      </section>

      {/* Value props */}
      <section className="max-w-5xl mx-auto px-6 pb-24 grid grid-cols-1 md:grid-cols-3 gap-8">
        {[
          {
            icon: <Users className="w-6 h-6 text-indigo-600" />,
            title: 'Offer',
            desc: 'List what you can genuinely provide — job referrals, introductions, expertise, supplier contacts. Make your capital visible to the right people.',
          },
          {
            icon: <Zap className="w-6 h-6 text-amber-600" />,
            title: 'Broker',
            desc: "Surface what your connections can offer on their behalf. You become the bridge — and get credit for the connections you enable.",
          },
          {
            icon: <Shield className="w-6 h-6 text-emerald-600" />,
            title: 'Request',
            desc: 'Ask directly or request a warm intro through a mutual. Every step is double opt-in, so no one feels put on the spot.',
          },
        ].map((item) => (
          <div key={item.title} className="bg-slate-50 rounded-2xl p-6 border border-slate-100">
            <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center mb-4 shadow-sm border border-slate-100">
              {item.icon}
            </div>
            <h3 className="font-semibold text-slate-900 text-lg mb-2">{item.title}</h3>
            <p className="text-slate-500 text-sm leading-relaxed">{item.desc}</p>
          </div>
        ))}
      </section>

      {/* Why not LinkedIn */}
      <section className="bg-slate-900 text-white py-20 px-6">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-3xl font-bold mb-4">Not LinkedIn. Not BNI.</h2>
          <p className="text-slate-300 text-lg leading-relaxed">
            LinkedIn lets you add anyone — and your feed becomes noise. BNI forces product pitches in a room. Happenstance is intentional: every connection is trusted, every offering is real, and every request goes through a warm path. The network is small on purpose.
          </p>
        </div>
      </section>

      {/* Footer */}
      <footer className="text-center py-8 text-sm text-slate-400 border-t border-slate-100">
        © 2026 Happenstance
      </footer>
    </div>
  )
}
