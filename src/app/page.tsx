import Link from "next/link";

const FEATURES = [
  { title: "Renewal alerts", text: "See which licenses expire in the next 30 days and which have already lapsed." },
  { title: "Seat tracking", text: "Assign seats to people by name and email. Never over-allocate a license." },
  { title: "Cost overview", text: "Know exactly how much your software stack costs per year." },
];

export default function Home() {
  return (
    <div className="py-10">
      <div className="max-w-2xl">
        <p className="text-sm font-semibold uppercase tracking-wider text-indigo-600">IT administration</p>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight text-slate-900 sm:text-5xl">
          All your software licenses, in one place.
        </h1>
        <p className="mt-5 text-lg text-slate-600">
          Keep track of products, keys, seats, renewals and costs — so nothing expires by surprise.
        </p>
        <div className="mt-8 flex gap-3">
          <Link href="/dashboard" className="rounded-md bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white shadow-sm hover:bg-indigo-500">Open dashboard</Link>
          <Link href="/licenses" className="rounded-md border border-slate-300 bg-white px-5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50">Browse licenses</Link>
        </div>
      </div>
      <div className="mt-16 grid gap-6 sm:grid-cols-3">
        {FEATURES.map((f) => (
          <div key={f.title} className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="font-semibold text-slate-900">{f.title}</h2>
            <p className="mt-2 text-sm text-slate-600">{f.text}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
