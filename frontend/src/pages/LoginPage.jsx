export default function LoginPage() {
  return (
    <main className="login">
      <div className="login__content">
        <div className="brand">
          <span className="brand__mark" aria-hidden="true">+</span>
          <span>MediSlot</span>
        </div>

        <section className="login__card" aria-labelledby="sign-in-title">
          <h1 id="sign-in-title">Sign in</h1>
          <p className="login__intro">Access your clinic appointments.</p>

          <form className="login__form">
            <label htmlFor="email">Email address</label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="username"
              placeholder="you@example.com"
              required
            />

            <label htmlFor="password">Password</label>
            <input
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              required
            />

            <button type="submit" disabled>Sign in</button>
          </form>
        </section>
      </div>
    </main>
  );
}