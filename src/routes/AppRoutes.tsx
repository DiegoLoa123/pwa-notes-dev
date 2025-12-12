// src/routes/AppRoutes.tsx
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

//Importar Layouts
import RootLayout from "../layouts/RootLayout";
import MainLayout from "../layouts/MainLayout";

//Importar Paginas
import NotesList from "../pages/notes/NotesList";
import NoteEditor from "../pages/notes/NoteEditor";

import NotFoundPage from "../pages/misc/NotFoundPage";


export default function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<RootLayout />}>
          <Route path="/app">
            <Route index element={<Navigate to="notes" replace />} />

            <Route path="notes" element={<MainLayout />}>
              <Route index element={<NotesList />} />
            </Route>
            
            <Route path="notes">
              <Route path="new" element={<NoteEditor mode="create"/>} />
              <Route path=":id" element={<NoteEditor mode="edit"/>} />
            </Route>
          </Route>
          
          {/* Redirección raíz */}
          <Route path="/" element={<Navigate to="/app" replace />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

`
import RootLayout from "../layouts/RootLayout";
import MainLayout from "../layouts/MainLayout";
import SettingsLayout from "../layouts/SettingsLayout";

import LockScreenPage from "../pages/lock/LockScreenPage";
import NotesListPage from "../pages/notes/NotesListPage";
import NoteEditorPage from "../pages/notes/NoteEditorPage";
import NoteLinksPage from "../pages/notes/NoteLinksPage";
import TagsManagerPage from "../pages/tags/TagsManagerPage";

import SettingsGeneralPage from "../pages/settings/SettingsGeneralPage";
import SettingsAppearancePage from "../pages/settings/SettingsAppearancePage";
import SettingsSecurityPage from "../pages/settings/SettingsSecurityPage";
import SettingsBackupPage from "../pages/settings/SettingsBackupPage";

import QuickNotePage from "../pages/quicknote/QuickNotePage";
import NotFoundPage from "../pages/misc/NotFoundPage";

`;

`
export function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<RootLayout />}>
          {/* Pantalla de bloqueo */}
          <Route path="/lock" element={<LockScreenPage />} />

          {/* Todo lo que es la app ya desbloqueada */}
          <Route path="/app" element={<MainLayout />}>
            {/* Home → Lista de notas */}
            <Route index element={<Navigate to="notes" replace />} />

            <Route path="notes">
              <Route index element={<NotesListPage />} />
              <Route path="new" element={<NoteEditorPage mode="create" />} />
              <Route path=":id" element={<NoteEditorPage mode="edit" />} />
              <Route path=":id/links" element={<NoteLinksPage />} />
              {/* Podrías agregar :id/history aquí si quieres */}
            </Route>

            <Route path="tags" element={<TagsManagerPage />} />

            <Route path="settings" element={<SettingsLayout />}>
              <Route index element={<Navigate to="general" replace />} />
              <Route path="general" element={<SettingsGeneralPage />} />
              <Route path="appearance" element={<SettingsAppearancePage />} />
              <Route path="security" element={<SettingsSecurityPage />} />
              <Route path="backup" element={<SettingsBackupPage />} />
            </Route>

            <Route path="quick-note" element={<QuickNotePage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>

          {/* Redirección raíz */}
          <Route path="/" element={<Navigate to="/app" replace />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
`