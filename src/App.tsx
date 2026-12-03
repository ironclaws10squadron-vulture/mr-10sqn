
import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import type { Session } from "@supabase/supabase-js";

import "./App.css";
import Details from "./components/Details";
import { supabase } from "./services/superbase";

import background from "./assets/bg-1.png";
import logo from "./assets/logo1.png";

function App() {
  const [session, setSession] = useState<Session | null>(null);
  const [checkingSession, setCheckingSession] = useState(true);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState("");

  // Check authentication
  useEffect(() => {
    let mounted = true;

    supabase.auth.getSession().then(({ data }) => {
      if (mounted) {
        setSession(data.session);
        setCheckingSession(false);
      }
    });

    const {
      data: { subscription }
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  // Login
  const handleLogin = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setLoginLoading(true);
    setLoginError("");

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password
    });

    if (error) {
      setLoginError("Invalid email address or password.");
    }

    setLoginLoading(false);
  };

  // Logout
  const handleLogout = async () => {
    const { error } = await supabase.auth.signOut();

    if (error) {
      alert("Unable to sign out: " + error.message);
    }
  };

  return (
    <div
      className="min-h-screen w-full flex flex-col bg-cover bg-center bg-no-repeat px-3 py-3 sm:px-5 sm:py-4"
      style={{
        backgroundImage: `
                    linear-gradient(
                        rgba(5, 20, 50, 0.75),
                        rgba(5, 20, 50, 0.75)
                    ),
                    url(${background})
                `
      }}
    >

      <div className="w-full max-w-[1600px] mx-auto flex-1">

        {/* Header */}
        <header className="flex flex-col items-center text-center mb-6 sm:mb-7">

          <img
            src={logo}
            alt="Squadron Logo"
            className="w-16 h-16 sm:w-20 sm:h-20 md:w-24 md:h-24 lg:w-28 lg:h-28 object-contain drop-shadow-lg"
          />

          <h1 className="text-white text-xl sm:text-2xl md:text-3xl lg:text-4xl font-bold uppercase tracking-wide leading-tight">
            No.10 Fighter Squadron
          </h1>

          <p className="text-white text-xs sm:text-sm md:text-base mt-1 underline underline-offset-4">
            Medical Records - Officers
          </p>

        </header>

        {/* Session Loading */}
        {checkingSession ? (
          <p className="text-white text-center text-sm">
            Checking authentication...
          </p>
        ) : session ? (

          /* Authenticated Application */
          <main className="w-full min-w-0">

            <div className="flex justify-center items-center gap-3 mb-3">

              <span className="text-white text-xs">
                <span className="font-bold">User :  </span>
                {session.user.email}
              </span>

              <button
                onClick={() => void handleLogout()}
                className="px-3 py-1 text-xs rounded bg-red-700 hover:bg-red-800 text-white font-semibold"
              >
                Logout
              </button>
            </div>

            <Details />

          </main>

        ) : (

          /* Login Screen */
          <main className="w-full max-w-sm mx-auto mt-8">

            <div className="bg-white/95 rounded-lg shadow-xl p-6 sm:p-8">

              <h2 className="text-center text-blue-900 font-bold text-lg mb-1">
                Medical Records Login
              </h2>

              <p className="text-center text-gray-500 text-xs mb-6">
                No.10 Fighter Squadron
              </p>

              <form
                onSubmit={handleLogin}
                className="flex flex-col gap-4"
              >

                <div>
                  <label className="block text-xs font-semibold text-blue-900 mb-1">
                    Email Address
                  </label>

                  <input
                    type="email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    required
                    autoComplete="username"
                    placeholder="Enter your email"
                    className="w-full border border-gray-300 rounded px-3 py-2 text-sm text-black outline-none focus:border-blue-700"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-blue-900 mb-1">
                    Password
                  </label>

                  <input
                    type="password"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    required
                    autoComplete="current-password"
                    placeholder="Enter your password"
                    className="w-full border border-gray-300 rounded px-3 py-2 text-sm text-black outline-none focus:border-blue-700"
                  />
                </div>

                {loginError && (
                  <p className="text-red-600 text-xs text-center">
                    {loginError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={loginLoading}
                  className="w-full bg-blue-900 hover:bg-blue-950 text-white font-semibold rounded py-2 text-sm disabled:opacity-50"
                >
                  {loginLoading ? "Signing in..." : "Login"}
                </button>

              </form>

            </div>

          </main>

        )}

      </div>

      {/* Footer */}
      <footer className="w-full text-center text-white text-[0.6rem] sm:text-xs mt-auto pt-5 pb-1">
        <p>Created : No. 10 Fighter Squadron (Lion Cubs)</p>
      </footer>

    </div>
  );
}

export default App;
