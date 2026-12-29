import { appUrl } from "@/lib/links";

export default function Home() {
  return (
    <main>
      <h1>Recurring work, run the same way every time</h1>
      <p className="muted">
        WorkBot is an enterprise workflow platform. It brings your team&apos;s recurring processes
        into one place, so nothing waits on someone remembering the next step.
      </p>
      <h2>What it does</h2>
      <ul className="features">
        <li>Collects work requests with a title, details, team and priority.</li>
        <li>Shows every request in one list, with its status.</li>
        <li>Gives admins an overview of what is open, in progress and done.</li>
      </ul>
      <p>
        <a className="button" href={appUrl}>
          Open the app
        </a>
      </p>
    </main>
  );
}
