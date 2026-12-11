import { Route, Routes } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import AdminLayout from './components/admin/AdminLayout.jsx';
import { AcademyProvider } from './context/AcademyContext.jsx';
import Home from './pages/Home.jsx';
import Programs from './pages/Programs.jsx';
import Upcoming from './pages/Upcoming.jsx';
import About from './pages/About.jsx';
import Contact from './pages/Contact.jsx';
import Articles from './pages/Articles.jsx';
import ArticleDetail from './pages/ArticleDetail.jsx';
import AdminInquiries from './pages/AdminInquiries.jsx';
import AdminPrograms from './pages/admin/AdminPrograms.jsx';
import AdminArticles from './pages/admin/AdminArticles.jsx';
import AdminAnnouncements from './pages/admin/AdminAnnouncements.jsx';
import AdminSettings from './pages/admin/AdminSettings.jsx';
import AdminTeachers from './pages/admin/AdminTeachers.jsx';
import AdminAchievements from './pages/admin/AdminAchievements.jsx';
import AdminMessages from './pages/admin/AdminMessages.jsx';
import AdminManagers from './pages/admin/AdminManagers.jsx';
import NotFound from './pages/NotFound.jsx';

export default function App() {
  return (
    <AcademyProvider>
      <Routes>
        {/* Public website */}
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="programs" element={<Programs />} />
          <Route path="upcoming" element={<Upcoming />} />
          <Route path="articles" element={<Articles />} />
          <Route path="articles/:slug" element={<ArticleDetail />} />
          <Route path="about" element={<About />} />
          <Route path="contact" element={<Contact />} />
          <Route path="*" element={<NotFound />} />
        </Route>

        {/* Admin content manager (login screen + tabs live in AdminLayout) */}
        <Route path="admin" element={<AdminLayout />}>
          <Route index element={<AdminInquiries />} />
          <Route path="programs" element={<AdminPrograms />} />
          <Route path="articles" element={<AdminArticles />} />
          <Route path="announcements" element={<AdminAnnouncements />} />
          <Route path="teachers" element={<AdminTeachers />} />
          <Route path="achievements" element={<AdminAchievements />} />
          <Route path="messages" element={<AdminMessages />} />
          <Route path="settings" element={<AdminSettings />} />
          <Route path="managers" element={<AdminManagers />} />
        </Route>
      </Routes>
    </AcademyProvider>
  );
}
