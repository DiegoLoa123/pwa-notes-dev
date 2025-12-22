import { Outlet, useLocation, Link } from "react-router-dom";

import { useSettingsStore } from "@/store/useSettingsStore";
import { useBreakpoint } from "@/hooks/useBreakpoint";

import { IcoMoon, IcoSun, IcoPlus } from "@/assets/icons";
//import { Modal, useModal } from "@/components/ui/modal";
import Boton from "@/components/ui/boton/Boton";

export default function MainLayout() {
  const { pathname } = useLocation();
  const isHome = pathname.endsWith("/notes");
  const isNewNote = pathname.endsWith("/notes/new");
  
  const { darkMode, toggleDarkMode } = useSettingsStore();
  const { xs } = useBreakpoint();
  //const {open, onToggle} = useModal();

  return (
    <section
      className={`min-h-screen flex flex-col ${
        darkMode
          ? "bg-linear-to-br from-black via-emerald-950 to-green-950"
          : "bg-linear-to-t from-sky-200 to-white"
      } transition`}
    >
      {/* Header */}
      <header
        className={`${
          darkMode ? "bg-slate-900 border-amber-300" : "bg-green-900 border-lime-400"
        } max-sm:p-2 sm:px-6 sm:py-2 border-b-2`}
      >
        <div className="flex justify-between items-center">
          <Link 
            to={isHome ? "#" : "/"} 
            aria-disabled={isHome}
            onClick={(e) => { if (isHome) e.preventDefault(); }}
            className={isHome ? "pointer-events-none cursor-default" : "hover:opacity-75 active:opacity-75"}
          >
            <h1 className="max-sm:text-center text-amber-300 text-2xl font-semibold">
              📚 Note Pro Dev
            </h1>
            <p className="max-sm:hidden text-lime-500 mt-1">
              Colecciona tus ideas y registralas
            </p>
          </Link>

          <div className="flex items-center max-sm:justify-between gap-2 sm:gap-3">
            {/* ejemplo de toggle de tema pequeño */}
            <Boton 
              onClick={toggleDarkMode} 
              aria-label="Cambiar tema"
              color={darkMode ? "gray" : "green"}
              size="xs"
              icon={darkMode ? <IcoSun className="w-5 h-5" /> : <IcoMoon className="w-5 h-5" /> }
            />

            {/* <Boton 
              onClick={onToggle} 
              aria-label="Cambiar tema"
              color="sky"
              size="xs"
              icon={<IcoGear className="w-6 h-6" />}
            /> */}

            {!isNewNote && <Link 
              to={'new'}
              className="bg-yellow-500 text-zinc-900 hover:bg-yellow-600 active:bg-yellow-700 outline-0 focus-visible:ring-2 focus-visible:ring-orange-400 p-1 rounded-md text-sm font-semibold inline-flex items-center justify-center gap-1 cursor-pointer"
            >
              <IcoPlus className="w-5 h-5" />{xs ? 'Nueva nota' : ''}
            </Link>}
          </div>
        </div>
      </header>

      {/* Main scrollable area */}
      <main className="flex-1 overflow-y-auto">
        <Outlet />
      </main>

      {/* Footer */}
      <footer
        className={`${
          darkMode ? "bg-slate-900 border-amber-300" : "bg-green-900 border-lime-400"
        } px-4 py-3 border-t flex justify-between items-center`}
      >
        <div className="flex gap-6 text-sm text-lime-500">
          @{new Date().getFullYear()}
        </div>
        <i className="opacity-40">EPC.io</i>
      </footer>
      {/* <Modal
        open={open}
        onClose={onToggle}
        title="Permisos por rol"
        position="center"
        ariaLabel="Permisos por rol"
        size="sm"
        bodyClassName="p-0"
        footer={null}
      ></Modal> */}
    </section>
  );
}