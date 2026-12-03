
import './App.css'
import Details from './components/Details'
import background from './assets/bg-1.png'
import logo from './assets/logo1.png'

function App() {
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

      {/* Main Content */}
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

        {/* Details Table */}
        <main className="w-full min-w-0">
          <Details />
        </main>

      </div>

      {/* Footer */}
      <footer className="w-full text-center text-white text-[0.6rem] sm:text-xs mt-auto pt-5 pb-1">
        <p>Created : No. 10 Fighter Squadron (Lion Cubs)</p>
      </footer>

    </div>
  )
}

export default App
