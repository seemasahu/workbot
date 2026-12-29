import { appUrl } from "@/lib/links";

const features = [
  {
    title: "Requests, from intake to done",
    text: "A form any employee can use, a list the team works from, and a status on every request.",
  },
  {
    title: "Policies in one place",
    text: "The company's rules as plain documents, each owned by a team, readable by everyone.",
  },
  {
    title: "One console for the teams",
    text: "Operations, finance and support see their open work, by status and by priority, in one place.",
  },
];

export default function Home() {
  return (
    <main className="page">
      <section className="hero">
        <p className="brand">WorkBot</p>
        <h1>The assistant for the teams that keep a company running</h1>
        <p className="lede">
          WorkBot takes in the requests that operations, finance and support teams receive, keeps
          the company&apos;s policies where everyone can read them, and gives each team one place to
          work from.
        </p>
        <a className="open-app" href={appUrl}>
          Open the app
        </a>
      </section>

      <section className="features" aria-label="What WorkBot does">
        {features.map((feature) => (
          <div key={feature.title}>
            <h2>{feature.title}</h2>
            <p>{feature.text}</p>
          </div>
        ))}
      </section>
    </main>
  );
}
