import Link from "next/link";
import { ArrowRight, BellRing, Users, Wallet } from "lucide-react";
import { buttonPrimary, buttonSecondary } from "@/components/Card";

const FEATURES = [
  { icon: BellRing, title: "Renewal alerts", text: "See which licenses expire in the next 30 days and which have already lapsed." },
  { icon: Users, title: "Seat tracking", text: "Assign seats to people by name and email. Never over-allocate a license." },
  { icon: Wallet, title: "Cost overview", text: "Know exactly how much your software stack costs per year." },
];

export default function Home() {
  return (
    <div className="py-6 lg:py-12">
      <div className="max-w-2xl">
        <p className="inline-flex items-center gap-2 rounded-full border border-zinc-800 bg-zinc-900 px-3 py-1 text-xs font-medium text-zinc-400">
          <span className="h-1.5 w-1.5 rounded-full bg-indigo-500" /> IT administration
        </p>
        <h1 className="mt-6 text-4xl font-bold tracking-tight text-zinc-100 sm:text-6xl">
          All your software licenses, <span className="text-indigo-400">in one place.</span>
        </h1>
        <p className="mt-5 text-lg text-zinc-400">
          Keep track of products, keys, seats, renewals and costs — so nothing expires by surprise.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/dashboard" className={buttonPrimary}>Open dashboard <ArrowRight className="h-4 w-4" /></Link>
          <Link href="/licenses" className={buttonSecondary}>Browse licenses</Link>
        </div>
      </div>
      <div className="mt-16 grid gap-4 sm:grid-cols-3">
        {FEATURES.map(({ icon: Icon, title, text }) => (
          <div key={title} className="rounded-xl border border-zinc-800 bg-zinc-900 p-6">
            <Icon className="h-5 w-5 text-indigo-400" />
            <h2 className="mt-4 font-semibold text-zinc-100">{title}</h2>
            <p className="mt-1.5 text-sm text-zinc-400">{text}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
